import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "สิ่งอำนวยความสะดวก & FAQ | Facilities",
  description:
    "พื้นที่ส่วนกลางเปิด 24 ชม. มุมชากาแฟ Wi-Fi ความเร็วสูง และคำถามที่พบบ่อยของ NONOTERU CHIANG MAI Facilities and FAQ for our Chiang Mai hostel and hotel.",
  alternates: { canonical: "/facilities" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
