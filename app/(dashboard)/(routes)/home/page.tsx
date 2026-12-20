import { getHomeData } from "@/actions/home-data";
import CarouselItems from "@/components/CarouselItems";
import CommentSection from "@/components/CommentSection";
import ContinueWatching from "@/components/ContinueWatching";
import RecentSection from "@/components/RecentSection";
import ShareSection from "@/components/ShareSection";
import TopAiringSection from "@/components/TopAiringSection";
import Trending from "@/components/Trending";
import { getHomePage } from "@/server/narutogaming/scrappers/homepage";
import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Naruto Gaming | Home",
  description: "Watch all your favourite anime for free on Naruto Gaming",
  icons: [
    {
      href: "/logo.png",
      sizes: "512x512",
      type: "image/png",
      url: "/logo.png",
    },
  ],
};

const home = async () => {
  const queryClient = new QueryClient();
  const data = await queryClient.fetchQuery({
    queryKey: ["homePage"],
    queryFn: () => getHomeData(),
    staleTime: 0,
  });
  const carouselData = data.data && data.data.spotlightAnimes;
  const trendingData = data.data && data.data.trendingAnimes;
  const topAiringAnimes = data.data && data.data.topAiringAnimes;

  return (
    <div className="h-full">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <CarouselItems carouselData={carouselData} />
        <ContinueWatching />
        <Trending trendingData={trendingData} />
        <CommentSection />
        <TopAiringSection topAiringAnimes={topAiringAnimes} />
        <RecentSection />
        <ShareSection />
      </HydrationBoundary>
    </div>
  );
};

export default home;
