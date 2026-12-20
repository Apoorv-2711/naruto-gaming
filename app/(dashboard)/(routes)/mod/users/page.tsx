"use client";
import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Ban, BellOff, CheckCircle2, Flag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/auth/UserAvatar";
import ActionDialog from "@/components/staff/ActionDialog";
import RoleBadge from "@/components/staff/RoleBadge";
import { EmptyState, ErrorBox, LoadMore, Reasons, StatusTabs } from "@/components/staff/bits";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { useStaffAction, useUserReports } from "@/lib/staff-queries";
import { hasPermission, RANK } from "@/lib/staff";
import { timeAgo } from "@/lib/time";
import type { UserReportRow } from "@/types/staff";

type Status = "open" | "actioned" | "dismissed";
type Action = "dismiss" | "warn" | "mute" | "ban";

export default function UserReportsPage() {
  const [status, setStatus] = useState<Status>("open");
  const q = useUserReports(status);
  const rows = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#f97316]">User reports</h2>
        <StatusTabs
          value={status}
          onChange={setStatus}
          options={[
            { value: "open", label: "Open" },
            { value: "actioned", label: "Actioned" },
            { value: "dismissed", label: "Dismissed" },
          ]}
        />
      </div>

      {q.isPending ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-36 w-full rounded-2xl bg-white/10" />)}</div>
      ) : q.isError ? (
        <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={status === "open" ? "No reported members" : "Nothing here"}
          text={status === "open" ? "Nobody is waiting for review." : "No reports with this status yet."}
        />
      ) : (
        <>
          <ul className="space-y-3">
            {rows.map((r) => (
              <UserReportCard key={r.userId} row={r} actionable={status === "open"} />
            ))}
          </ul>
          <LoadMore show={!!q.hasNextPage} loading={q.isFetchingNextPage} onClick={() => q.fetchNextPage()} />
        </>
      )}
    </div>
  );
}

function UserReportCard({ row: r, actionable }: { row: UserReportRow; actionable: boolean }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const act = useStaffAction();
  const [dialog, setDialog] = useState<Action | null>(null);

  const outranks = !!me && me.id !== r.userId && RANK[me.role] > RANK[r.role];
  const name = r.username ?? "unknown";

  async function resolve(action: Action, v: { reason: string; days: number }) {
    if (!r.username) return;
    try {
      await act.mutateAsync({
        path: `/reports/users/${encodeURIComponent(r.username)}/resolve`,
        body: {
          action,
          ...(action !== "dismiss" ? { reason: v.reason } : v.reason ? { reason: v.reason } : {}),
          ...(action === "mute" ? { days: v.days } : {}),
        },
      });
      toast({
        tone: "success",
        title: { dismiss: "Reports dismissed", warn: "Warning sent", mute: "Member muted", ban: "Member banned" }[action],
      });
      setDialog(null);
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't resolve", description: e?.message });
    }
  }

  const base = "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition";
  const ghost = `${base} border-white/15 bg-white/5 hover:bg-white/10`;

  const copy: Record<Action, { title: string; desc: string; label: string; danger?: boolean; reason: boolean | "optional"; days?: boolean }> = {
    dismiss: { title: "Dismiss these reports?", desc: "No action is taken and the reports are closed.", label: "Dismiss", reason: "optional" },
    warn: { title: `Warn @${name}`, desc: "Recorded on their file, closes the reports.", label: "Warn", reason: true },
    mute: { title: `Mute @${name}`, desc: "They can't comment until it ends. Closes the reports.", label: "Mute", reason: true, days: true },
    ban: { title: `Ban @${name}`, desc: "Signs them out everywhere. Closes the reports.", label: "Ban", danger: true, reason: true },
  };

  return (
    <li className="rounded-2xl border border-white/10 bg-[#161616] p-5">
      <div className="flex flex-wrap items-center gap-3">
        <UserAvatar name={r.displayName || name} src={null} className="h-11 w-11" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {r.username ? (
              <Link href={`/mod/members?u=${r.username}`} className="font-semibold hover:text-[#fdba74]">
                {r.displayName || r.username}
              </Link>
            ) : (
              <span className="text-zinc-500">unknown user</span>
            )}
            <RoleBadge role={r.role} />
            {r.bannedAt && <span className="rounded-full border border-red-400/30 bg-red-400/10 px-2 py-0.5 text-[11px] font-semibold text-red-300">Banned</span>}
            {r.mutedUntil && new Date(r.mutedUntil) > new Date() && (
              <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[11px] font-semibold text-sky-300">Muted</span>
            )}
          </div>
          <p className="text-xs text-zinc-500">@{name} · last reported {timeAgo(r.lastReportedAt)}</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/10 px-2.5 py-0.5 text-xs font-semibold text-red-300">
          <Flag size={12} /> {r.reportCount} report{r.reportCount === 1 ? "" : "s"}
        </span>
      </div>

      <Reasons items={r.reasons} />

      {actionable && r.username && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button className={ghost} onClick={() => setDialog("dismiss")}>
            <CheckCircle2 size={14} className="text-emerald-300" /> Dismiss
          </button>
          {outranks && hasPermission(me, "users:warn") && (
            <button className={ghost} onClick={() => setDialog("warn")}>
              <AlertTriangle size={14} className="text-amber-300" /> Warn
            </button>
          )}
          {outranks && hasPermission(me, "users:mute") && (
            <button className={ghost} onClick={() => setDialog("mute")}>
              <BellOff size={14} className="text-sky-300" /> Mute
            </button>
          )}
          {outranks && hasPermission(me, "users:ban") && (
            <button className={`${base} border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20`} onClick={() => setDialog("ban")}>
              <Ban size={14} /> Ban
            </button>
          )}
          <Link href={`/mod/members?u=${r.username}`} className="ml-auto inline-flex h-9 items-center text-sm text-zinc-400 hover:text-[#fdba74]">
            Open full record →
          </Link>
        </div>
      )}

      {dialog && (
        <ActionDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          title={copy[dialog].title}
          description={copy[dialog].desc}
          confirmLabel={copy[dialog].label}
          tone={copy[dialog].danger ? "danger" : "primary"}
          reason={copy[dialog].reason}
          askDays={copy[dialog].days}
          busy={act.isPending}
          onConfirm={(v) => resolve(dialog, v)}
        />
      )}
    </li>
  );
}
