import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";

import NewVideoPlayer from "./new-video-player";

type Props = {
  episodeServer: ScrapedEpisodeServers;
};

export default function VideoPlayer({ episodeServer }: Props) {
  return (
    <main className=" sm:col-span-2">
      <div className="w-full max-w-5xl">
        <NewVideoPlayer episodeServer={episodeServer} />
      </div>
    </main>
  );
}
