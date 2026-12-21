import { QueryClient } from "@tanstack/react-query";
import { getAnimeAboutInfo } from "@/server/narutogaming/scrappers/animeAboutInfo";
import Breadcrumb from "@/components/Breadcrumb";
import HeroSection from "./components/hero-section";
import { getAnimeInfoData } from "@/actions/anime-about-info";

type Props = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    ep: string;
  }>;
};

export default async function page({ params, searchParams }: Props) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;

  const queryClient = new QueryClient();

  const animeAboutData = await queryClient.fetchQuery({
    queryKey: ["animeAboutInfo", id],
    queryFn: () => getAnimeInfoData(id),
    staleTime: Infinity,
  });

  return (
    <div className="text-white pt-[56px] sm:pt-[70px] min-h-[calc(100dvh-56px)]">
      {/* Breadcrumb */}
      <Breadcrumb aboutData={animeAboutData.data?.anime} isWatching />

      <div className="bg-[#13131f] py-4">
        <HeroSection
          id={id}
          searchParams={resolvedSearchParams}
          aboutData={animeAboutData.data}
        />
      </div>
    </div>
  );
}
