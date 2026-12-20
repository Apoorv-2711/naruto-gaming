import { Crown, Shield, ShieldCheck, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_META } from "@/lib/staff";
import type { Role } from "@/types/user";

const ICON = { user: null, hunter_nin: Swords, sennin: ShieldCheck, rikudo: Crown } as const;

/** Small pill for a staff rank. Renders nothing for plain members unless `showMember`. */
export default function RoleBadge({
  role,
  showMember = false,
  className,
}: {
  role: Role | null | undefined;
  showMember?: boolean;
  className?: string;
}) {
  if (!role || (role === "user" && !showMember)) return null;
  const meta = ROLE_META[role];
  const Icon = ICON[role] ?? Shield;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-none",
        meta.chip,
        className
      )}
    >
      {role !== "user" && <Icon size={11} />}
      {meta.label}
    </span>
  );
}
