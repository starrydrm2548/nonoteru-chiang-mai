import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export default async function KamphaengDinPage() {
  const { branch, rooms } = await getPublicBranchData("kamphaeng-din");
  return (
    <BranchPageView
      branchSlug="kamphaeng-din"
      branch={branch}
      rooms={rooms}
    />
  );
}
