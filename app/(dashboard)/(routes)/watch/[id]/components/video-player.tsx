"use client";
import "@vidstack/react/player/styles/base.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  Poster,
  Track,
  type MediaPlayerInstance,
  type MediaProviderAdapter,
} from "@vidstack/react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { VideoLayout } from "./video-layout";
import { getAnimeStreamingLink } from "@/actions/anime-streaming-link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type {
  EpisodeServer,
  ScrapedEpisodeServers,
} from "@/types/scrapper/episodeServers";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Category = "sub" | "dub";
const AUDIO_PREF_KEY = "naruto-gaming:audio";

type Props = {
  episodeServer?: ScrapedEpisodeServers;
  aboutData?: ScrapedAnimeAboutInfo;
};

export default function VideoPlayer({ episodeServer, aboutData }: Props) {
  const [preferred, setPreferred] = useState<Category>("sub");
  const [serverName, setServerName] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);
  const player = useRef<MediaPlayerInstance>(null);

  // Restore the viewer's audio preference after mount (storage is unavailable on the server).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUDIO_PREF_KEY);
      if (saved === "sub" || saved === "dub") setPreferred(saved);
    } catch {
      /* storage blocked: keep the default */
    }
  }, []);

  const sub = useMemo(() => episodeServer?.sub ?? [], [episodeServer]);
  const dub = useMemo(() => episodeServer?.dub ?? [], [episodeServer]);

  // Fall back to the other track when the preferred one has no servers for this episode.
  const category: Category =
    (preferred === "sub" ? sub : dub).length > 0
      ? preferred
      : preferred === "sub"
        ? "dub"
        : "sub";
  const servers = category === "sub" ? sub : dub;

  // Derived, not stored: the chosen server is kept across episodes when it exists, otherwise the first one.
  const selected: EpisodeServer | undefined =
    servers.find((s) => s.serverName === serverName) ?? servers[0];
  const embedUrl = selected?.embedUrl ?? null;

  // The old HLS endpoint is only queried when the site gives no embed for this server.
  const { data, isLoading } = useQuery({
    queryKey: [
      "animeStreamingLink",
      episodeServer?.episodeId,
      selected?.serverName,
      category,
    ],
    queryFn: () =>
      getAnimeStreamingLink(
        episodeServer!.episodeId,
        selected!.serverName,
        category,
      ),
    staleTime: Infinity,
    enabled: !!episodeServer && !!selected && !embedUrl,
  });

  const rawSource = data?.data?.sources?.[0]?.url;
  const videoUrl = rawSource
    ? selected?.serverName === "hd-2"
      ? `https://naruto-gaming.apoorvjain162.workers.dev/api-stream?url=${rawSource}`
      : rawSource
    : "";

  // Re-subscribe whenever the HLS player mounts or unmounts.
  useEffect(() => {
    const instance = player.current;
    if (!instance) return;
    return instance.subscribe(({ paused, playing }) => {
      setIsBuffering(!paused && !playing);
    });
  }, [videoUrl]);

  function onProviderChange(provider: MediaProviderAdapter | null) {
    if (isHLSProvider(provider)) {
      provider.config = {};
    }
  }

  function chooseCategory(next: Category) {
    setPreferred(next);
    setServerName(null);
    try {
      window.localStorage.setItem(AUDIO_PREF_KEY, next);
    } catch {
      /* storage blocked: the choice still applies for this visit */
    }
  }

  const thumbnails =
    data?.data?.tracks?.find((track) => track.kind === "thumbnails")?.file ||
    "";

  let stage: React.ReactNode;
  if (embedUrl) {
    stage = (
      <iframe
        key={embedUrl}
        src={embedUrl}
        title={`Episode ${episodeServer?.episodeNo ?? ""}`}
        className="absolute inset-0 h-full w-full"
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="no-referrer"
      />
    );
  } else if (videoUrl) {
    stage = (
      <MediaPlayer
        title={episodeServer?.episodeId}
        src={videoUrl}
        className="absolute inset-0 h-full w-full text-white"
        playsInline
        onProviderChange={onProviderChange}
        ref={player}
        autoPlay
        load="visible"
      >
        <MediaProvider>
          <Poster
            className="absolute inset-0 block h-full w-full rounded-md object-contain opacity-0 transition-opacity data-[visible]:opacity-100"
            src={aboutData?.anime.info.poster}
          />
          {data?.data?.tracks
            ?.filter((track) => track.kind === "captions")
            .map((track) => (
              <Track
                src={track.file}
                label={track.label}
                kind={track.kind as "captions"}
                key={track.file}
              />
            ))}
        </MediaProvider>
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/50 transition-all duration-300",
            !isBuffering && "hidden",
          )}
        >
          <Loader2 className="size-10 animate-spin text-white" />
        </div>
        <VideoLayout thumbnails={thumbnails} />
      </MediaPlayer>
    );
  } else if (isLoading) {
    stage = <Skeleton className="absolute inset-0 h-full w-full" />;
  } else {
    stage = (
      <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-gray-400">
        No stream from this server yet. Pick another one below.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
        {stage}
      </div>

      {episodeServer && (
        <div className="space-y-4 rounded-xl border border-white/5 bg-[#13131f] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Audio
            </span>
            <div
              role="group"
              aria-label="Audio track"
              className="inline-flex rounded-lg bg-black/40 p-1"
            >
              {(["sub", "dub"] as Category[]).map((c) => {
                const count = (c === "sub" ? sub : dub).length;
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={count === 0}
                    aria-pressed={category === c}
                    onClick={() => chooseCategory(c)}
                    className={cn(
                      "h-8 min-w-[72px] rounded-md px-4 text-xs font-semibold uppercase transition disabled:cursor-not-allowed disabled:opacity-40",
                      category === c
                        ? "bg-pink-500 text-white shadow"
                        : "text-gray-400 hover:text-white",
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 border-t border-white/5 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Server
              </span>
              <p className="text-xs text-gray-500">
                Not loading? Try another server.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {servers.map((s) => {
                const active = selected?.serverId === s.serverId;
                return (
                  <button
                    key={`${category}-${s.serverId}`}
                    type="button"
                    onClick={() => setServerName(s.serverName)}
                    className={cn(
                      "h-9 min-w-[112px] rounded-lg border px-4 text-xs font-semibold uppercase tracking-wide transition",
                      active
                        ? "border-pink-500 bg-pink-500/15 text-pink-200"
                        : "border-white/10 bg-black/20 text-gray-300 hover:border-white/25 hover:text-white",
                    )}
                  >
                    {s.serverName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
