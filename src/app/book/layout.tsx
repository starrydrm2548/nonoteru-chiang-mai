import { redirect } from "next/navigation";
import { BOOKING_ENABLED } from "@/lib/features";

export const metadata = { robots: { index: false, follow: false } };

export default function BookLayout({ children }: { children: React.ReactNode }) {
  if (!BOOKING_ENABLED) redirect("/contact");
  return children;
}
