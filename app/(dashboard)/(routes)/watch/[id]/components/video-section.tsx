"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import VideoPlayer from "./video-player";
import WatchlistButton from "@/components/watchlist/WatchlistButton";

type Props = {
  episodeServer?: ScrapedEpisodeServers;
  aboutData?: ScrapedAnimeAboutInfo;
  isEpisodeServerLoading: boolean;
  isEpisodeServerError: boolean;
  prevEpisodeId?: string | null;
  nextEpisodeId?: string | null;
};

const navButton =
  "inline-flex h-9 items-center gap-1 rounded-md bg-[#1c1c2e] px-3 text-sm text-gray-200 transition hover:bg-pink-500 hover:text-white disabled:pointer-events-none disabled:opacity-40";

export default function VideoSection({
  episodeServer,
  aboutData,
  isEpisodeServerLoading,
  isEpisodeServerError,
  prevEpisodeId,
  nextEpisodeId,
}: Props) {
  const router = useRouter();
  const episodeNo = episodeServer?.episodeNo;
  const goNext = useCallback(
    () => nextEpisodeId && router.push(`/watch/${nextEpisodeId}`),
    [nextEpisodeId, router]
  );
  const goPrev = useCallback(
    () => prevEpisodeId && router.push(`/watch/${prevEpisodeId}`),
    [prevEpisodeId, router]
  );

  return (
    <section className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-pink-400">
            Now watching
          </p>
          <h2 className="truncate text-lg font-semibold text-white sm:text-xl">
            {aboutData?.anime.info.name ?? "Loading…"}
            {episodeNo ? (
              <span className="text-gray-400"> · Episode {episodeNo}</span>
            ) : null}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {aboutData?.anime.info.id && (
            <WatchlistButton
              size="compact"
              animeId={aboutData.anime.info.id}
              title={aboutData.anime.info.name ?? aboutData.anime.info.id}
              poster={aboutData.anime.info.poster}
              type={aboutData.anime.info.stats.type}
            />
          )}
          <button
            type="button"
            className={navButton}
            disabled={!prevEpisodeId}
            onClick={() => prevEpisodeId && router.push(`/watch/${prevEpisodeId}`)}
          >
            <ChevronLeft className="size-4" /> Prev
          </button>
          <button
            type="button"
            className={navButton}
            disabled={!nextEpisodeId}
            onClick={() => nextEpisodeId && router.push(`/watch/${nextEpisodeId}`)}
          >
            Next <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {isEpisodeServerLoading ? (
        <Skeleton className="aspect-video w-full rounded-xl" />
      ) : isEpisodeServerError ? (
        <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-[#13131f] text-sm text-red-400">
          Couldn&apos;t load servers for this episode. Try another episode.
        </div>
      ) : (
        <VideoPlayer
          episodeServer={episodeServer}
          aboutData={aboutData}
          onNext={nextEpisodeId ? goNext : null}
          onPrev={prevEpisodeId ? goPrev : null}
        />
      )}
    </section>
  );
}
