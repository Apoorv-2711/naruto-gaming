import type { Metadata } from "next";
import StaffShell from "@/components/staff/StaffShell";

export const metadata: Metadata = {
  title: "Moderation | Naruto Gaming",
  robots: { index: false, follow: false },
};

export default function ModLayout({ children }: { children: React.ReactNode }) {
  return <StaffShell section="mod">{children}</StaffShell>;
}
