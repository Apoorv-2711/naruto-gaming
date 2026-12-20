import type { Metadata } from "next";
import StaffShell from "@/components/staff/StaffShell";

export const metadata: Metadata = {
  title: "Admin | Naruto Gaming",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <StaffShell section="admin">{children}</StaffShell>;
}
