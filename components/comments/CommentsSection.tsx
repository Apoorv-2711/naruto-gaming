"use client";
import { useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { BellOff, Flame, LogIn, MessageSquare, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/auth/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { apiData } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import type { CommentPage } from "@/types/user";
import CommentItem from "./CommentItem";
import Composer from "./Composer";

type Props = {
  animeId: string;
  /** set for episode discussions; omit for the anime page */
  episodeId?: string | null;
  title?: string;
  className?: string;
};

type Sort = "newest" | "top";

/**
 * Public to read, login to write. Guests get a gentle prompt instead of the composer.
 */
export default function CommentsSection({ animeId, episodeId, title = "Comments", className }: Props) {
  const { user, openAuth } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const [sort, setSort] = useState<Sort>("newest");

  const q = useInfiniteQuery({
    queryKey: ["comments", "list", animeId, episodeId ?? null, sort],
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const qs = new URLSearchParams({ animeId, sort, limit: "15" });
      if (episodeId) qs.set("episodeId", episodeId);
      if (pageParam) qs.set("cursor", pageParam);
      return apiData<CommentPage>(`/comments?${qs}`);
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 20_000,
  });
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  const refresh = () => qc.invalidateQueries({ queryKey: ["comments"] });

  async function post(body: string, isSpoiler: boolean) {
    try {
      await apiData("/comments", {
        method: "POST",
        body: { animeId, episodeId: episodeId ?? undefined, body, isSpoiler },
      });
      setSort("newest");
      await refresh();
    } catch (e: any) {
      toast({
        tone: "error",
        title: e?.status === 429 ? "Slow down a little" : "Couldn't post comment",
        description: e?.message,
      });
      throw e;
    }
  }

  const name = user ? user.profile.displayName || user.profile.username : "";

  return (
    <section className={cn("space-y-5", className)} aria-label="Comments">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-white">
          <span className="h-6 w-1 rounded-full bg-[#f97316]" />
          {title}
        </h2>
        <div role="tablist" aria-label="Sort comments" className="inline-flex rounded-full bg-white/[0.06] p-1">
          {([
            ["newest", "Newest", Sparkles],
            ["top", "Top", Flame],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              role="tab"
              aria-selected={sort === id}
              onClick={() => setSort(id)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition",
                sort === id ? "bg-[#f97316] text-white shadow" : "text-zinc-400 hover:text-white"
              )}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      {user && user.mutedUntil && new Date(user.mutedUntil) > new Date() ? (
        <div className="flex items-start gap-3 rounded-xl border border-sky-400/30 bg-sky-400/10 p-4">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
            <BellOff size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Commenting is paused for your account</p>
            <p className="text-xs text-zinc-400">
              A moderator muted you until{" "}
              {new Date(user.mutedUntil).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}. You can still watch, read and like.
            </p>
          </div>
        </div>
      ) : user ? (
        <div className="flex gap-3">
          <UserAvatar name={name} src={user.profile.avatarUrl} className="h-10 w-10" />
          <Composer
            className="flex-1"
            placeholder={episodeId ? "Share your thoughts on this episode…" : "What do you think of this anime?"}
            onSubmit={post}
          />
        </div>
      ) : (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#f97316]/20 bg-gradient-to-r from-[#f97316]/10 via-transparent to-transparent p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f97316]/15 text-[#fdba74]">
              <MessageSquare size={17} />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Join the conversation</p>
              <p className="text-xs text-zinc-400">Sign in to comment, reply and like. Reading is open to everyone.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => openAuth("signin", "Sign in to leave a comment.")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-4 text-xs font-bold text-white transition hover:brightness-110"
            >
              <LogIn size={14} /> Sign in
            </button>
            <button
              onClick={() => openAuth("signup", "Create a free account to comment.")}
              className="inline-flex h-9 items-center rounded-full border border-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              Join free
            </button>
          </div>
        </div>
      )}

      {q.isPending ? (
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full bg-white/10" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32 bg-white/10" />
                <Skeleton className="h-3.5 w-full bg-white/10" />
                <Skeleton className="h-3.5 w-2/3 bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      ) : q.isError ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-zinc-400">
          Couldn&apos;t load comments right now.{" "}
          <button onClick={() => q.refetch()} className="font-semibold text-[#f97316] hover:underline">
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
          <p className="text-3xl">💬</p>
          <p className="mt-2 text-sm font-semibold text-white">No comments yet</p>
          <p className="text-xs text-zinc-500">Be the first to share your thoughts.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((c) => (
            <CommentItem key={c.id} comment={c} rootId={c.id} onChanged={refresh} />
          ))}
          {q.hasNextPage && (
            <div className="flex justify-center pt-1">
              <button
                onClick={() => q.fetchNextPage()}
                disabled={q.isFetchingNextPage}
                className="h-10 rounded-full border border-white/15 px-6 text-sm font-semibold text-white transition hover:border-[#f97316]/60 hover:bg-white/5 disabled:opacity-60"
              >
                {q.isFetchingNextPage ? "Loading…" : "Load more comments"}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
