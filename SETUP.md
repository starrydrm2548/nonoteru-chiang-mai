# NONOTERU CHIANG MAI — Production Setup & Deployment Guide

คู่มือการติดตั้งและตั้งค่าระบบโรงแรม **NONOTERU CHIANG MAI** (Next.js App Router + Supabase + Stripe + Resend + LINE + iCal OTA Sync) สำหรับ Deploy บน **Vercel**

---

## 1. Local Installation & Verification

ตรวจสอบให้แน่ใจว่าติดตั้ง **Node.js (LTS v20+)** แล้ว จากนั้นรันคำสั่งในโฟลเดอร์โปรเจกต์:

```bash
npm install
cp .env.example .env.local
npm run build
npm run dev
```

เปิดเบราว์เซอร์ไปที่:
- หน้าแรก: `http://localhost:3000`
- สาขาคลองแม่ข่า: `http://localhost:3000/klong-mae-kha`
- สาขากำแพงดิน: `http://localhost:3000/kamphaeng-din`
- หน้าจองตรง: `http://localhost:3000/book`
- ระบบหลังบ้าน (Admin PMS Lite): `http://localhost:3000/admin` (ในโหมด Development จะมี **Dev Role Switcher** สำหรับสลับทดสอบสิทธิ์ `owner` และ `front_desk`)

---

## 2. Supabase Setup (Database, Auth, RLS, Storage)

1. สร้างโปรเจกต์ใหม่ที่ [Supabase Dashboard](https://supabase.com/dashboard)
2. เปิด **SQL Editor** แล้วรันไฟล์ SQL ตามลำดับดังนี้:
   1. `supabase/migrations/001_initial_schema.sql` — สร้างตาราง `branches`, `room_types`, `seasonal_rates`, `units`, `bookings`, `blocked_dates`, `user_roles`, Constraint ป้องกันการจองซ้อนทับ และ Row Level Security (RLS)
   2. `supabase/migrations/002_storage_and_gallery.sql` — สร้างตาราง `gallery_items`, `ical_sync_logs` และสร้าง Storage Bucket ชื่อ `hotel-media` พร้อม Storage Policies
   3. `supabase/migrations/003_grant_permissions.sql` — กำหนดสิทธิ์ PostgreSQL `GRANT` ให้ `anon`, `authenticated`, `service_role` เข้าถึงตารางผ่าน API ได้อย่างถูกต้อง (ร่วมกับ RLS)
   4. `supabase/seed.sql` — เพิ่มข้อมูล 2 สาขา, ประเภทห้องพัก, เตียงรายเตียง และเรตราคา High Season
3. นำค่า **Project Settings → API** มาใส่ใน `.env.local` และ Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

### การสร้างบัญชีพนักงานและกำหนดสิทธิ์ (Admin / Owner / Front Desk)
1. ไปที่ **Supabase → Authentication → Users → Add User** เพื่อสร้างอีเมล-รหัสผ่านของพนักงาน
2. คัดลอก `User UID` แล้วรันคำสั่งใน SQL Editor (หรือเพิ่มผ่านหน้า `/admin` แท็บ **ผู้ใช้งาน**):

```sql
INSERT INTO public.user_roles (user_id, role, display_name)
VALUES
  ('YOUR-OWNER-AUTH-UUID', 'owner', 'Hotel Owner'),
  ('YOUR-FRONTDESK-AUTH-UUID', 'front_desk', 'Front Desk Staff');
```

---

## 3. Stripe Checkout & Webhook Setup

1. เข้าสู่ [Stripe Dashboard](https://dashboard.stripe.com) และนำคีย์มาใส่ใน Environment Variables:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
2. เปิดใช้งาน **Apple Pay** ใน **Stripe Dashboard → Settings → Payment methods → Apple Pay** (เพิ่มโดเมน Production บน Vercel เพื่อให้ Safari แสดงปุ่ม Apple Pay อัตโนมัติ)
3. ตั้งค่า **Stripe Webhook**:
   - ไปที่ **Developers → Webhooks → Add endpoint**
   - Endpoint URL: `https://<your-vercel-domain>/api/webhooks/stripe`
   - เลือก Event: `checkout.session.completed`
   - คัดลอก **Signing secret (`whsec_...`)** มาใส่ใน `STRIPE_WEBHOOK_SECRET`
4. ทดสอบ Webhook บนเครื่องด้วย Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

---

## 4. Resend Email & LINE Messaging API

### Resend (ส่งอีเมลยืนยันการจองพร้อมโลโก้สาขาและ Google Maps)
1. สมัครและยืนยันโดเมนส่งเมลที่ [Resend](https://resend.com)
2. ตั้งค่า:
   - `RESEND_API_KEY=re_...`
   - `RESEND_FROM_EMAIL=NONOTERU CHIANG MAI <booking@yourdomain.com>`

### LINE Messaging API (แจ้งเตือนแอดมินทันทีเมื่อมีลูกค้าชำระเงิน)
1. สร้าง Messaging API Channel ที่ [LINE Developers Console](https://developers.line.biz/)
2. ออก **Channel Access Token** ใส่ใน `LINE_CHANNEL_ACCESS_TOKEN`
3. ใส่ User ID หรือ Group ID ของทีมงานแอดมินใน `LINE_ADMIN_USER_ID`

---

## 5. iCal OTA Sync (Booking.com & Agoda แทน ZUZU)

1. เข้าสู่ `/admin` → แท็บ **ซิงก์ OTA (iCal)** (สิทธิ์ `owner` / `admin`)
2. กดปุ่ม **"คัดลอกลิงก์ iCal ขาออก"** ของแต่ละห้อง/เตียง (`https://<your-domain>/api/ical/<unitId>`) แล้วนำไปวางในช่อง Import Calendar ของ Booking.com Extranet และ Agoda YCS
3. นำลิงก์ Export Calendar (`.ics`) จาก Booking.com และ Agoda มาวางในช่อง **Booking.com Import iCal URL** และ **Agoda Import iCal URL** แล้วกดบันทึก
4. ระบบมี Cron Job ใน `vercel.json` ให้ดึงปฏิทินทุก 15 นาที (`/api/cron/sync-ical`) อัตโนมัติ หรือกดปุ่ม **Sync Now** เพื่อซิงก์ทันที

---

## 6. Vercel Deployment Checklist

1. Push โค้ดขึ้น GitHub แล้ว Import โปรเจกต์ใน [Vercel](https://vercel.com)
2. เพิ่ม **Environment Variables** ให้ครบทุกตัวตามไฟล์ `.env.example` (ตั้งค่า `NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app` และสร้างรหัสสุ่มสำหรับ `CRON_SECRET`)
3. ตรวจสอบแท็บ **Cron Jobs** ใน Vercel ว่า `/api/cron/sync-ical` แสดงตารางเวลา `*/15 * * * *`
4. Deploy และทดสอบจองจริงด้วยบัตรทดสอบของ Stripe (`4242 4242 4242 4242`)
