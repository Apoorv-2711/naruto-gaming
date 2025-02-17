"use client";

import { getEpisodes } from "@/actions/anime-episodes";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { useQuery } from "@tanstack/react-query";
import Episodes from "./episodes";

type Props = {
  id: string;
  searchParams: {
    ep: string;
  };
  aboutData: ScrapedAnimeAboutInfo;
};

export default function HeroSection({ id, searchParams }: Props) {
  const {
    data: episodes,
    isLoading: isEpisodesLoading,
    isError: isEpisodesError,
  } = useQuery({
    queryKey: ["animeWatchInfo", id],
    queryFn: async () => await getEpisodes(id),
    staleTime: Infinity,
  });

  const activeEpisode = searchParams.ep
    ? `${id}?ep=${searchParams.ep}`
    : episodes?.data?.episodes[0].episodeId;
  return (
    <div>
      <Episodes
        episodes={episodes?.data}
        activeEpisode={activeEpisode}
        isEpisodesLoading={isEpisodesLoading}
        isEpisodesError={isEpisodesError}
      />
    </div>
  );
}
