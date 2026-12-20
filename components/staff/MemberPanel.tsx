"use client";
import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Ban, BellOff, Bell, Gavel, ScrollText, ShieldAlert, ShieldCheck, UserX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/auth/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiError } from "@/lib/api-client";
import { useStaffAction, useStaffMember } from "@/lib/staff-queries";
import { canAdmin, hasPermission, RANK, ROLE_META } from "@/lib/staff";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/user";
import ActionDialog, { type ActionValues } from "./ActionDialog";
import RoleBadge from "./RoleBadge";
import { ErrorBox } from "./bits";

type Kind = "warn" | "mute" | "unmute" | "ban" | "unban";
type Dialog = { kind: Kind } | { kind: "role"; role: Role } | null;

const SANCTION_STYLE = {
  warn: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  mute: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  ban: "border-red-400/30 bg-red-400/10 text-red-300",
} as const;

const ROLE_ORDER: Role[] = ["user", "hunter_nin", "sennin"];

/** Everything staff can see and do about one member. Shared by /mod/members and /admin/team. */
export default function MemberPanel({ username }: { username: string }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const q = useStaffMember(username);
  const act = useStaffAction();
  const [dialog, setDialog] = useState<Dialog>(null);

  if (q.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-2xl bg-white/10" />
        <Skeleton className="h-40 w-full rounded-2xl bg-white/10" />
      </div>
    );
  }
  if (q.isError) {
    const notFound = q.error instanceof ApiError && q.error.status === 404;
    return notFound ? (
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#161616] p-5 text-sm text-zinc-400">
        <UserX size={20} className="text-zinc-500" /> Nobody is called @{username}.
      </div>
    ) : (
      <ErrorBox message={(q.error as Error)?.message || "Couldn't load this member."} onRetry={() => q.refetch()} />
    );
  }

  const { user: t, sanctions, openReports } = q.data;
  const base = `/users/${encodeURIComponent(t.username)}`;
  const isSelf = me?.id === t.id;
  const outranks = !!me && RANK[me.role] > RANK[t.role] && !isSelf;
  const banned = !!t.bannedAt;
  const muted = !!t.mutedUntil;

  async function run(path: string, body: unknown, done: string) {
    try {
      await act.mutateAsync({ path: `${base}${path}`, body });
      toast({ tone: "success", title: done });
      setDialog(null);
    } catch (e: any) {
      toast({ tone: "error", title: "That didn't work", description: e?.message });
    }
  }

  function confirm(v: ActionValues) {
    if (!dialog) return;
    if (dialog.kind === "role") return run("/role", { role: dialog.role }, `Role changed to ${ROLE_META[dialog.role].label}`);
    switch (dialog.kind) {
      case "warn": return run("/warn", { reason: v.reason }, `Warned @${t.username}`);
      case "mute": return run("/mute", { reason: v.reason, days: v.days }, `Muted @${t.username} for ${v.days} day${v.days > 1 ? "s" : ""}`);
      case "unmute": return run("/unmute", {}, `Unmuted @${t.username}`);
      case "ban": return run("/ban", { reason: v.reason }, `Banned @${t.username}`);
      case "unban": return run("/unban", {}, `Unbanned @${t.username}`);
    }
  }

  const btn =
    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";
  const ghost = `${btn} border-white/15 bg-white/5 text-white hover:bg-white/10`;
  const danger = `${btn} border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20`;

  const dlg = dialog && (dialog.kind === "role" ? null : dialog);
  const copy: Record<Kind, { title: string; desc: string; label: string; danger?: boolean; reason: boolean; days?: boolean }> = {
    warn: { title: `Warn @${t.username}`, desc: "A warning is recorded on their file. It doesn't restrict anything.", label: "Send warning", reason: true },
    mute: { title: `Mute @${t.username}`, desc: "They can still browse and watch, but can't comment until the mute ends.", label: "Mute", reason: true, days: true },
    unmute: { title: `Unmute @${t.username}?`, desc: "They'll be able to comment again right away.", label: "Unmute", reason: false },
    ban: { title: `Ban @${t.username}`, desc: "They're signed out everywhere and can't write anything. You can unban later.", label: "Ban", danger: true, reason: true },
    unban: { title: `Unban @${t.username}?`, desc: "Their account works again right away.", label: "Unban", reason: false },
  };

  const roleOptions = ROLE_ORDER.filter((r) => r !== t.role).map((r) => {
    const need = r === "hunter_nin" ? "roles:assign_hunter_nin" : r === "sennin" ? "roles:assign_sennin" : null;
    const curNeed = t.role === "hunter_nin" ? "roles:assign_hunter_nin" : t.role === "sennin" ? "roles:assign_sennin" : null;
    const ok =
      outranks &&
      t.role !== "rikudo" &&
      (!need || hasPermission(me, need)) &&
      (!curNeed || hasPermission(me, curNeed));
    return { role: r, ok };
  });
  const showRoles = hasPermission(me, "roles:assign_hunter_nin");

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <UserAvatar name={t.displayName || t.username} src={null} className="h-16 w-16 text-xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-bold">{t.displayName || t.username}</h2>
              <RoleBadge role={t.role} showMember />
              {banned && <span className="rounded-full border border-red-400/30 bg-red-400/10 px-2 py-0.5 text-[11px] font-semibold text-red-300">Banned</span>}
              {muted && <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[11px] font-semibold text-sky-300">Muted until {new Date(t.mutedUntil!).toLocaleDateString("en", { month: "short", day: "numeric" })}</span>}
            </div>
            <p className="mt-0.5 text-sm text-zinc-400">
              <Link href={`/user/${t.username}`} className="hover:text-[#fdba74]">@{t.username}</Link>
              <span className="mx-2 text-zinc-700">•</span>joined {timeAgo(t.createdAt)}
              <span className="mx-2 text-zinc-700">•</span>
              {openReports.openUserReports} open report{openReports.openUserReports === 1 ? "" : "s"} on them, {openReports.openCommentReports} on their comments
            </p>
          </div>
          {canAdmin(me) && (
            <Link href={`/admin/audit?target=${t.id}`} className={ghost}>
              <ScrollText size={14} /> Audit trail
            </Link>
          )}
        </div>

        {!outranks && (
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs text-zinc-400">
            <ShieldAlert size={14} className="shrink-0 text-[#fdba74]" />
            {isSelf
              ? "That's you. Staff can't take action against themselves."
              : "You can only take action against people ranked below you, so this record is read-only."}
          </p>
        )}

        {outranks && (
          <div className="mt-5 flex flex-wrap gap-2">
            {hasPermission(me, "users:warn") && (
              <button className={ghost} onClick={() => setDialog({ kind: "warn" })}>
                <AlertTriangle size={14} className="text-amber-300" /> Warn
              </button>
            )}
            {hasPermission(me, "users:mute") &&
              (muted ? (
                <button className={ghost} onClick={() => setDialog({ kind: "unmute" })}>
                  <Bell size={14} className="text-sky-300" /> Unmute
                </button>
              ) : (
                <button className={ghost} onClick={() => setDialog({ kind: "mute" })}>
                  <BellOff size={14} className="text-sky-300" /> Mute
                </button>
              ))}
            {hasPermission(me, "users:ban") &&
              (banned ? (
                <button className={ghost} onClick={() => setDialog({ kind: "unban" })}>
                  <ShieldCheck size={14} className="text-emerald-300" /> Unban
                </button>
              ) : (
                <button className={danger} onClick={() => setDialog({ kind: "ban" })}>
                  <Ban size={14} /> Ban
                </button>
              ))}
          </div>
        )}
      </div>

      {showRoles && (
        <div className="rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#f97316]">
            <Gavel size={15} /> Role
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Currently <span className="font-semibold text-white">{ROLE_META[t.role].label}</span>.{" "}
            {t.role === "rikudo"
              ? "Rikudo can't be changed here. There are at most two, set up by the site owner."
              : "Only staff ranked above someone can change their role. Rikudo can't be handed out from this screen."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {roleOptions.map(({ role, ok }) => (
              <button
                key={role}
                disabled={!ok}
                onClick={() => setDialog({ kind: "role", role })}
                title={ok ? undefined : "Not allowed for your rank"}
                className={cn(ghost, "gap-2")}
              >
                <span className={cn("size-2 rounded-full", ROLE_META[role].dot)} />
                Make {ROLE_META[role].label}
              </button>
            ))}
            {roleOptions.length === 0 && <span className="text-sm text-zinc-500">No other roles available.</span>}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#f97316]">History</h3>
        {sanctions.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">Clean record: no warnings, mutes or bans.</p>
        ) : (
          <ul className="mt-3 divide-y divide-white/5">
            {sanctions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 py-3">
                <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase", SANCTION_STYLE[s.kind])}>{s.kind}</span>
                <p className="min-w-0 flex-1 text-sm text-zinc-200">{s.reason}</p>
                <p className="text-xs text-zinc-500">
                  {timeAgo(s.createdAt)}
                  {s.expiresAt && !s.revokedAt && ` · until ${new Date(s.expiresAt).toLocaleDateString("en", { month: "short", day: "numeric" })}`}
                  {s.revokedAt && " · lifted"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {dlg && (
        <ActionDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          title={copy[dlg.kind].title}
          description={copy[dlg.kind].desc}
          confirmLabel={copy[dlg.kind].label}
          tone={copy[dlg.kind].danger ? "danger" : "primary"}
          reason={copy[dlg.kind].reason}
          askDays={copy[dlg.kind].days}
          busy={act.isPending}
          onConfirm={confirm}
        />
      )}
      {dialog?.kind === "role" && (
        <ActionDialog
          open
          onOpenChange={(o) => !o && setDialog(null)}
          title={`Make @${t.username} a ${ROLE_META[dialog.role].label}?`}
          description={ROLE_META[dialog.role].blurb + ". This is recorded in the audit log."}
          confirmLabel="Change role"
          reason={false}
          busy={act.isPending}
          onConfirm={confirm}
        />
      )}
    </div>
  );
}
