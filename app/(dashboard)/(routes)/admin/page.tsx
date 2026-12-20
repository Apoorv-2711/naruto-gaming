"use client";
import Link from "next/link";
import { ArrowRight, ScrollText, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AuditRow from "@/components/staff/AuditRow";
import { useAuditLog, useRoleLadder } from "@/lib/staff-queries";
import { ROLE_META } from "@/lib/staff";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/user";

const ORDER: Role[] = ["rikudo", "sennin", "hunter_nin", "user"];

export default function AdminHome() {
  const ladder = useRoleLadder();
  const audit = useAuditLog("", "");
  const recent = audit.data?.pages[0]?.items.slice(0, 6) ?? [];

  return (
    <div className="space-y-10">
      <section className="grid gap-4 sm:grid-cols-2">
        {[
          { href: "/admin/team", icon: ShieldCheck, title: "Team & roles", text: "Appoint or remove Hunter-nin and Sennin, ban or unban accounts." },
          { href: "/admin/audit", icon: ScrollText, title: "Audit log", text: "Every moderation action: who did what, to whom, and why." },
        ].map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#161616] p-6 transition hover:-translate-y-0.5 hover:border-[#f97316]/50 hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.5)]"
          >
            <span className="absolute right-5 top-4 text-2xl font-bold text-white/15">{(i + 1).toString().padStart(2, "0")}</span>
            <c.icon size={20} className="text-[#fdba74]" />
            <p className="mt-4 text-lg font-semibold">{c.title}</p>
            <p className="mt-1 max-w-xs text-sm text-zinc-500">{c.text}</p>
            <ArrowRight size={16} className="absolute bottom-5 right-5 text-zinc-600 transition group-hover:translate-x-1 group-hover:text-[#fdba74]" />
          </Link>
        ))}
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#f97316]">The ladder</h2>
        <p className="mb-4 mt-1 text-sm text-zinc-500">Higher ranks can act on lower ones, never the other way round.</p>
        {ladder.isPending ? (
          <Skeleton className="h-48 w-full rounded-2xl bg-white/10" />
        ) : (
          <ol className="space-y-2.5">
            {ORDER.map((role, i) => {
              const info = ladder.data?.roles.find((r) => r.role === role);
              return (
                <li key={role} className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#161616] px-5 py-4">
                  <span className="w-7 text-2xl font-bold tabular-nums text-white/25">{(i + 1).toString().padStart(2, "0")}</span>
                  <span className={cn("size-2.5 rounded-full", ROLE_META[role].dot)} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      {ROLE_META[role].label}
                      {role === "rikudo" && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400">max 2</span>}
                    </p>
                    <p className="text-sm text-zinc-500">{ROLE_META[role].blurb}</p>
                  </div>
                  <span className="text-xs text-zinc-500">{info ? `${info.permissions.length} permissions` : ""}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#f97316]">Recent activity</h2>
          <Link href="/admin/audit" className="text-sm text-zinc-400 hover:text-[#fdba74]">See all →</Link>
        </div>
        {audit.isPending ? (
          <Skeleton className="h-40 w-full rounded-2xl bg-white/10" />
        ) : recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-sm text-zinc-500">Nothing yet. Staff actions will show up here.</p>
        ) : (
          <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-[#161616] px-5">
            {recent.map((e) => <AuditRow key={e.id} entry={e} />)}
          </ul>
        )}
      </section>
      <p className="text-xs text-zinc-600">
        Rikudo accounts are created by the site owner with a script, never from this screen.
      </p>
    </div>
  );
}
