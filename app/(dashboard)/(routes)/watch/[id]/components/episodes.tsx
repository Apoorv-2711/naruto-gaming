"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ScrapedAnimeEpisodes } from "@/types/scrapper/animeEpisodes";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  episodes?: ScrapedAnimeEpisodes;
  isEpisodesLoading?: boolean;
  isEpisodesError?: boolean;
  activeEpisode?: string | null;
};

export default function Episodes({
  episodes,
  activeEpisode,
  isEpisodesLoading,
  isEpisodesError,
}: Props) {
  const router = useRouter();

  const handelEpisodeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  };

  return (
    <aside className="w-full xl:w-[320px] order-2 xl:order-1 px-4 sm:px-0">
      <div className="mb-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">List of episodes:</h3>
        </div>
        <Input
          type="text"
          placeholder="Search episode..."
          className="bg-[#13131f] border-0"
          onChange={handelEpisodeSearch}
        />
      </div>
      {isEpisodesLoading ? (
        <ScrollArea className="h-[calc(100dvh-300px)]">
          <div className="grid grid-cols-5 gap-1.5 ">
            {Array.from({ length: 100 }).map((_, i) => (
              <Skeleton className="w-full h-10" key={i} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="w-[1px]" />
        </ScrollArea>
      ) : (
        <ScrollArea className="h-full">
          <div className="grid grid-cols-5 gap-1.5 max-h-[calc(100dvh-300px)]">
            {episodes &&
              episodes.episodes.map((ep) => (
                <Button
                  key={ep.episodeId}
                  variant="outline"
                  className={cn("w-full h-9 p-0", {
                    "bg-pink-500 text-white hover:bg-pink-600":
                      ep.episodeId === activeEpisode,
                  })}
                  onClick={() => router.push(`/watch/${ep.episodeId}`)}
                >
                  {ep.number}
                </Button>
              ))}
          </div>
        </ScrollArea>
      )}
    </aside>
  );
}
