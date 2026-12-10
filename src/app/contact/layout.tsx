import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ติดต่อ & แผนที่ | Contact",
  description:
    "ติดต่อ NONOTERU CHIANG MAI ทาง Facebook หรือโทร 098-919-8239 พร้อมแผนที่ทั้ง 2 สาขา คลองแม่ข่าและกำแพงดิน Contact us and find directions to both branches in Chiang Mai.",
  alternates: { canonical: "/contact" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
