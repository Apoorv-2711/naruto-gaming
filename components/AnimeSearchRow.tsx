import Link from "next/link";
import AnimeHoverLink from "./AnimeHoverLink";
import { ScrapedAnimeSearchResult } from "@/types/scrapper/animeSearch";

export type SearchAnime = ScrapedAnimeSearchResult["animes"][number] & {
  description?: string | null;
};

/** One search result as a list row: poster with tick badges, title, meta and description. */
export default function AnimeSearchRow({ anime }: { anime: SearchAnime }) {
  return (
    <li className="flex gap-4 py-5 sm:gap-6">
      <AnimeHoverLink
        anime={anime}
        className="group relative block w-28 shrink-0 sm:w-40"
      >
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
        </div>
        <div className="absolute bottom-2 left-2 flex gap-1 text-[11px] font-semibold">
          {anime.episodes?.sub ? (
            <span className="rounded bg-green-600/90 px-1.5 py-0.5">
              SUB {anime.episodes.sub}
            </span>
          ) : null}
          {anime.episodes?.dub ? (
            <span className="rounded bg-blue-600/90 px-1.5 py-0.5">
              DUB {anime.episodes.dub}
            </span>
          ) : null}
        </div>
      </AnimeHoverLink>

      <div className="min-w-0 space-y-2">
        <Link
          href={`/anime/${anime.id}`}
          className="text-lg font-semibold leading-snug text-white hover:text-[#f97316] sm:text-xl"
        >
          {anime.name}
        </Link>
        {anime.jname && anime.jname !== anime.name && (
          <p className="text-xs text-zinc-500">{anime.jname}</p>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          {anime.type && (
            <span className="font-semibold text-zinc-300">{anime.type}</span>
          )}
          {anime.type && anime.duration && (
            <span className="text-zinc-600">•</span>
          )}
          {anime.duration && <span>{anime.duration}</span>}
          {anime.rating && (
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-zinc-200">
              {anime.rating}
            </span>
          )}
        </div>
        {anime.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">
            {anime.description}
          </p>
        )}
      </div>
    </li>
  );
}
