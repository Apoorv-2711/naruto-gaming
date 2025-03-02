import { QueryClient } from "@tanstack/react-query";
import { getAnimeAboutInfo } from "@/server/narutogaming/scrappers/animeAboutInfo";
import Breadcrumb from "@/components/Breadcrumb";
import HeroSection from "./components/hero-section";
import { getAnimeInfoData } from "@/actions/anime-about-info";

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
    queryFn: () => getAnimeInfoData(id),
    staleTime: Infinity,
  });

  return (
    <div className="sm:px-6 text-white sm:pt-[70px] pt-[56px] min-h-[calc(100dvh-56px)]">
      {/* Breadcrumb */}
      <Breadcrumb aboutData={animeAboutData.data?.anime} isWatching />

      <div className="flex flex-col xl:flex-row gap-4 sm:p-4 py-4 bg-[#13131f]">
        <HeroSection
          id={id}
          searchParams={searchParams}
          aboutData={animeAboutData.data}
        />
      </div>
    </div>
  );
}
