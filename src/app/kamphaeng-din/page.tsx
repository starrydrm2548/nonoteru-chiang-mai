import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";
import { BranchJsonLd } from "@/components/BranchJsonLd";
import type { Metadata } from "next";

// Cache the page and refresh it in the background at most every 5 minutes.
// Admin price/photo changes still refresh it right away via revalidatePath.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "ที่พักกำแพงดิน ใกล้ไนท์บาซาร์ เชียงใหม่ | Kamphaeng Din",
  description:
    "ที่พัก NONOTERU สาขากำแพงดิน ใกล้ไนท์บาซาร์และคูเมืองเชียงใหม่ มีห้องพักรวมเตียงเดี่ยว Stay near Chiang Mai Night Bazaar in our single-bed dormitory.",
  alternates: { canonical: "/kamphaeng-din" },
};

export default async function KamphaengDinPage() {
  const { branch, rooms } = await getPublicBranchData("kamphaeng-din");
  return (
    <>
      {branch && <BranchJsonLd branch={branch} rooms={rooms} />}
      <BranchPageView
        branchSlug="kamphaeng-din"
        branch={branch}
        rooms={rooms}
      />
    </>
  );
}
