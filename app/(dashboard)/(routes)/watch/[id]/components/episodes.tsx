"use client";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScrapedAnimeEpisodes } from "@/types/scrapper/animeEpisodes";
import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";
import { useRouter } from "next/navigation";
import React from "react";

type Props = {
  episodes: ScrapedAnimeEpisodes;
  episodeServer: ScrapedEpisodeServers;
};

export default function Episodes({ episodes, episodeServer }: Props) {
  const router = useRouter();
  return (
    <div className="flex h-96 bg-black justify-center w-full mx-auto">
      <ScrollArea className=" bg-gray-900 p-4  w-full">
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-white">List of episodes:</h2>
            <select className="bg-gray-800 text-white text-sm rounded-md px-2 py-1">
              <option>EPS: 001-100</option>
            </select>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Number of Ep"
              className="w-full mt-2 bg-gray-800 text-white rounded-md px-3 py-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1">
          {episodes.episodes.map((ep) => (
            <Button
              key={ep.episodeId}
              variant={
                ep.episodeId === episodeServer.episodeId ? "secondary" : "ghost"
              }
              className={`h-10 ${
                ep.episodeId === episodeServer.episodeId
                  ? "bg-pink-500"
                  : "bg-gray-800"
              } text-white hover:bg-gray-700`}
              onClick={() => router.push(`/watch/${ep.episodeId}`)}
            >
              {ep.number}
            </Button>
          ))}
        </div>
      </ScrollArea>
      {/* {episodes.episodes.map((episode) => (
        <Link href={`/watch/${episode.episodeId}`} key={episode.episodeId}>
          <Button variant="secondary">{episode.number}</Button>
        </Link>
      ))} */}
    </div>
  );
}
