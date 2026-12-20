"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, ChevronDown, Loader2, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import SignInPrompt from "@/components/auth/SignInPrompt";
import ContinueCard from "@/components/watchlist/ContinueCard";
import Poster from "@/components/watchlist/Poster";
import { STATUS_ICON, STATUS_TONE } from "@/components/watchlist/status";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  useContinueWatching,
  useRemoveFromWatchlist,
  useSetWatchStatus,
  useWatchlist,
} from "@/lib/user-queries";
import { cn } from "@/lib/utils";
import {
  STATUS_LABEL,
  WATCH_STATUSES,
  type WatchStatus,
  type WatchlistItem,
} from "@/types/user";

type Tab = "continue" | "all" | WatchStatus;

function WatchlistContent() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const initial = params.get("tab");
  const [tab, setTab] = useState<Tab>(
    initial === "continue" || WATCH_STATUSES.includes(initial as WatchStatus)
      ? (initial as Tab)
      : "all"
  );

  useEffect(() => {
    document.title = "My Watchlist | Naruto Gaming";
  }, []);

  const all = useWatchlist();
  const filtered = useWatchlist(tab !== "all" && tab !== "continue" ? tab : undefined);
  const cont = useContinueWatching(50);

  if (isLoading) {
    return (
      <div className="page-container py-10">
        <Skeleton className="h-10 w-64 bg-white/10" />
      </div>
    );
  }
  if (!user) {
    return (
      <SignInPrompt
        emoji="🔖"
        title="Your watchlist lives here"
        text="Sign in to save anime, track what you're watching and jump back into any episode."
      />
    );
  }

  const counts = all.data?.counts;
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "all", label: "All", count: all.data?.total },
    { id: "continue", label: "Continue watching", count: cont.data?.length },
    ...WATCH_STATUSES.map((s) => ({ id: s as Tab, label: STATUS_LABEL[s], count: counts?.[s] })),
  ];

  function pick(next: Tab) {
    setTab(next);
    router.replace(next === "all" ? "/watchlist" : `/watchlist?tab=${next}`, { scroll: false });
  }

  const list = tab === "all" ? all : filtered;

  return (
    <div className="pt-[56px] text-white sm:pt-[70px]">
      <header className="relative overflow-hidden border-b border-white/5">
        <div aria-hidden className="absolute -top-20 right-0 size-80 rounded-full bg-[#f97316]/15 blur-3xl" />
        <div className="page-container relative py-8 sm:py-10">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#f97316]">
            <Bookmark size={14} /> Library
          </p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">My Watchlist</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {all.data ? `${all.data.total} anime saved` : "Loading your list…"}
          </p>
        </div>
      </header>

      <div className="page-container py-6">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-3 scrollbar-none" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => pick(t.id)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition",
                tab === t.id
                  ? "border-[#f97316] bg-[#f97316]/15 text-[#fdba74]"
                  : "border-white/10 text-zinc-300 hover:border-white/25 hover:text-white"
              )}
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] tabular-nums",
                    tab === t.id ? "bg-[#f97316]/25" : "bg-white/10 text-zinc-400"
                  )}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {tab === "continue" ? (
            cont.isPending ? (
              <GridSkeleton wide />
            ) : !cont.data?.length ? (
              <Empty
                title="Nothing in progress"
                text="Start an episode and it'll show up here so you can resume in one click."
              />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
                {cont.data.map((item) => (
                  <div key={item.animeId} className="[&>a]:w-full">
                    <ContinueCard item={item} />
                  </div>
                ))}
              </div>
            )
          ) : list.isPending ? (
            <GridSkeleton />
          ) : list.isError ? (
            <p className="py-10 text-center text-sm text-red-300">
              Couldn&apos;t load your list. Please refresh.
            </p>
          ) : !list.data?.items.length ? (
            <Empty
              title={tab === "all" ? "Your list is empty" : `Nothing in "${STATUS_LABEL[tab as WatchStatus]}"`}
              text="Open any anime and tap “Add to list” to save it here."
              cta
            />
          ) : (
            <motion.div layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              <AnimatePresence>
                {list.data.items.map((item) => (
                  <WatchCard key={item.id} item={item} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function WatchCard({ item }: { item: WatchlistItem }) {
  const setStatus = useSetWatchStatus();
  const remove = useRemoveFromWatchlist();
  const toast = useToast();
  const Icon = STATUS_ICON[item.status];
  const busy = setStatus.isPending || remove.isPending;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group space-y-2"
    >
      <Link
        href={`/anime/${item.animeId}`}
        className="relative block aspect-[3/4] overflow-hidden rounded-xl bg-[#1a1a1a] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-[#f97316]/60 group-hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.6)]"
      >
        <Poster src={item.poster} alt={item.title} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        {item.type && (
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-200 backdrop-blur">
            {item.type}
          </span>
        )}
      </Link>
      <div className="space-y-1.5">
        <Link href={`/anime/${item.animeId}`} className="line-clamp-2 text-sm font-semibold leading-snug text-white hover:text-[#fdba74]">
          {item.title}
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger
            disabled={busy}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 outline-none transition hover:brightness-125 focus-visible:ring-2 disabled:opacity-60",
              STATUS_TONE[item.status]
            )}
          >
            {busy ? <Loader2 size={12} className="animate-spin" /> : <Icon size={12} />}
            {STATUS_LABEL[item.status]}
            <ChevronDown size={12} className="opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-48 rounded-xl border-white/10 bg-[#161616]/95 p-1.5 text-white backdrop-blur">
            {WATCH_STATUSES.map((s) => {
              const SIcon = STATUS_ICON[s];
              return (
                <DropdownMenuItem
                  key={s}
                  onSelect={() =>
                    s !== item.status &&
                    setStatus
                      .mutateAsync({ animeId: item.animeId, title: item.title, poster: item.poster, type: item.type, status: s })
                      .then(() => toast({ tone: "success", title: `Moved to ${STATUS_LABEL[s]}`, description: item.title }))
                      .catch((e) => toast({ tone: "error", title: "Couldn't update", description: e?.message }))
                  }
                  className={cn(
                    "cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-sm focus:bg-white/10 focus:text-white",
                    s === item.status ? "text-[#fdba74]" : "text-zinc-200"
                  )}
                >
                  <SIcon size={15} /> {STATUS_LABEL[s]}
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              onSelect={() =>
                remove
                  .mutateAsync(item.animeId)
                  .then(() => toast({ tone: "info", title: "Removed", description: item.title }))
                  .catch((e) => toast({ tone: "error", title: "Couldn't remove", description: e?.message }))
              }
              className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-sm text-red-300 focus:bg-red-500/15 focus:text-red-200"
            >
              <Trash2 size={15} /> Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.article>
  );
}

function GridSkeleton({ wide }: { wide?: boolean }) {
  return (
    <div
      className={cn(
        "grid gap-4",
        wide
          ? "grid-cols-[repeat(auto-fill,minmax(220px,1fr))]"
          : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
      )}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className={cn("rounded-xl bg-white/10", wide ? "aspect-video" : "aspect-[3/4]")} />
      ))}
    </div>
  );
}

function Empty({ title, text, cta }: { title: string; text: string; cta?: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#f97316]/10 text-2xl ring-1 ring-[#f97316]/20">
        🍥
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>
      {cta && (
        <Link
          href="/search"
          className="mt-5 inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Browse anime
        </Link>
      )}
    </div>
  );
}

export default function WatchlistPage() {
  return (
    <Suspense fallback={null}>
      <WatchlistContent />
    </Suspense>
  );
}
