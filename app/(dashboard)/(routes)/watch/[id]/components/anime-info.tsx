"use client";
import { useState } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Props = {
  aboutData?: ScrapedAnimeAboutInfo;
};

const DESCRIPTION_LIMIT = 220;

export default function AnimeInfo({ aboutData }: Props) {
  const [expanded, setExpanded] = useState(false);
  const info = aboutData?.anime.info;
  const more = aboutData?.anime.moreInfo;
  const genres = Array.isArray(more?.genres) ? (more?.genres as string[]) : [];
  const description = info?.description ?? "";
  const isLong = description.length > DESCRIPTION_LIMIT;

  return (
    <Card className="bg-[#13131f] p-4 sm:p-5">
      <div className="flex gap-4">
        <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg sm:w-32">
          {info?.poster && (
            <Image
              src={info.poster}
              alt={info.name ?? ""}
              fill
              sizes="128px"
              className="object-cover"
            />
          )}
        </div>

        <div className="min-w-0 space-y-2">
          <h1 className="text-xl font-bold leading-tight sm:text-2xl">
            {info?.name}
          </h1>

          <div className="flex flex-wrap gap-1.5">
            {info?.stats.rating && (
              <Badge variant="outline" className="bg-transparent">
                {info.stats.rating}
              </Badge>
            )}
            {info?.stats.quality && (
              <Badge variant="secondary" className="bg-pink-500">
                {info.stats.quality}
              </Badge>
            )}
            {info?.stats.episodes.sub ? (
              <Badge variant="outline" className="bg-green-600 text-white">
                SUB {info.stats.episodes.sub}
              </Badge>
            ) : null}
            {info?.stats.episodes.dub ? (
              <Badge variant="outline" className="bg-transparent">
                DUB {info.stats.episodes.dub}
              </Badge>
            ) : null}
            {info?.stats.type && (
              <Badge variant="outline" className="bg-transparent">
                {info.stats.type}
              </Badge>
            )}
            {info?.stats.duration && (
              <Badge variant="outline" className="bg-transparent">
                {info.stats.duration}
              </Badge>
            )}
          </div>

          {genres.length > 0 && (
            <p className="text-xs text-gray-400">{genres.join(" · ")}</p>
          )}
        </div>
      </div>

      {description && (
        <p className="mt-4 text-sm text-gray-400">
          {expanded || !isLong
            ? description
            : `${description.slice(0, DESCRIPTION_LIMIT).trimEnd()}…`}
          {isLong && (
            <Button
              variant="link"
              className="h-auto p-0 px-1 text-pink-500"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Show less" : "Show more"}
            </Button>
          )}
        </p>
      )}
    </Card>
  );
}
