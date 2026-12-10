import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "แกลเลอรีภาพที่พัก | Gallery",
  description:
    "ชมภาพห้องพัก ห้องพักรวมเตียงเดี่ยว และพื้นที่ส่วนกลางของ NONOTERU CHIANG MAI ทั้งสาขาคลองแม่ข่าและสาขากำแพงดิน เชียงใหม่ Photos of our rooms and common areas in Chiang Mai.",
  alternates: { canonical: "/gallery" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
