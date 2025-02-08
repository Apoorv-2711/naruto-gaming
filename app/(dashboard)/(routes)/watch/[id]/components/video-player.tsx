"use client";

import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";

import Player from "./Player";
import NewVideoPlayer from "./new-video-player";

type Props = {
  episodeServer: ScrapedEpisodeServers;
  videoSrc?: {
    sources: { url: string; type: string }[];
    tracks: { file: string; label: string; kind: string; default?: boolean }[];
    intro: { start: number; end: number };
    outro: { start: number; end: number };
  };
};

export default function VideoPlayer({ episodeServer, videoSrc }: Props) {
  return (
    <main className=" sm:col-span-2">
      <div className="w-full max-w-5xl">
        <NewVideoPlayer episodeServer={episodeServer} videoSrc={videoSrc} />
      </div>
    </main>
  );
}
