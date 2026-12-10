import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";
import { BranchJsonLd } from "@/components/BranchJsonLd";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ที่พักกำแพงดิน ใกล้ไนท์บาซาร์ เชียงใหม่ | Kamphaeng Din",
  description:
    "ที่พัก NONOTERU สาขากำแพงดิน ใกล้ไนท์บาซาร์และคูเมืองเชียงใหม่ มีห้องครอบครัวและห้องพักรวมเตียงล่างทั้งหมด Stay near Chiang Mai Night Bazaar: family rooms and all-lower-bunk dormitory.",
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
