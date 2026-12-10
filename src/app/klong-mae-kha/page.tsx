import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export default async function KlongMaeKhaPage() {
  const { branch, rooms } = await getPublicBranchData("klong-mae-kha");
  return (
    <BranchPageView
      branchSlug="klong-mae-kha"
      branch={branch}
      rooms={rooms}
    />
  );
}
