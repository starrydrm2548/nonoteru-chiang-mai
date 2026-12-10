# NONOTERU CHIANG MAI — Project Handoff (สรุปส่งต่องาน)

> อัปเดตล่าสุด: 2026-12-10
> โฟลเดอร์โปรเจกต์: `d:\งานที่ฝึกงาน\nono`
> GitHub: https://github.com/starrydrm2548/nonoteru-chiang-mai (branch `main`)
> เว็บจริง (Vercel): https://nonoteru-chiang-mai.vercel.app

---

## 1. โปรเจกต์นี้คืออะไร
เว็บแอปของโรงแรมบูทีค **NONOTERU CHIANG MAI** ที่มี 2 สาขา:
- **คลองแม่ข่า** (`/klong-mae-kha`): ห้องส่วนตัว (Private) + ห้องพักรวม (Dormitory, **เตียงล่างทั้งหมด ไม่มีเตียงบน**) — สี badge เขียวเข้ม `#1E4D3B`
- **กำแพงดิน** (`/kamphaeng-din`): ห้องพักรวม (เตียงล่างทั้งหมด) + ห้องครอบครัว (Family) — สี badge เขียวมะกอก/เอิร์ธโทน `#6B705C`

ฟีเจอร์หลัก: เว็บลูกค้า 2 ภาษา (TH/EN), จองตรง + จ่ายเงิน Stripe, ระบบหลังบ้าน (Admin PMS Lite), ซิงก์ปฏิทิน OTA ผ่าน iCal (แทน ZUZU)

ข้อห้ามด้านเนื้อหา: **ห้ามใช้คำว่า "ครัวทำอาหาร"** ให้ใช้ "พื้นที่ส่วนกลาง / มุมเครื่องดื่ม" แทน

---

## 2. เครื่องมือ / Tech Stack
| ส่วน | เครื่องมือ |
|---|---|
| Framework | Next.js **15.1.12** (App Router), React 19, TypeScript, Tailwind CSS 3 |
| Database / Auth / Storage | Supabase (Postgres + RLS + Auth + Storage bucket `hotel-media`) |
| ชำระเงิน | Stripe Checkout + Webhook (ตอนนี้ใช้ **Test Mode**) |
| อีเมล | Resend (โค้ดเสร็จแล้ว ยังไม่ใส่ key) |
| แจ้งเตือนแอดมิน | LINE Messaging API (โค้ดเสร็จแล้ว ยังไม่ใส่ key) |
| OTA Sync | iCal `.ics` export/import + Vercel Cron |
| Validation | zod |
| Icons | lucide-react |
| Hosting / Repo | Vercel (แผน Hobby/ฟรี), GitHub, Git for Windows 2.56.1, GitHub Desktop |
| Local env | Windows, Node.js v26.14.0, PowerShell (ใช้ `npm.cmd` เพราะ execution policy บล็อก `npm.ps1`) |

---

## 3. โครงสร้างไฟล์สำคัญ
```
supabase/
  migrations/001_initial_schema.sql      ตารางหลัก + RLS + trigger + exclusion constraint กันจองซ้อน
  migrations/002_storage_and_gallery.sql gallery_items, ical_sync_logs, storage bucket hotel-media
  migrations/003_grant_permissions.sql   GRANT สิทธิ์ anon/authenticated/service_role (จำเป็น!)
  seed.sql                               2 สาขา, 4 room types, 13 units, seasonal rates
src/app/
  page.tsx                  หน้าแรก (Split Hero + Quick Booking Bar บังคับเลือกสาขา)
  klong-mae-kha/, kamphaeng-din/   หน้าสาขา (Server Component ดึง Supabase จริงผ่าน publicData.ts + BranchPageView)
  gallery/                  แกลเลอรี (Server Component ดึง gallery_items จาก Supabase + GalleryClient)
  facilities/, contact/     หน้าข้อมูล
  book/page.tsx             หน้าจอง (คำนวณราคา, มัดจำ/เต็ม, กล่องยืนยันสาขา)
  book/success/page.tsx     หน้ายืนยันหลังจ่าย (แสดงยอดมัดจำและยอดค้างชำระเมื่อจ่ายมัดจำ)
  admin/page.tsx, admin/login/page.tsx   Admin PMS Lite (ป้องกันด้วย src/middleware.ts)
  api/availability          เช็กห้องว่าง + ราคา
  api/checkout              สร้าง booking pending + Stripe Checkout Session
  api/webhooks/stripe       checkout.session.completed → paid/deposit_paid + insert blocked_dates + ส่งอีเมล/LINE, และ checkout.session.expired → cancelled
  api/bookings/lookup       ข้อมูลหน้า success
  api/ical/[unitId]         export .ics ให้ Booking.com/Agoda
  api/cron/sync-ical        import .ics จาก OTA → blocked_dates
  api/admin/*               dashboard, bookings, units, pricing, media, users
src/middleware.ts           ตรวจสอบ Supabase Auth session ฝั่ง server ก่อนเข้า /admin/*
src/components/             Navbar, Footer, BrandLogo, BranchBadge, QuickBookingBar, RoomCard, GalleryClient, admin/*
src/lib/                    pricing.ts, availability.ts, publicData.ts, ical.ts, notifications.ts, stripe.ts, adminAuth.ts, supabase/*, i18n/*
src/data/mockData.ts        mock data (fallback เมื่อไม่มี env Supabase หรือไม่มีข้อมูลใน DB)
```

ตารางใน DB: `branches`, `room_types` (มี `extra_guest_fee`, `multi_night_discounts`, `is_lower_bunk_only`), `seasonal_rates`, `units` (มี `housekeeping_status`, iCal URLs), `bookings`, `blocked_dates`, `user_roles` (`owner`/`admin`/`front_desk`), `gallery_items`, `ical_sync_logs`

---

## 4. งานที่เสร็จและทดสอบแล้ว ✅
1. หน้าเว็บลูกค้าครบทุกหน้า, 2 ภาษา, responsive, โลโก้/สีแยกสาขา, Smart Chat pre-fill (LINE/WhatsApp แนบชื่อสาขา)
2. Supabase: รัน migration 001, 002, 003 + seed แล้ว / มีผู้ใช้ `owner` 1 บัญชี (อีเมลเจ้าของ ไม่ใส่ไว้เพราะ repo เป็น public)
3. `npm run build` ผ่าน (24 หน้า + 12 API routes)
4. Deploy บน Vercel แล้ว + ตั้ง Environment Variables ครบ (Supabase, Stripe, SITE_URL, CRON_SECRET, STRIPE_WEBHOOK_SECRET)
5. Stripe Webhook ตั้งที่ `https://nonoteru-chiang-mai.vercel.app/api/webhooks/stripe` (event `checkout.session.completed` และรองรับ `checkout.session.expired` ในโค้ดแล้ว)
6. **ทดสอบจองจริงบน Vercel สำเร็จ end-to-end**: booking `NNT-CC9F29D4` → `payment_status = paid`, ตัดสต็อกลง `blocked_dates` (unit `KMK-D1-Bed1`, 2026-12-04→05) อัตโนมัติ
7. เชื่อมหน้าสาขา (`/klong-mae-kha`, `/kamphaeng-din`) และ `/gallery` เข้ากับ Supabase จริงแล้ว (`publicData.ts` + `revalidatePath` เมื่อแก้ราคาหรืออัปโหลดรูปใน Admin)
8. แก้ UX วันเช็กเอาต์ใน `QuickBookingBar.tsx` และ `/book`, แยก `deposit_paid` vs `paid` ใน Stripe Webhook + แสดงยอดมัดจำ/ค้างชำระบน `/book/success`, และเพิ่ม `src/middleware.ts` ป้องกัน `/admin/*` ฝั่ง server แล้ว

---

## 5. งานที่เพิ่งแก้เพิ่มเติมในรอบล่าสุด
- `src/app/api/checkout/route.ts` — normalize `NEXT_PUBLIC_SITE_URL` (trim + เติม `https://` อัตโนมัติ) กัน error "Not a valid URL"
- `src/lib/availability.ts` — แสดงข้อความ error จริงจาก Supabase เมื่อหา branch ไม่เจอ
- `src/app/book/page.tsx` & `src/components/QuickBookingBar.tsx` — บังคับวันเช็กเอาต์ต้องมากกว่าเช็กอินอย่างน้อย 1 วัน
- `src/lib/publicData.ts`, `src/components/BranchPageView.tsx`, `src/components/GalleryClient.tsx`, `src/app/klong-mae-kha/page.tsx`, `src/app/kamphaeng-din/page.tsx`, `src/app/gallery/page.tsx`, `src/app/api/admin/pricing/route.ts`, `src/app/api/admin/media/route.ts` — ดึงข้อมูลจริงจาก Supabase บนหน้าสาธารณะ + revalidate เมื่อแก้ไขจาก Admin
- `src/app/api/webhooks/stripe/route.ts` & `src/app/book/success/page.tsx` — แยก `deposit_paid` เมื่อจ่ายมัดจำ, ยกเลิก `pending` booking เมื่อ `checkout.session.expired`, และแสดงยอดมัดจำ/ค้างชำระ
- `src/middleware.ts` — ป้องกัน `/admin/*` ด้วย Supabase Auth ฝั่ง server

---

## 6. งานที่เหลือ (To-Do ตามลำดับ — ส่วนที่ผู้ใช้ต้องตั้งค่าภายนอก)
### ส่วนที่ 3 — ระบบแจ้งเตือน & Webhook Event
- [ ] ใน **Stripe Dashboard (Test Mode) → Developers → Webhooks** กดเพิ่ม event **`checkout.session.expired`** ใน endpoint เดิม (`https://nonoteru-chiang-mai.vercel.app/api/webhooks/stripe`)
- [ ] สมัคร Resend → ใส่ `RESEND_API_KEY`, `RESEND_FROM_EMAIL` ใน Vercel + `.env.local`
- [ ] สร้าง LINE Messaging API channel → ใส่ `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_ADMIN_USER_ID` ใน Vercel + `.env.local`
- [ ] Redeploy แล้วทดสอบจองใหม่ ตรวจว่าอีเมล (โลโก้ + Google Maps) และ LINE แจ้งเตือนมาจริง

### ส่วนที่ 4 — ทดสอบครบวงจร & เตรียม Go-Live
- [ ] ทดสอบ `/admin` บนเว็บจริงทุกแท็บ: ปฏิทิน, เช็กอิน/เอาต์, คีย์จองมือ, housekeeping, ปรับราคา, seasonal rate, manual block, upload รูป, iCal, จัดการผู้ใช้
- [ ] สร้างบัญชี `front_desk` (Supabase Auth + insert `user_roles`) และทดสอบว่าเมนูราคา/สื่อ/ผู้ใช้ถูกซ่อน
- [ ] ลบ booking ทดสอบ `NNT-CC9F29D4` (และ blocked_dates ที่ผูกกัน) ก่อนใช้งานจริง
- [ ] อัปโหลดรูปจริง 2 สาขา, ตั้งราคา/ที่อยู่/Google Maps URL/เบอร์ติดต่อจริง (ตอนนี้บางจุดเช่นข้อมูลติดต่อกลางและข้อความแนะนำใน `src/data/mockData.ts` ยังเป็นข้อมูลตัวอย่าง)
- [ ] เชื่อม iCal กับ Booking.com / Agoda จริง และทดสอบ Sync Now
- [ ] เปลี่ยน Stripe Test → Live keys + สร้าง webhook Live ใหม่
- [ ] (ตัวเลือก) อัปเกรด Vercel Pro แล้วเปลี่ยน cron ใน `vercel.json` เป็น `*/15 * * * *` (ตอนนี้ `0 0 * * *` เพราะแผนฟรีจำกัดวันละครั้ง)

### ข้อสังเกตเพิ่มเติม
- `npm audit` ยังมี vulnerabilities ใน dependencies (ควรเช็กก่อนขึ้น production จริง)

---

## 7. Environment Variables
ค่าจริงอยู่ใน `.env.local` (ไม่อยู่ใน Git) และใน Vercel → Settings → Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_SITE_URL                 (Vercel: https://nonoteru-chiang-mai.vercel.app / local: http://localhost:3000)
NEXT_PUBLIC_DEFAULT_DEPOSIT_PERCENT  (100)
STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, STRIPE_WEBHOOK_SECRET
RESEND_API_KEY, RESEND_FROM_EMAIL    (ยังว่าง)
LINE_CHANNEL_ACCESS_TOKEN, LINE_ADMIN_USER_ID (ยังว่าง)
CRON_SECRET
```

---

## 8. Gotchas / ปัญหาที่เคยเจอ
- Windows PowerShell: ใช้ `npm.cmd` / `npx.cmd` แทน `npm` (execution policy)
- `git` อาจไม่อยู่ใน PATH ของ terminal เก่า → ใช้ `"C:\Program Files\Git\cmd\git.exe"` หรือเปิด terminal ใหม่
- Supabase โปรเจกต์นี้ต้องรัน `003_grant_permissions.sql` ไม่งั้นได้ `permission denied for table ...`
- Vercel เคยเกิด "Branch not found" เพราะเผลอใส่ค่าผิดช่องใน `NEXT_PUBLIC_SUPABASE_URL` → ตรวจค่า env ทุกครั้งและต้อง **Redeploy** หลังแก้ env
- `next build` ต้องมีอินเทอร์เน็ต (โหลด Google Fonts)
- Vercel Hobby: build เข้าคิวทีละตัว, cron ได้วันละครั้ง
- Dev Role Switcher ใน `/admin` แสดงเฉพาะ `NODE_ENV=development` (ส่ง header `x-dev-role`)
- รายละเอียดขั้นตอนตั้งค่าเต็มอยู่ใน `SETUP.md`
