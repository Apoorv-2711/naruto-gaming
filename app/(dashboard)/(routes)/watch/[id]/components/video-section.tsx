import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";

import VideoPlayer from "./video-player";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Props = {
  episodeServer?: ScrapedEpisodeServers;
  aboutData?: ScrapedAnimeAboutInfo;
  isEpisodeServerLoading: boolean;
  isEpisodeServerError: boolean;
};

export default function VideoSection({
  episodeServer,
  aboutData,
  isEpisodeServerLoading,
  isEpisodeServerError,
}: Props) {
  return (
    <main className="flex-1 order-1 xl:order-2 min-w-0">
      <VideoPlayer episodeServer={episodeServer} aboutData={aboutData} />
    </main>
  );
}
