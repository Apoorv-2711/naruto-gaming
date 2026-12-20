"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Crown, Lock, ScrollText, Shield, ShieldCheck, UserCog } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import SignInPrompt from "@/components/auth/SignInPrompt";
import { useAuth } from "@/providers/AuthProvider";
import { canAdmin, canModerate } from "@/lib/staff";
import { cn } from "@/lib/utils";
import RoleBadge from "./RoleBadge";

type Section = "mod" | "admin";

const NAV: Record<Section, { href: string; label: string; icon: typeof Shield; exact?: boolean }[]> = {
  mod: [
    { href: "/mod", label: "Overview", icon: Shield, exact: true },
    { href: "/mod/comments", label: "Comment reports", icon: ScrollText },
    { href: "/mod/users", label: "User reports", icon: UserCog },
    { href: "/mod/members", label: "Members", icon: ShieldCheck },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: Crown, exact: true },
    { href: "/admin/team", label: "Team & roles", icon: ShieldCheck },
    { href: "/admin/audit", label: "Audit log", icon: ScrollText },
  ],
};

const COPY: Record<Section, { title: string; sub: string }> = {
  mod: { title: "Moderation", sub: "Review reports, warn, mute and keep the community friendly." },
  admin: { title: "Admin", sub: "Appoint moderators, ban accounts and review everything staff did." },
};

/**
 * Wrapper for /mod and /admin. This only decides what to SHOW: every action is
 * re-checked by the API against the live role, so hiding a page is a courtesy, not security.
 */
export default function StaffShell({ section, children }: { section: Section; children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return (
      <div className="page-container pt-[90px] sm:pt-[110px]">
        <Skeleton className="h-10 w-64 bg-white/10" />
        <Skeleton className="mt-6 h-64 w-full rounded-2xl bg-white/10" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-[56px] sm:pt-[70px]">
        <SignInPrompt emoji="🛡️" title="Staff area" text="Sign in with your staff account to continue." />
      </div>
    );
  }

  const allowed = section === "mod" ? canModerate(user) : canAdmin(user);
  if (!allowed) {
    return (
      <div className="page-container flex min-h-[70dvh] items-center justify-center pt-[56px] sm:pt-[70px]">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#161616] p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
            <Lock size={24} className="text-zinc-400" />
          </div>
          <h1 className="text-xl font-bold text-white">
            {section === "admin" && canModerate(user) ? "Admins only" : "Staff only"}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            {section === "admin" && canModerate(user)
              ? "This area is for Sennin and Rikudo. You can still use the moderation tools."
              : "Your account doesn't have access to this area."}
          </p>
          <Link
            href={section === "admin" && canModerate(user) ? "/mod" : "/home"}
            className="mt-5 inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-5 text-sm font-semibold text-white"
          >
            {section === "admin" && canModerate(user) ? "Go to moderation" : "Back home"}
          </Link>
        </div>
      </div>
    );
  }

  const other = section === "mod" ? (canAdmin(user) ? { href: "/admin", label: "Admin panel" } : null) : { href: "/mod", label: "Moderation" };

  return (
    <div className="pt-[56px] text-white sm:pt-[70px]">
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#1b1b1b] to-[#121212]">
        <div aria-hidden className="absolute -right-10 -top-24 size-72 rounded-full bg-[#f97316]/15 blur-3xl" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.05]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "20px 20px" }}
        />
        <div className="page-container relative flex flex-col gap-4 py-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-[#f97316] sm:text-3xl">{COPY[section].title}</h1>
              <RoleBadge role={user.role} />
            </div>
            <p className="mt-1 text-sm text-zinc-400">{COPY[section].sub}</p>
          </div>
          {other && (
            <Link
              href={other.href}
              className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium transition hover:bg-white/10 sm:self-auto"
            >
              {other.label} <ArrowRight size={14} />
            </Link>
          )}
        </div>
        <nav aria-label={`${COPY[section].title} sections`} className="page-container relative flex gap-1 overflow-x-auto pb-3">
          {NAV[section].map((n) => {
            const active = n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(`${n.href}/`);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition",
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`staff-tab-${section}`}
                    className="absolute inset-0 rounded-full bg-[#f97316]/20 ring-1 ring-[#f97316]/50"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <n.icon size={14} className={cn("relative", active && "text-[#fdba74]")} />
                <span className="relative">{n.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="page-container min-h-[55dvh] py-8 pb-20">{children}</div>
    </div>
  );
}
