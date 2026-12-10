import React from "react";
import { BranchPageView } from "@/components/BranchPageView";
import { getPublicBranchData } from "@/lib/publicData";

// Re-read prices / room photos from Supabase at most once a minute
export const revalidate = 60;

export default async function KamphaengDinPage() {
  const { branch, rooms } = await getPublicBranchData("kamphaeng-din");
  return <BranchPageView branch={branch} rooms={rooms} />;
}
