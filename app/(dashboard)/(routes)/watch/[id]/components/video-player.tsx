"use client";
import "@vidstack/react/player/styles/base.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  Poster,
  Track,
  useMediaRemote,
  useMediaState,
  type MediaPlayerInstance,
  type MediaProviderAdapter,
} from "@vidstack/react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { VideoLayout } from "./video-layout";
import { getAnimeStreamingLink } from "@/actions/anime-streaming-link";
import { getZokoStream } from "@/actions/zoko-stream";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type {
  EpisodeServer,
  ScrapedEpisodeServers,
} from "@/types/scrapper/episodeServers";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { PlayerExtrasProvider, toRange, usePlayerPrefs } from "./player-context";
import { useAuth } from "@/providers/AuthProvider";
import { useAnimeProgress } from "@/lib/user-queries";
import { apiData } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";

type Category = "sub" | "dub";
const AUDIO_PREF_KEY = "naruto-gaming:audio";
// HLS proxy in naruto-gaming-api (src/routes/proxy.ts).
// Our own HLS entry for ZokoAnime. The site also lists an iframe server named
// "zokoanime", so ours is told apart by id, never by name.
const ZOKO_HLS_ID = 900;
const ZOKO_HLS_NAME = "zoko-hls";
// Where playlists, segments and subtitles are fetched through. In production this is the
// laptop proxy (NEXT_PUBLIC_STREAM_PROXY_URL), because the video CDN blocks Vercel's
// servers. Unset (local development), the API's own /proxy route is used.
const STREAM_PROXY = `${(
  process.env.NEXT_PUBLIC_STREAM_PROXY_URL || process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/$/, "")}/proxy`;

async function isStreamProxyUp(): Promise<boolean> {
  try {
    const res = await fetch(`${STREAM_PROXY}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function zokoIdsFromEmbeds(servers?: ScrapedEpisodeServers) {
  if (!servers) return null;
  for (const s of [...servers.sub, ...servers.dub, ...servers.raw]) {
    const m = s.embedUrl?.match(
      /zokoanime\.[a-z]+\/stream\/(mal|ani|anilist)\/(\d+)\/(\d+)\//i
    );
    if (m) {
      return {
        idType: (m[1].toLowerCase() === "mal" ? "mal" : "anilist") as
          | "mal"
          | "anilist",
        id: Number(m[2]),
        episode: Number(m[3]),
      };
    }
  }
  return null;
}

type Props = {
  episodeServer?: ScrapedEpisodeServers;
  aboutData?: ScrapedAnimeAboutInfo;
  onNext?: (() => void) | null;
  onPrev?: (() => void) | null;
};

export default function VideoPlayer({ episodeServer, aboutData, onNext = null, onPrev = null }: Props) {
  const [prefs, setPrefs] = usePlayerPrefs();
  const [preferred, setPreferred] = useState<Category>("sub");
  const [serverName, setServerName] = useState<string | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);
  const player = useRef<MediaPlayerInstance>(null);

  // Logged-in viewers: resume from the server (any device) and save progress to it.
  const { user } = useAuth();
  const animeId = aboutData?.anime.info.id ?? null;
  const progressQuery = useAnimeProgress(animeId);
  const serverPosition =
    progressQuery.data?.find((p) => p.episodeId === episodeServer?.episodeId)?.positionSec ?? null;
  const progressReady = !user || !animeId || progressQuery.isFetched;

  // Restore the viewer's audio preference after mount (storage is unavailable on the server).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUDIO_PREF_KEY);
      if (saved === "sub" || saved === "dub") setPreferred(saved);
    } catch {
      /* storage blocked: keep the default */
    }
  }, []);

  // The source site no longer exposes MAL/AniList ids on the info page, but its own
  // zokoanime embed carries them (…/stream/mal/1735/1/sub). Prefer that, then the info page.
  const embedIds = useMemo(() => zokoIdsFromEmbeds(episodeServer), [episodeServer]);
  const malId = aboutData?.anime.info.malId;
  const anilistId = aboutData?.anime.info.anilistId;
  const zokoIdType: "mal" | "anilist" | null = embedIds
    ? embedIds.idType
    : malId && malId > 0
    ? "mal"
    : anilistId && anilistId > 0
    ? "anilist"
    : null;
  const zokoId = embedIds
    ? embedIds.id
    : zokoIdType === "mal"
    ? malId
    : anilistId;
  const episodeNo = embedIds?.episode || episodeServer?.episodeNo || 0;
  const zokoKey = `${zokoIdType}:${zokoId}:${episodeNo}`;

  // zoko-hls needs the stream proxy. When it is off (laptop asleep or offline), or the
  // stream fails, the option is hidden and the site's own servers are used instead.
  const proxyHealth = useQuery({
    queryKey: ["streamProxyHealth"],
    queryFn: isStreamProxyUp,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: true,
  });
  const [zokoFailed, setZokoFailed] = useState<Record<string, boolean>>({});
  const hasZoko =
    Boolean(zokoIdType && zokoId && episodeNo > 0) &&
    proxyHealth.data === true &&
    !zokoFailed[zokoKey];
  const waitingForProxy =
    Boolean(zokoIdType && zokoId && episodeNo > 0) && proxyHealth.isPending && !serverName;

  const sub = useMemo(() => episodeServer?.sub ?? [], [episodeServer]);
  const dub = useMemo(() => episodeServer?.dub ?? [], [episodeServer]);

  // Fall back to the other track when the preferred one has no servers for this episode.
  const category: Category =
    (preferred === "sub" ? sub : dub).length > 0
      ? preferred
      : preferred === "sub"
      ? "dub"
      : "sub";
  const servers = useMemo(() => {
    const base = category === "sub" ? sub : dub;
    if (!hasZoko) return base;
    // First in the list, so it is the default whenever it is available.
    return [
      { serverName: ZOKO_HLS_NAME, serverId: ZOKO_HLS_ID, embedUrl: null },
      ...base,
    ];
  }, [category, sub, dub, hasZoko]);

  // Derived, not stored: the chosen server is kept across episodes when it exists, otherwise the first one.
  const selected: EpisodeServer | undefined =
    servers.find((s) => s.serverName === serverName) ?? servers[0];
  const embedUrl = selected?.embedUrl ?? null;
  const isZoko = selected?.serverId === ZOKO_HLS_ID;

  // Site embeds play in an iframe. ZokoAnime and servers without an embed use HLS.
  const { data, isLoading } = useQuery({
    queryKey: isZoko
      ? ["zokoStream", zokoIdType, zokoId, episodeNo, category]
      : [
          "animeStreamingLink",
          episodeServer?.episodeId,
          selected?.serverName,
          category,
        ],
    queryFn: () =>
      isZoko
        ? getZokoStream({
            id: String(zokoId),
            episode: episodeNo,
            category,
            idType: zokoIdType!,
          })
        : getAnimeStreamingLink(
            episodeServer!.episodeId,
            selected!.serverName,
            category
          ),
    staleTime: Infinity,
    enabled: isZoko ? hasZoko : !!episodeServer && !!selected && !embedUrl,
  });

  // ZokoAnime playlists only answer requests with a zokoanime.video Origin/Referer,
  // which a browser cannot send, so they go through the API's stream proxy (it
  // rewrites the variant and segment URLs too). hd-2 needs the same proxy.
  const rawSource = data?.data?.sources?.[0]?.url;
  const referer = data?.data?.headers?.Referer;
  const needsProxy = isZoko || selected?.serverName === "hd-2";
  const viaProxy = (url: string) =>
    `${STREAM_PROXY}?${new URLSearchParams({ url, ...(referer ? { ref: referer } : {}) })}`;
  const videoUrl = !rawSource ? "" : needsProxy ? viaProxy(rawSource) : rawSource;

  // Subtitle files sit on the same CDN and also refuse requests from this site (403).
  const captionTracks = useMemo(() => {
    const tracks = (data?.data?.tracks ?? []).filter((t) => t.kind === "captions" && t.file);
    // Turn one track on by default: the one the source marks, else English, else the first.
    const defaultIndex = Math.max(
      0,
      tracks.findIndex((t) => t.default) >= 0
        ? tracks.findIndex((t) => t.default)
        : tracks.findIndex((t) => /english/i.test(t.label ?? ""))
    );
    return tracks.map((t, i) => ({
      src: needsProxy ? viaProxy(t.file) : t.file,
      label: t.label || `Subtitle ${i + 1}`,
      isDefault: i === defaultIndex,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, needsProxy, referer]);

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

  const extras = useMemo(
    () => ({
      intro: toRange(data?.data?.intro),
      outro: toRange(data?.data?.outro),
      downloadUrl: data?.data?.download || null,
      onNext,
      onPrev,
      prefs,
      setPrefs,
    }),
    [data, onNext, onPrev, prefs, setPrefs]
  );

  const thumbnails =
    data?.data?.tracks?.find((track) => track.kind === "thumbnails")?.file ||
    "";

  let stage: React.ReactNode;
  if (waitingForProxy) {
    // Up to 4 s while checking the stream proxy, so the iframe does not flash first.
    stage = <Skeleton className="absolute inset-0 h-full w-full" />;
  } else if (embedUrl) {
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
        key={videoUrl}
        title={episodeServer?.episodeId}
        // The proxied URL has no .m3u8 extension, so state the type or Vidstack won't use HLS.
        src={{ src: videoUrl, type: "application/x-mpegurl" }}
        className="absolute inset-0 h-full w-full text-white"
        playsInline
        onProviderChange={onProviderChange}
        onError={() => {
          // Stream broke (e.g. the laptop proxy went offline mid-episode): drop zoko-hls
          // for this episode so the next server takes over.
          if (isZoko) setZokoFailed((prev) => ({ ...prev, [zokoKey]: true }));
        }}
        ref={player}
        autoPlay
        load="visible"
        // Remembers volume, mute, speed, quality and subtitle language between visits.
        storage="naruto-gaming:player"
        // Space/k play, ←/→ seek, ↑/↓ volume, f fullscreen, m mute, c captions, 0-9 jump.
        keyTarget="document"
      >
        <ResumePosition
          storageKey={`naruto-gaming:resume:${episodeServer?.episodeId}`}
          serverPosition={serverPosition}
          ready={progressReady}
        />
        {user && animeId && episodeServer?.episodeId && (
          <ServerProgressSync
            animeId={animeId}
            animeTitle={aboutData?.anime.info.name ?? null}
            animePoster={aboutData?.anime.info.poster ?? null}
            episodeId={episodeServer.episodeId}
            episodeNumber={episodeServer.episodeNo || null}
          />
        )}
        <MediaProvider>
          <Poster
            className="absolute inset-0 block h-full w-full rounded-md object-contain opacity-0 transition-opacity data-[visible]:opacity-100"
            src={aboutData?.anime.info.poster}
          />
          {captionTracks.map((track) => (
            <Track
              src={track.src}
              label={track.label}
              kind="captions"
              // The CDN labels .vtt files as text/html, so state the format.
              type="vtt"
              default={track.isDefault}
              key={track.src}
            />
          ))}
        </MediaProvider>
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/50 transition-all duration-300",
            !isBuffering && "hidden"
          )}
        >
          <Loader2 className="size-10 animate-spin text-white" />
        </div>
        <PlayerExtrasProvider value={extras}>
          <VideoLayout thumbnails={thumbnails} />
        </PlayerExtrasProvider>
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
                const count =
                  (c === "sub" ? sub : dub).length + (hasZoko ? 1 : 0);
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
                        : "text-gray-400 hover:text-white"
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
                        : "border-white/10 bg-black/20 text-gray-300 hover:border-white/25 hover:text-white"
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

/**
 * Saves where the viewer is in this episode and jumps back there next time.
 * Positions in the first 10 s or the last 30 s are not worth resuming.
 */
function ResumePosition({
  storageKey,
  serverPosition,
  ready,
}: {
  storageKey: string;
  /** position saved to the viewer's account (wins over this browser's copy) */
  serverPosition: number | null;
  /** false while the account's progress is still loading */
  ready: boolean;
}) {
  const remote = useMediaRemote();
  const canPlay = useMediaState("canPlay");
  const duration = useMediaState("duration");
  const currentTime = useMediaState("currentTime");
  const restored = useRef(false);
  const lastSaved = useRef(0);

  useEffect(() => {
    restored.current = false;
  }, [storageKey]);

  useEffect(() => {
    if (!canPlay || !duration || restored.current || !ready) return;
    restored.current = true;
    let saved = serverPosition ?? 0;
    if (!saved) {
      try {
        saved = Number(window.localStorage.getItem(storageKey));
      } catch {
        /* storage blocked */
      }
    }
    if (saved > 10 && saved < duration - 30) remote.seek(saved);
  }, [canPlay, duration, storageKey, remote, ready, serverPosition]);

  useEffect(() => {
    if (!restored.current || !duration) return;
    if (Math.abs(currentTime - lastSaved.current) < 5) return;
    lastSaved.current = currentTime;
    try {
      if (currentTime > duration - 30) window.localStorage.removeItem(storageKey);
      else window.localStorage.setItem(storageKey, String(Math.floor(currentTime)));
    } catch {
      /* storage blocked */
    }
  }, [currentTime, duration, storageKey]);

  return null;
}

/**
 * Saves progress to the viewer's account: every ~15 s while playing, on pause,
 * and when the tab is hidden/closed. The API marks an episode finished at 90%.
 */
function ServerProgressSync({
  animeId,
  animeTitle,
  animePoster,
  episodeId,
  episodeNumber,
}: {
  animeId: string;
  animeTitle: string | null;
  animePoster: string | null;
  episodeId: string;
  episodeNumber: number | null;
}) {
  const qc = useQueryClient();
  const paused = useMediaState("paused");
  const duration = useMediaState("duration");
  const currentTime = useMediaState("currentTime");
  const latest = useRef({ currentTime: 0, duration: 0 });
  const lastSent = useRef(-1);
  latest.current = { currentTime, duration };

  // reset when the episode changes
  useEffect(() => {
    lastSent.current = -1;
  }, [episodeId]);

  useEffect(() => {
    const save = (unloading = false) => {
      const { currentTime: pos, duration: dur } = latest.current;
      if (!dur || pos < 5 || Math.abs(pos - lastSent.current) < 3) return;
      lastSent.current = pos;
      apiData("/progress", {
        method: "PUT",
        keepalive: unloading,
        body: {
          animeId,
          episodeId,
          episodeNumber,
          positionSec: Math.floor(pos),
          durationSec: Math.floor(dur),
          animeTitle: animeTitle ?? undefined,
          animePoster: animePoster ?? undefined,
        },
      })
        .then(() => {
          qc.invalidateQueries({ queryKey: ["user", "continue"] });
          qc.invalidateQueries({ queryKey: ["user", "progress", animeId] });
        })
        .catch(() => {
          /* progress is best-effort: never interrupt playback */
        });
    };

    const onHide = () => document.visibilityState === "hidden" && save(true);
    const onPageHide = () => save(true);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    const timer = !paused ? window.setInterval(() => save(), 15_000) : undefined;
    if (paused) save(); // pause (or first mount while paused)

    return () => {
      if (timer) window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
      save(true); // episode switch / unmount
    };
  }, [paused, animeId, animeTitle, animePoster, episodeId, episodeNumber, qc]);

  return null;
}
