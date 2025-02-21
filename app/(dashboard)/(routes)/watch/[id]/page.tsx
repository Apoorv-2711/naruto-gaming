import { getAnimeEpisodes } from "@/server/narutogaming/scrappers/animeEpisodes";
import { QueryClient } from "@tanstack/react-query";
import VideoPlayer from "./components/video-section";
import { getEpisodeServers } from "@/server/narutogaming/scrappers/episodeServers";
import Episodes from "./components/episodes";
import { getAnimeAboutInfo } from "@/server/narutogaming/scrappers/animeAboutInfo";
import Breadcrumb from "@/components/Breadcrumb";
import HeroSection from "./components/hero-section";

type Props = {
  params: {
    id: string;
  };
  searchParams: {
    ep: string;
  };
};

export default async function page({ params, searchParams }: Props) {
  const { id } = params;

  const queryClient = new QueryClient();

  const animeAboutData = await queryClient.fetchQuery({
    queryKey: ["animeAboutInfo", id],
    queryFn: () => getAnimeAboutInfo(id),
    staleTime: Infinity,
  });

  return (
    <div className="sm:px-6 text-white pt-[56px] min-h-[calc(100dvh-56px)]">
      {/* Breadcrumb */}
      <Breadcrumb aboutData={animeAboutData.anime} />

      <div className="flex flex-col xl:flex-row gap-4 sm:p-4 py-4 bg-[#13131f]">
        <HeroSection
          id={id}
          searchParams={searchParams}
          aboutData={animeAboutData}
        />
      </div>
    </div>
  );
}
