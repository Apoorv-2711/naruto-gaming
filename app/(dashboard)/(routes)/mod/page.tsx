"use client";
import Link from "next/link";
import { ArrowRight, ScrollText, UserCog } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import MemberLookup from "@/components/staff/MemberLookup";
import RoleBadge from "@/components/staff/RoleBadge";
import { useAuth } from "@/providers/AuthProvider";
import { useCommentReports, useUserReports } from "@/lib/staff-queries";
import { ROLE_META } from "@/lib/staff";

function Count({ loading, items, more }: { loading: boolean; items?: number; more?: boolean }) {
  if (loading) return <Skeleton className="h-9 w-12 bg-white/10" />;
  return <span className="text-4xl font-extrabold tabular-nums text-white">{items ?? 0}{more ? "+" : ""}</span>;
}

export default function ModHome() {
  const { user } = useAuth();
  const comments = useCommentReports("open");
  const users = useUserReports("open");
  const cItems = comments.data?.pages.flatMap((p) => p.items).length;
  const uItems = users.data?.pages.flatMap((p) => p.items).length;

  const cards = [
    { href: "/mod/comments", title: "Comment reports", text: "Comments members flagged", icon: ScrollText, count: <Count loading={comments.isPending} items={cItems} more={comments.hasNextPage} /> },
    { href: "/mod/users", title: "User reports", text: "Members reported by others", icon: UserCog, count: <Count loading={users.isPending} items={uItems} more={users.hasNextPage} /> },
  ];

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-xl font-bold text-[#f97316]">Needs attention</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {cards.map((c, i) => (
            <Link
              key={c.href}
              href={c.href}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#161616] p-6 transition hover:-translate-y-0.5 hover:border-[#f97316]/50 hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.5)]"
            >
              <span className="absolute right-5 top-4 text-2xl font-bold text-white/15">{(i + 1).toString().padStart(2, "0")}</span>
              <c.icon size={20} className="text-[#fdba74]" />
              <div className="mt-4 flex items-end gap-3">
                {c.count}
                <span className="pb-1 text-sm text-zinc-400">open</span>
              </div>
              <p className="mt-2 text-base font-semibold">{c.title}</p>
              <p className="text-sm text-zinc-500">{c.text}</p>
              <ArrowRight size={16} className="absolute bottom-5 right-5 text-zinc-600 transition group-hover:translate-x-1 group-hover:text-[#fdba74]" />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#f97316]">Look up a member</h2>
        <p className="mb-4 mt-1 text-sm text-zinc-500">See someone&apos;s record and history, or take action on them.</p>
        <MemberLookup basePath="/mod/members" />
      </section>

      {user && (
        <section className="rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold">Your access</h2>
            <RoleBadge role={user.role} />
          </div>
          <p className="mt-1 text-sm text-zinc-400">{ROLE_META[user.role].blurb}.</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {(user.permissions ?? []).map((p) => (
              <li key={p} className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300">
                {p.replace(":", " · ").replaceAll("_", " ")}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
