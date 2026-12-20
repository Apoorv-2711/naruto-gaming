"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Eye,
  Flag,
  Heart,
  Loader2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import UserAvatar from "@/components/auth/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { api, apiData } from "@/lib/api-client";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { CommentData, CommentPage } from "@/types/user";
import Composer from "./Composer";

type Props = {
  comment: CommentData;
  /** id of the top-level comment replies attach to */
  rootId: string;
  isReply?: boolean;
  onChanged: () => void;
};

import { hasPermission } from "@/lib/staff";

const REPORT_REASONS = ["Spam", "Harassment or hate", "Unmarked spoiler", "Something else"];

export default function CommentItem({ comment: c, rootId, isReply, onChanged }: Props) {
  const { user, openAuth } = useAuth();
  const toast = useToast();
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // optimistic like state, re-synced when fresh data arrives
  const [liked, setLiked] = useState(c.likedByMe);
  const [likes, setLikes] = useState(c.likeCount);
  const [liking, setLiking] = useState(false);
  useEffect(() => {
    setLiked(c.likedByMe);
    setLikes(c.likeCount);
  }, [c.likedByMe, c.likeCount]);

  const name = c.author?.displayName || c.author?.username || "Unknown";

  async function toggleLike() {
    if (!user) return openAuth("signin", "Sign in to like comments.");
    if (liking || c.isDeleted) return;
    const next = !liked;
    setLiking(true);
    setLiked(next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));
    try {
      const res = await apiData<{ liked: boolean; likeCount: number }>(`/comments/${c.id}/like`, {
        method: next ? "POST" : "DELETE",
      });
      setLiked(res.liked);
      setLikes(res.likeCount);
    } catch (e: any) {
      setLiked(!next);
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)));
      toast({ tone: "error", title: "Couldn't update like", description: e?.message });
    } finally {
      setLiking(false);
    }
  }

  function startReply() {
    if (!user) return openAuth("signin", "Sign in to join the conversation.");
    setReplying((r) => !r);
  }

  async function postReply(body: string, isSpoiler: boolean) {
    try {
      await apiData("/comments", { method: "POST", body: { parentId: rootId, body, isSpoiler } });
      setReplying(false);
      setShowReplies(true);
      onChanged();
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't post reply", description: e?.message });
      throw e;
    }
  }

  async function saveEdit(body: string, isSpoiler: boolean) {
    try {
      await apiData(`/comments/${c.id}`, { method: "PATCH", body: { body, isSpoiler } });
      setEditing(false);
      onChanged();
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't save edit", description: e?.message });
      throw e;
    }
  }

  async function doDelete() {
    try {
      await api(`/comments/${c.id}`, { method: "DELETE" });
      setConfirmDelete(false);
      toast({ tone: "info", title: "Comment deleted" });
      onChanged();
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't delete", description: e?.message });
    }
  }

  const spoilerHidden = c.isSpoiler && !revealed && !c.isMine;

  return (
    <article className="flex gap-3" id={`comment-${c.id}`}>
      {c.author && !c.isDeleted ? (
        <Link href={`/user/${c.author.username}`} className="shrink-0" aria-label={`${name}'s profile`}>
          <UserAvatar name={name} src={c.author.avatarUrl} className={isReply ? "h-8 w-8" : "h-10 w-10"} />
        </Link>
      ) : (
        <div className={cn("shrink-0 rounded-full bg-white/10", isReply ? "h-8 w-8" : "h-10 w-10")} />
      )}

      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-baseline gap-x-2 text-sm">
          {c.isDeleted ? (
            <span className="font-medium text-zinc-500">[deleted]</span>
          ) : (
            <Link href={`/user/${c.author?.username}`} className="font-semibold text-white hover:text-[#fdba74]">
              {name}
            </Link>
          )}
          {c.isMine && !c.isDeleted && (
            <span className="rounded bg-[#f97316]/15 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-[#fdba74]">
              You
            </span>
          )}
          <time dateTime={c.createdAt} title={new Date(c.createdAt).toLocaleString()} className="text-xs text-zinc-500">
            {timeAgo(c.createdAt)}
            {c.editedAt && !c.isDeleted ? " · edited" : ""}
          </time>
        </header>

        {editing ? (
          <Composer
            className="mt-2"
            autoFocus
            initialBody={c.body}
            initialSpoiler={c.isSpoiler}
            submitLabel="Save"
            onSubmit={saveEdit}
            onCancel={() => setEditing(false)}
          />
        ) : c.isDeleted ? (
          <p className="mt-1 text-sm italic text-zinc-600">This comment was deleted.</p>
        ) : (
          <div className="relative mt-1">
            <p
              className={cn(
                "whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-200 transition",
                spoilerHidden && "select-none blur-md"
              )}
              aria-hidden={spoilerHidden}
            >
              {c.body}
            </p>
            {spoilerHidden && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-black/20 text-xs font-semibold text-[#fdba74] transition hover:bg-black/10"
              >
                <Eye size={14} /> Spoiler · click to reveal
              </button>
            )}
          </div>
        )}

        {!editing && !c.isDeleted && (
          <div className="mt-2 flex flex-wrap items-center gap-1 text-xs">
            <button
              type="button"
              onClick={toggleLike}
              aria-pressed={liked}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 font-medium transition",
                liked ? "bg-[#f97316]/15 text-[#f97316]" : "text-zinc-400 hover:bg-white/10 hover:text-white"
              )}
            >
              <Heart size={14} className={cn(liked && "fill-current")} />
              {likes > 0 ? likes : "Like"}
            </button>
            <button
              type="button"
              onClick={startReply}
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 font-medium text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <MessageCircle size={14} /> Reply
            </button>

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="More actions"
                  className="inline-flex size-7 items-center justify-center rounded-full text-zinc-500 outline-none transition hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#f97316]"
                >
                  <MoreHorizontal size={16} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40 rounded-xl border-white/10 bg-[#161616]/95 p-1.5 text-white backdrop-blur">
                  {c.isMine ? (
                    <>
                      <DropdownMenuItem onSelect={() => setEditing(true)} className="cursor-pointer gap-2 rounded-lg text-sm focus:bg-white/10 focus:text-white">
                        <Pencil size={14} /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setConfirmDelete(true)} className="cursor-pointer gap-2 rounded-lg text-sm text-red-300 focus:bg-red-500/15 focus:text-red-200">
                        <Trash2 size={14} /> Delete
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onSelect={() => setReporting(true)} className="cursor-pointer gap-2 rounded-lg text-sm focus:bg-white/10 focus:text-white">
                        <Flag size={14} /> Report
                      </DropdownMenuItem>
                      {hasPermission(user, "comments:remove") && (
                        <DropdownMenuItem onSelect={() => setConfirmDelete(true)} className="cursor-pointer gap-2 rounded-lg text-sm text-red-300 focus:bg-red-500/15 focus:text-red-200">
                          <Trash2 size={14} /> Remove (mod)
                        </DropdownMenuItem>
                      )}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}

        {confirmDelete && (
          <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            Delete this comment?
            <button onClick={doDelete} className="rounded-full bg-red-500 px-3 py-1 font-semibold text-white hover:bg-red-400">
              Delete
            </button>
            <button onClick={() => setConfirmDelete(false)} className="rounded-full px-3 py-1 text-zinc-300 hover:bg-white/10">
              Keep it
            </button>
          </div>
        )}

        {replying && (
          <Composer
            className="mt-3"
            autoFocus
            placeholder={`Reply to ${name}…`}
            submitLabel="Reply"
            onSubmit={postReply}
            onCancel={() => setReplying(false)}
          />
        )}

        {/* replies live under top-level comments only */}
        {!isReply && (c.replyCount > 0 || showReplies) && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setShowReplies((s) => !s)}
              aria-expanded={showReplies}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f97316] transition hover:text-[#fdba74]"
            >
              <ChevronDown size={14} className={cn("transition-transform", showReplies && "rotate-180")} />
              {showReplies ? "Hide replies" : `View ${c.replyCount} ${c.replyCount === 1 ? "reply" : "replies"}`}
            </button>
            {showReplies && <Replies rootId={c.id} onChanged={onChanged} />}
          </div>
        )}
      </div>

      <ReportDialog commentId={c.id} open={reporting} onOpenChange={setReporting} />
    </article>
  );
}

function Replies({ rootId, onChanged }: { rootId: string; onChanged: () => void }) {
  const qc = useQueryClient();
  const q = useInfiniteQuery({
    queryKey: ["comments", "replies", rootId],
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      apiData<CommentPage>(`/comments/${rootId}/replies?limit=10${pageParam ? `&cursor=${pageParam}` : ""}`),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  const changed = () => {
    qc.invalidateQueries({ queryKey: ["comments", "replies", rootId] });
    onChanged();
  };

  if (q.isPending) {
    return (
      <div className="flex items-center gap-2 py-3 text-xs text-zinc-500">
        <Loader2 size={14} className="animate-spin" /> Loading replies…
      </div>
    );
  }
  if (q.isError) {
    return (
      <button onClick={() => q.refetch()} className="py-2 text-xs text-red-300 hover:underline">
        Couldn&apos;t load replies. Retry
      </button>
    );
  }
  return (
    <div className="mt-3 space-y-4 border-l border-white/10 pl-4">
      {items.map((r) => (
        <CommentItem key={r.id} comment={r} rootId={rootId} isReply onChanged={changed} />
      ))}
      {q.hasNextPage && (
        <button
          onClick={() => q.fetchNextPage()}
          disabled={q.isFetchingNextPage}
          className="text-xs font-semibold text-[#f97316] hover:text-[#fdba74]"
        >
          {q.isFetchingNextPage ? "Loading…" : "Show more replies"}
        </button>
      )}
    </div>
  );
}

function ReportDialog({
  commentId,
  open,
  onOpenChange,
}: {
  commentId: string;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const toast = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const text = details.trim() ? `${reason}: ${details.trim()}` : reason;
      await apiData(`/comments/${commentId}/report`, { method: "POST", body: { reason: text.slice(0, 500) } });
      toast({ tone: "success", title: "Thanks for the report", description: "Our moderators will take a look." });
      onOpenChange(false);
      setDetails("");
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't send report", description: e?.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border-white/10 bg-[#161616] text-white">
        <DialogTitle>Report comment</DialogTitle>
        <DialogDescription className="text-zinc-400">What&apos;s wrong with this comment?</DialogDescription>
        <div className="flex flex-wrap gap-2">
          {REPORT_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              aria-pressed={reason === r}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                reason === r
                  ? "border-[#f97316] bg-[#f97316]/15 text-[#fdba74]"
                  : "border-white/10 text-zinc-300 hover:border-white/25"
              )}
            >
              {r}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={details}
          maxLength={400}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Add details (optional)"
          className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm placeholder:text-zinc-600 focus:border-[#f97316]/60 focus:outline-none"
        />
        <div className="flex justify-end gap-2">
          <button onClick={() => onOpenChange(false)} className="h-10 rounded-full px-4 text-sm text-zinc-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy && <Loader2 size={14} className="animate-spin" />} Send report
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
