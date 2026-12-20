import { Badge } from "@/components/ui/badge";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { Clock5Icon, Mic, PlayCircleIcon, Subtitles, Tv2 } from "lucide-react";
import Link from "next/link";
import ExpandableText from "./ExpandableText";
import WatchlistButton from "./watchlist/WatchlistButton";

type Props = {
  animeData?: ScrapedAnimeAboutInfo;
};

const DETAIL_LABELS: Record<string, string> = {
  japanese: "Japanese",
  synonyms: "Synonyms",
  aired: "Aired",
  premiered: "Premiered",
  duration: "Duration",
  status: "Status",
  malscore: "MAL Score",
  studios: "Studios",
  producers: "Producers",
};

export default function Info({ animeData }: Props) {
  const anime = animeData?.anime;
  if (!anime) return null;

  const { info, moreInfo } = anime;
  const genres = Array.isArray(moreInfo.genres) ? moreInfo.genres : [];
  const details = Object.entries(DETAIL_LABELS).filter(
    ([key]) => typeof moreInfo[key] === "string" && moreInfo[key]
  );

  return (
    <section className="relative overflow-hidden border-b border-white/5 bg-[#13131f]">
      {/* Blurred poster backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-2xl"
        style={{ backgroundImage: info.poster ? `url(${info.poster})` : undefined }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#13131f]/60 to-[#13131f]" />

      <div className="page-container relative grid gap-8 py-8 sm:py-10 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_320px]">
        {/* Poster */}
        <div className="mx-auto w-44 md:mx-0 md:w-full">
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10">
            {info.poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={info.poster} alt={info.name ?? "Anime cover"} className="h-full w-full object-cover" />
            )}
          </div>
        </div>

        {/* Main */}
        <div className="min-w-0 space-y-5">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#f97316]">
              <Tv2 size={14} /> {info.stats.type}
            </p>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{info.name}</h1>
            {moreInfo.japanese && (
              <p className="text-sm text-zinc-400">{moreInfo.japanese as string}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="secondary">{info.stats.rating}</Badge>
            <Badge variant="secondary">{info.stats.quality}</Badge>
            {info.stats.episodes.sub ? (
              <Badge variant="secondary" className="gap-1">
                <Subtitles size={13} /> {info.stats.episodes.sub}
              </Badge>
            ) : null}
            {info.stats.episodes.dub ? (
              <Badge variant="secondary" className="gap-1">
                <Mic size={13} /> {info.stats.episodes.dub}
              </Badge>
            ) : null}
            <span className="flex items-center gap-1 text-zinc-400">
              <Clock5Icon size={14} /> {info.stats.duration}
            </span>
            {moreInfo.malscore ? (
              <span className="text-zinc-400">MAL {moreInfo.malscore as string}</span>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/watch/${info.id}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f97316] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#f94f31]"
            >
              <PlayCircleIcon size={16} /> Watch Now
            </Link>
            {info.id && (
              <WatchlistButton
                animeId={info.id}
                title={info.name ?? info.id}
                poster={info.poster}
                type={info.stats.type}
              />
            )}
          </div>

          <ExpandableText text={info.description ?? ""} />

          {genres.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <span key={g} className="rounded-full bg-white/10 px-3 py-1 text-xs text-zinc-200">
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <aside className="rounded-xl bg-[#1e1e30] p-5 text-sm md:col-span-2 lg:col-span-1">
          <h2 className="mb-3 text-base font-semibold text-white">Details</h2>
          <dl className="space-y-3">
            {details.map(([key, label]) => (
              <div key={key} className="grid grid-cols-[110px_minmax(0,1fr)] gap-2">
                <dt className="text-zinc-400">{label}</dt>
                <dd className="text-zinc-100">{moreInfo[key] as string}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </section>
  );
}
