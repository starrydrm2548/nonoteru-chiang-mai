import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";
import { BranchJsonLd } from "@/components/BranchJsonLd";
import type { Metadata } from "next";

// Cache the page and refresh it in the background at most every 5 minutes.
// Admin price/photo changes still refresh it right away via revalidatePath.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "ที่พักคลองแม่ข่า เชียงใหม่ | Klong Mae Kha",
  description:
    "ที่พัก NONOTERU สาขาคลองแม่ข่า เดิน 1 นาทีถึงถนนคนเดินริมคลองแม่ข่า มีห้องเตียงเดียวส่วนตัวและห้องพักรวมเตียงเดี่ยว Stay steps from Klong Mae Kha canal, Chiang Mai: private single-bed rooms and a single-bed dormitory.",
  alternates: { canonical: "/klong-mae-kha" },
};

export default async function KlongMaeKhaPage() {
  const { branch, rooms } = await getPublicBranchData("klong-mae-kha");
  return (
    <>
      {branch && <BranchJsonLd branch={branch} rooms={rooms} />}
      <BranchPageView
        branchSlug="klong-mae-kha"
        branch={branch}
        rooms={rooms}
      />
    </>
  );
}
