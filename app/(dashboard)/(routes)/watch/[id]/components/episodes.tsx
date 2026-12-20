"use client";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ScrapedAnimeEpisodes } from "@/types/scrapper/animeEpisodes";
import type { EpisodeProgress } from "@/types/user";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

const BLOCK_SIZE = 100;

type Props = {
  episodes?: ScrapedAnimeEpisodes;
  activeEpisode?: string | null;
  /** saved progress by episodeId (logged-in viewers only) */
  progress?: Record<string, EpisodeProgress>;
  isEpisodesLoading?: boolean;
  isEpisodesError?: boolean;
};

export default function Episodes({
  episodes,
  activeEpisode,
  progress,
  isEpisodesLoading,
  isEpisodesError,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [block, setBlock] = useState(0);
  const activeRef = useRef<HTMLButtonElement | null>(null);

  const list = useMemo(() => episodes?.episodes ?? [], [episodes]);
  const activeIndex = list.findIndex((ep) => ep.episodeId === activeEpisode);
  const blockCount = Math.ceil(list.length / BLOCK_SIZE);
  const normalized = query.trim().toLowerCase();

  // Jump to the block that holds the active episode.
  useEffect(() => {
    if (activeIndex >= 0) setBlock(Math.floor(activeIndex / BLOCK_SIZE));
  }, [activeIndex]);

  // Keep the active episode visible inside the sidebar.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeEpisode, block]);

  const visible = useMemo(() => {
    if (normalized) {
      return list.filter(
        (ep) =>
          String(ep.number).startsWith(normalized) ||
          (ep.title ?? "").toLowerCase().includes(normalized),
      );
    }
    return list.slice(block * BLOCK_SIZE, (block + 1) * BLOCK_SIZE);
  }, [list, normalized, block]);

  return (
    <section className="rounded-xl border border-white/5 bg-[#13131f] p-5 xl:sticky xl:top-20 xl:flex xl:max-h-[calc(100dvh-6rem)] xl:flex-col">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold text-white">Episodes</h2>
        {list.length > 0 && (
          <span className="text-xs tabular-nums text-gray-400">
            {list.length} total
          </span>
        )}
      </div>

      <Input
        type="search"
        inputMode="numeric"
        placeholder="Search by number or title"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-4 h-10 rounded-lg border-0 bg-black/40"
      />

      {!normalized && blockCount > 1 && (
        <div className="relative mb-4">
          <select
            aria-label="Episode range"
            value={block}
            onChange={(e) => setBlock(Number(e.target.value))}
            className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-white/10 bg-black/40 pl-3 pr-9 text-sm font-medium text-white transition hover:border-white/20 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500"
          >
            {Array.from({ length: blockCount }).map((_, i) => {
              const from = i * BLOCK_SIZE + 1;
              const to = Math.min((i + 1) * BLOCK_SIZE, list.length);
              return (
                <option key={i} value={i} className="bg-[#13131f]">
                  Episodes {from}–{to}
                </option>
              );
            })}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
      )}

      <div className="xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-1">
        {isEpisodesLoading ? (
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        ) : isEpisodesError ? (
          <p className="text-sm text-red-400">
            Couldn&apos;t load episodes. Refresh the page to try again.
          </p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-gray-400">
            {normalized ? "No episodes match your search." : "No episodes yet."}
          </p>
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {visible.map((ep) => {
              const isActive = ep.episodeId === activeEpisode;
              const saved = ep.episodeId ? progress?.[ep.episodeId] : undefined;
              const watched = !!saved?.completed;
              const pct =
                saved && !saved.completed && saved.durationSec
                  ? Math.min(100, (saved.positionSec / saved.durationSec) * 100)
                  : 0;
              return (
                <button
                  key={ep.episodeId ?? ep.number}
                  ref={isActive ? activeRef : undefined}
                  type="button"
                  title={ep.title ?? `Episode ${ep.number}`}
                  disabled={!ep.episodeId}
                  onClick={() =>
                    ep.episodeId && router.push(`/watch/${ep.episodeId}`)
                  }
                  className={cn(
                    "relative h-10 overflow-hidden rounded-lg border text-sm font-semibold tabular-nums transition disabled:opacity-40",
                    isActive
                      ? "border-pink-500 bg-pink-500 text-white"
                      : watched
                      ? "border-[#f97316]/40 bg-[#f97316]/10 text-[#fdba74] hover:border-pink-500/60"
                      : "border-white/10 bg-black/30 text-gray-200 hover:border-pink-500/60 hover:text-white",
                    ep.isFiller && !isActive && "text-amber-300",
                  )}
                >
                  {ep.number}
                  {pct > 0 && !isActive && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#f97316] to-[#f94f31]"
                      style={{ width: `${pct}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {progress && Object.keys(progress).length > 0 && (
        <p className="mt-4 border-t border-white/5 pt-3 text-xs text-gray-500">
          <span className="text-[#fdba74]">Orange</span> episodes are ones you&apos;ve finished.
        </p>
      )}

      {list.some((ep) => ep.isFiller) && (
        <p className="mt-4 border-t border-white/5 pt-3 text-xs text-gray-500">
          <span className="text-amber-300">Amber</span> numbers are filler
          episodes.
        </p>
      )}
    </section>
  );
}
