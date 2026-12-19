"use client";
import React from "react";
import Link from "next/link";
import HoverPreview from "./HoverPreview";
export type HoverAnime = {
  id: string | null;
  name: string | null;
  poster: string | null;
  type?: string | null;
  episodes?: { sub: number | null; dub: number | null };
};

/** Poster + title card that opens the quick-info hover card, anchored at the card's center. */
export default function AnimeHoverLink({
  anime,
  className,
  children,
}: {
  anime: HoverAnime;
  /** Custom trigger content (e.g. a list-row poster). Falls back to the card layout. */
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <HoverPreview id={anime.id}>
      <Link
        href={`/anime/${anime.id}`}
        className={className ?? "group space-y-2"}
      >
        {children ?? (
          <>
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#1e1e30]">
              {anime.poster && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={anime.poster}
                  alt={anime.name ?? ""}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              {anime.episodes?.sub ? (
                <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold">
                  SUB {anime.episodes.sub}
                </span>
              ) : null}
            </div>
            <p className="line-clamp-2 text-sm font-medium text-white group-hover:text-[#f97316]">
              {anime.name}
            </p>
            {anime.type && (
              <p className="text-xs text-zinc-400">{anime.type}</p>
            )}
          </>
        )}
      </Link>
    </HoverPreview>
  );
}
