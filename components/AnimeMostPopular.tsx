import Link from "next/link";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Props = {
  items?: ScrapedAnimeAboutInfo["mostPopularAnimes"];
};

export default function AnimeMostPopular({ items }: Props) {
  if (!items?.length) return null;

  return (
    <aside className="rounded-xl bg-[#1e1e30] p-4">
      <h2 className="mb-4 text-lg font-bold text-[#f97316]">Most Popular</h2>
      <ol className="space-y-3">
        {items.slice(0, 10).map((anime, idx) => (
          <li key={anime.id}>
            <Link href={`/anime/${anime.id}`} className="group flex gap-3">
              <span className="w-6 shrink-0 pt-1 text-center text-lg font-bold text-zinc-500">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-white/10">
                {anime.poster && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={anime.poster} alt={anime.name ?? ""} loading="lazy" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium text-white group-hover:text-[#f97316]">
                  {anime.name}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {anime.episodes?.sub ? `SUB ${anime.episodes.sub}` : ""}
                  {anime.type ? ` • ${anime.type}` : ""}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
