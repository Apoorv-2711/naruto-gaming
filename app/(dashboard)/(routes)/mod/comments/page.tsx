"use client";
import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Flag, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ActionDialog from "@/components/staff/ActionDialog";
import RoleBadge from "@/components/staff/RoleBadge";
import { EmptyState, ErrorBox, LoadMore, Reasons, StatusTabs } from "@/components/staff/bits";
import { useToast } from "@/providers/ToastProvider";
import { useCommentReports, useStaffAction } from "@/lib/staff-queries";
import { timeAgo } from "@/lib/time";
import type { CommentReportRow } from "@/types/staff";

type Status = "open" | "reviewed" | "dismissed";

export default function CommentReportsPage() {
  const [status, setStatus] = useState<Status>("open");
  const q = useCommentReports(status);
  const rows = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#f97316]">Comment reports</h2>
        <StatusTabs
          value={status}
          onChange={setStatus}
          options={[
            { value: "open", label: "Open" },
            { value: "reviewed", label: "Removed" },
            { value: "dismissed", label: "Dismissed" },
          ]}
        />
      </div>

      {q.isPending ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40 w-full rounded-2xl bg-white/10" />)}</div>
      ) : q.isError ? (
        <ErrorBox message={(q.error as Error).message} onRetry={() => q.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={status === "open" ? "All clear" : "Nothing here"}
          text={status === "open" ? "No comments are waiting for review. Nice." : "No reports with this status yet."}
        />
      ) : (
        <>
          <ul className="space-y-3">
            {rows.map((r) => (
              <CommentReportCard key={r.commentId} row={r} actionable={status === "open"} />
            ))}
          </ul>
          <LoadMore show={!!q.hasNextPage} loading={q.isFetchingNextPage} onClick={() => q.fetchNextPage()} />
        </>
      )}
    </div>
  );
}

function CommentReportCard({ row: r, actionable }: { row: CommentReportRow; actionable: boolean }) {
  const toast = useToast();
  const act = useStaffAction();
  const [dialog, setDialog] = useState<"remove" | "dismiss" | null>(null);

  async function resolve(action: "dismiss" | "remove_comment", note: string) {
    try {
      await act.mutateAsync({
        path: `/reports/comments/${r.commentId}/resolve`,
        body: { action, ...(note ? { note } : {}) },
      });
      toast({ tone: "success", title: action === "dismiss" ? "Reports dismissed" : "Comment removed" });
      setDialog(null);
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't resolve", description: e?.message });
    }
  }

  return (
    <li className="rounded-2xl border border-white/10 bg-[#161616] p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/10 px-2.5 py-0.5 text-xs font-semibold text-red-300">
          <Flag size={12} /> {r.reportCount} report{r.reportCount === 1 ? "" : "s"}
        </span>
        {r.authorUsername ? (
          <Link href={`/mod/members?u=${r.authorUsername}`} className="font-semibold text-white hover:text-[#fdba74]">
            @{r.authorUsername}
          </Link>
        ) : (
          <span className="text-zinc-500">unknown author</span>
        )}
        <RoleBadge role={r.authorRole} />
        <span className="text-zinc-500">last reported {timeAgo(r.lastReportedAt)}</span>
        <Link href={`/anime/${r.animeId}`} target="_blank" className="ml-auto inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-[#fdba74]">
          {r.episodeId ? "Episode comment" : "Anime page"} <ExternalLink size={12} />
        </Link>
      </div>

      <blockquote className="mt-3 whitespace-pre-wrap break-words rounded-xl border-l-2 border-[#f97316]/60 bg-white/[0.03] px-4 py-3 text-sm text-zinc-200">
        {r.isDeleted ? <span className="italic text-zinc-500">This comment has been removed.</span> : r.body}
      </blockquote>
      <Reasons items={r.reasons} />

      {actionable && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setDialog("dismiss")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium transition hover:bg-white/10"
          >
            <CheckCircle2 size={14} className="text-emerald-300" /> Looks fine, dismiss
          </button>
          {!r.isDeleted && (
            <button
              onClick={() => setDialog("remove")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-4 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <Trash2 size={14} /> Remove comment
            </button>
          )}
          {r.isDeleted && (
            <button
              onClick={() => resolve("dismiss", "")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium hover:bg-white/10"
            >
              Close reports
            </button>
          )}
        </div>
      )}

      <ActionDialog
        open={dialog === "remove"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Remove this comment?"
        description="The text is wiped and replies stay. All reports on it are closed."
        confirmLabel="Remove comment"
        tone="danger"
        reason="optional"
        busy={act.isPending}
        onConfirm={(v) => resolve("remove_comment", v.reason)}
      />
      <ActionDialog
        open={dialog === "dismiss"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Dismiss these reports?"
        description="The comment stays up and the reports are closed."
        confirmLabel="Dismiss"
        reason="optional"
        busy={act.isPending}
        onConfirm={(v) => resolve("dismiss", v.reason)}
      />
    </li>
  );
}
