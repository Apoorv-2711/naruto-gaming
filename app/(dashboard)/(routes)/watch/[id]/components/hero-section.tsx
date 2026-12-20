"use client";

import { getEpisodes } from "@/actions/anime-episodes";
import { fetchEpisodeServers } from "@/actions/anime-episodes-server";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { useQuery } from "@tanstack/react-query";
import Episodes from "./episodes";
import VideoSection from "./video-section";
import AnimeInfo from "./anime-info";
import CommentsSection from "@/components/comments/CommentsSection";
import { useAnimeProgress } from "@/lib/user-queries";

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

  // Logged-in viewers: which episodes they've watched (guests: query is disabled).
  const { data: progressList } = useAnimeProgress(id);
  const progress = Object.fromEntries((progressList ?? []).map((p) => [p.episodeId, p]));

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
        {activeEpisode && (
          <CommentsSection
            animeId={id}
            episodeId={activeEpisode}
            title="Episode discussion"
            className="rounded-xl border border-white/5 bg-[#13131f] p-4 sm:p-5"
          />
        )}
      </div>
      <div className="order-2">
        <Episodes
          episodes={episodesRes?.data}
          activeEpisode={activeEpisode}
          progress={progress}
          isEpisodesLoading={isEpisodesLoading}
          isEpisodesError={isEpisodesError || !!episodesRes?.error}
        />
      </div>
    </div>
  );
}
