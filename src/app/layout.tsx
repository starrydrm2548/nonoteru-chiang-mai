import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Thai, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { MOCK_BRANCHES } from "@/data/mockData";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const SITE_DESCRIPTION =
  "ที่พักสไตล์มินิมอลอบอุ่นในเชียงใหม่ 2 สาขา คลองแม่ข่าและกำแพงดิน ห้องส่วนตัว ห้องครอบครัว และห้องพักรวมเตียงล่างทั้งหมด Warm minimalist boutique stay in Chiang Mai with private rooms, family rooms and all-lower-bunk dormitories.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "NONOTERU CHIANG MAI | ที่พักเชียงใหม่ คลองแม่ข่า & กำแพงดิน",
    template: "%s | NONOTERU CHIANG MAI",
  },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "th_TH",
    alternateLocale: ["en_US"],
    url: "/",
    title: "NONOTERU CHIANG MAI | ที่พักเชียงใหม่ 2 สาขา",
    description: SITE_DESCRIPTION,
    images: [{ url: MOCK_BRANCHES[0].hero_image_url, width: 1400, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${plusJakarta.variable} ${notoSansThai.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F9FAF9] font-sans text-[#1C2823] antialiased">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
