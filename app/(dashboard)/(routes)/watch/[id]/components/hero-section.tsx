"use client";

import { getEpisodes } from "@/actions/anime-episodes";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { useQuery } from "@tanstack/react-query";
import Episodes from "./episodes";
import VideoSection from "./video-section";
import { fetchEpisodeServers } from "@/actions/anime-episodes-server";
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

  const {
    data: episodeServer,
    isLoading: isEpisodeServerLoading,
    isError: isEpisodeServerError,
  } = useQuery({
    queryKey: ["episodeServerInfo", activeEpisode],
    queryFn: async () => await fetchEpisodeServers(`${activeEpisode}`),
    staleTime: Infinity,
  });

  return (
    <>
      <Episodes
        episodes={episodes?.data}
        activeEpisode={activeEpisode}
        isEpisodesLoading={isEpisodesLoading}
        isEpisodesError={isEpisodesError}
      />
      <VideoSection
        episodeServer={episodeServer?.data}
        aboutData={aboutData}
        isEpisodeServerLoading={isEpisodeServerLoading}
        isEpisodeServerError={isEpisodeServerError}
      />
      <AnimeInfo aboutData={aboutData} />
    </>
  );
}
