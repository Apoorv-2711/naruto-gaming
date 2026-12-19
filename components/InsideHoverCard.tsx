"use client";
import { Card } from "@/components/ui/card";
import { Loader2, PlayCircle, Star, Subtitles, Mic } from "lucide-react";
import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

type InsideHoverCardProps = {
  id: string | null;
};

type QtipAnime = {
  id: string | null;
  name: string | null;
  malscore: string | null;
  quality: string | null;
  episodes: { sub: number | null; dub: number | null };
  type: string | null;
  description: string | null;
  synonyms: string | null;
  aired: string | null;
  status: string | null;
  genres: string[];
};

const InsideHoverCard: FC<InsideHoverCardProps> = ({ id }) => {
  const getData = async () => {
    const res = await fetch(`/api/anime/info?id=${id}`, { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to load");
    return (await res.json()) as { anime: QtipAnime };
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["qtip", id],
    queryFn: getData,
    enabled: !!id,
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <Card className="bg-transparent dark border-none w-full">
        <div className="flex flex-row justify-center items-center h-full p-4">
          <Loader2 className="animate-spin text-[#f97316]" size={40} />
        </div>
      </Card>
    );
  }

  if (isError || !data?.anime) {
    return (
      <Card className="bg-transparent dark border-none w-full">
        <p className="p-4 text-sm text-zinc-400">No details available</p>
      </Card>
    );
  }

  const a = data.anime;
  const description = (a.description ?? "").replace(/<[^>]+>/g, "").trim();
  const lines: [string, string | null][] = [
    ["Other names", a.synonyms],
    ["Score", a.malscore],
    ["Aired", a.aired],
    ["Status", a.status],
  ];

  return (
    <Card className="bg-transparent dark border-none w-full p-4 space-y-3">
      <h3 className="text-base font-bold leading-snug text-white">{a.name}</h3>

      {/* Stat row, mirrors the source site: score · quality · sub · eps · type */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {a.malscore && (
          <span className="flex items-center gap-1 text-zinc-200">
            <Star size={13} className="text-yellow-400" /> {a.malscore}
          </span>
        )}
        {a.quality && (
          <span className="rounded bg-white/15 px-1.5 py-0.5 font-semibold">{a.quality}</span>
        )}
        {a.episodes?.sub ? (
          <span className="flex items-center gap-1 rounded bg-green-600/80 px-1.5 py-0.5 font-semibold">
            <Subtitles size={12} /> {a.episodes.sub}
          </span>
        ) : null}
        {a.episodes?.dub ? (
          <span className="flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 font-semibold">
            <Mic size={12} /> {a.episodes.dub}
          </span>
        ) : null}
        {a.type && (
          <span className="ml-auto rounded bg-[#f97316]/90 px-2 py-0.5 font-semibold text-white">
            {a.type}
          </span>
        )}
      </div>

      {description && (
        <p className="line-clamp-3 text-xs leading-relaxed text-zinc-300">{description}</p>
      )}

      <dl className="space-y-1 text-xs">
        {lines
          .filter(([, value]) => !!value)
          .map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="shrink-0 text-zinc-400">{label}:</dt>
              <dd className="min-w-0 text-zinc-100">{value}</dd>
            </div>
          ))}
        {a.genres?.length > 0 && (
          <div className="flex gap-2">
            <dt className="shrink-0 text-zinc-400">Genres:</dt>
            <dd className="min-w-0 text-zinc-100">{a.genres.join(", ")}</dd>
          </div>
        )}
      </dl>

      <Link
        href={`/watch/${a.id ?? id}`}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#f97316] text-sm font-semibold text-black transition-colors hover:bg-[#f97431]"
      >
        <PlayCircle size={15} /> Watch now
      </Link>
    </Card>
  );
};

export default InsideHoverCard;
