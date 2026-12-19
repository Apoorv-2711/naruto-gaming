"use client";

import { getEpisodes } from "@/actions/anime-episodes";
import { fetchEpisodeServers } from "@/actions/anime-episodes-server";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { useQuery } from "@tanstack/react-query";
import Episodes from "./episodes";
import VideoSection from "./video-section";
import AnimeInfo from "./anime-info";

type Props = {
  id: string;
  searchParams: {
    ep: string;
  };
  aboutData?: ScrapedAnimeAboutInfo;
};

export default function HeroSection({ id, searchParams, aboutData }: Props) {
  const {
    data: episodesRes,
    isLoading: isEpisodesLoading,
    isError: isEpisodesError,
  } = useQuery({
    queryKey: ["animeWatchInfo", id],
    queryFn: () => getEpisodes(id),
    staleTime: Infinity,
  });

  const episodes = episodesRes?.data?.episodes ?? [];
  const activeEpisode = searchParams.ep
    ? `${id}?ep=${searchParams.ep}`
    : episodes[0]?.episodeId ?? null;

  const activeIndex = episodes.findIndex(
    (ep) => ep.episodeId === activeEpisode
  );
  const prevEpisodeId = activeIndex > 0 ? episodes[activeIndex - 1].episodeId : null;
  const nextEpisodeId =
    activeIndex >= 0 && activeIndex < episodes.length - 1
      ? episodes[activeIndex + 1].episodeId
      : null;

  const {
    data: serversRes,
    isLoading: isServersLoading,
    isError: isServersError,
  } = useQuery({
    queryKey: ["episodeServerInfo", activeEpisode],
    queryFn: () => fetchEpisodeServers(activeEpisode!),
    enabled: !!activeEpisode,
    staleTime: Infinity,
  });

  return (
    <div className="page-container grid gap-6 pb-10 pt-4 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="order-1 min-w-0 space-y-6">
        <VideoSection
          episodeServer={serversRes?.data}
          aboutData={aboutData}
          isEpisodeServerLoading={isServersLoading}
          isEpisodeServerError={isServersError || !!serversRes?.error}
          prevEpisodeId={prevEpisodeId}
          nextEpisodeId={nextEpisodeId}
        />
        <AnimeInfo aboutData={aboutData} />
      </div>
      <div className="order-2">
        <Episodes
          episodes={episodesRes?.data}
          activeEpisode={activeEpisode}
          isEpisodesLoading={isEpisodesLoading}
          isEpisodesError={isEpisodesError || !!episodesRes?.error}
        />
      </div>
    </div>
  );
}
