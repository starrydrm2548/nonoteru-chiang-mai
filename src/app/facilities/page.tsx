"use client";

import React from "react";
import { Coffee, Clock, ShieldCheck, Sparkles, Wifi } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function FacilitiesPage() {
  const { locale } = useLanguage();

  const facilities = [
    {
      icon: Coffee,
      titleTh: "พื้นที่ส่วนกลาง & มุมเครื่องดื่ม 24 ชั่วโมง",
      titleEn: "24/7 Common Lounge & Beverage Corner",
      descTh:
        "มุมพักผ่อนส่วนกลางพร้อมเครื่องดื่มร้อน-เย็น (ชา กาแฟ น้ำดื่ม) ตู้เย็นส่วนกลาง กาน้ำร้อน และไมโครเวฟสำหรับอุ่นอาหาร (พื้นที่นี้จัดไว้สำหรับนั่งพักผ่อนและเครื่องดื่มเท่านั้น ไม่มีบริการเตาประกอบอาหาร)",
      descEn:
        "A serene shared lounge equipped with complimentary tea, coffee, chilled water, a shared refrigerator, electric kettle, and microwave for light warming.",
    },
    {
      icon: Wifi,
      titleTh: "Wi-Fi ความเร็วสูงทุกพื้นที่",
      titleEn: "High-Speed Fiber Wi-Fi",
      descTh:
        "รองรับการทำงาน Work From Chiang Mai ทุกห้องพักและพื้นที่ส่วนกลาง ด้วยความเร็ว Fiber เสถียรตลอด 24 ชั่วโมง",
      descEn:
        "Reliable fiber-optic Wi-Fi coverage across all private rooms, dormitory bunks, and common lounge seating.",
    },
    {
      icon: Sparkles,
      titleTh: "มาตรฐานความสะอาดและการดูแลห้องพัก",
      titleEn: "Housekeeping & Hygiene Standards",
      descTh:
        "ทำความสะอาดพื้นที่ส่วนกลางทุกวัน เปลี่ยนชุดเครื่องนอนใหม่ 100% ทุกครั้งหลังเช็กเอาต์ และมีแม่บ้านประจำทั้ง 2 สาขา",
      descEn:
        "Daily sanitization of common lounges and bathrooms, with 100% fresh linen replacement after every checkout.",
    },
    {
      icon: Clock,
      titleTh: "เวลาเช็กอิน-เช็กเอาต์ และกฎการอยู่ร่วมกัน",
      titleEn: "Check-in Hours & House Guidelines",
      descTh:
        "เช็กอิน 14:00 น. / เช็กเอาต์ 11:00 น. งดส่งเสียงดังหลัง 22:00 น. เพื่อความสงบของผู้เข้าพักทุกท่าน และห้ามสูบบุหรี่ภายในอาคาร",
      descEn:
        "Check-in from 14:00 / Check-out by 11:00. Quiet hours begin at 22:00, and all indoor spaces are strictly non-smoking.",
    },
  ];

  const faqs = [
    {
      qTh: "ห้องพักรวมมีเตียงบนหรือไม่?",
      aTh: "ไม่มีครับ ห้องพักรวมทั้งสาขาคลองแม่ข่าและสาขากำแพงดินเป็นเตียงล่างทั้งหมด 100% เพื่อความสะดวกและปลอดภัย ไม่ต้องปีนบันได",
      qEn: "Do the dormitories have upper bunk beds?",
      aEn: "No. Every dormitory bed at both Klong Mae Kha and Kamphaeng Din branches is a floor-level lower bunk with privacy curtains.",
    },
    {
      qTh: "สามารถฝากกระเป๋าก่อนเช็กอินได้ไหม?",
      aTh: "ได้ครับ สามารถแจ้งพนักงานต้อนรับเพื่อฝากสัมภาระได้ฟรีทั้งก่อนเวลาเช็กอินและหลังเช็กเอาต์",
      qEn: "Can I store luggage before check-in or after check-out?",
      aEn: "Yes, complimentary luggage storage is available at our front desk during daytime hours.",
    },
    {
      qTh: "มีที่จอดรถหรือไม่?",
      aTh: "มีพื้นที่จอดรถมอเตอร์ไซค์บริเวณหน้าตึก และแนะนำจุดจอดรถยนต์สาธารณะใกล้เคียงทั้ง 2 สาขา (สอบถามพิกัดทาง LINE ได้เลย)",
      qEn: "Is parking available?",
      aEn: "Motorbike parking is available at both buildings, and nearby car parking locations can be shared via LINE.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EE] px-4 py-1 text-xs font-semibold text-[#1E4D3B]">
          <ShieldCheck className="h-3.5 w-3.5" />
          NONOTERU HOUSE GUIDE
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#143327] sm:text-4xl">
          {locale === "th"
            ? "พื้นที่ส่วนกลาง สิ่งอำนวยความสะดวก & FAQ"
            : "Common Facilities, House Rules & FAQ"}
        </h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {facilities.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.titleEn}
              className="rounded-3xl border border-[#DCE8E2] bg-white p-6 shadow-card"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F3EE] text-[#1E4D3B]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-[#1C2823]">
                {locale === "th" ? item.titleTh : item.titleEn}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4C5F56]">
                {locale === "th" ? item.descTh : item.descEn}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-3xl border border-[#DCE8E2] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl font-bold text-[#143327]">
          {locale === "th" ? "คำถามที่พบบ่อย (FAQ)" : "Frequently Asked Questions"}
        </h2>
        <div className="mt-6 space-y-5">
          {faqs.map((faq) => (
            <div
              key={faq.qEn}
              className="border-b border-[#EEF4F1] pb-5 last:border-none last:pb-0"
            >
              <h3 className="text-base font-bold text-[#1E4D3B]">
                {locale === "th" ? faq.qTh : faq.qEn}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4C5F56]">
                {locale === "th" ? faq.aTh : faq.aEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
