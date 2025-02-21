"use client";
import "@vidstack/react/player/styles/base.css";
import { useEffect, useRef, useState } from "react";

import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  Poster,
  Track,
  type MediaCanPlayDetail,
  type MediaCanPlayEvent,
  type MediaPlayerInstance,
  type MediaProviderAdapter,
} from "@vidstack/react";
import { VideoLayout } from "./video-layout";
import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";
import { useQuery } from "@tanstack/react-query";
import { getAnimeStreamingLink } from "@/actions/anime-streaming-link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Props = {
  episodeServer?: ScrapedEpisodeServers;
  aboutData: ScrapedAnimeAboutInfo;
};

const VideoPlayer = ({ episodeServer, aboutData }: Props) => {
  const [server, setServer] = useState<string>(
    episodeServer && episodeServer.sub[0] && episodeServer.sub[0].serverName
      ? episodeServer.sub[0].serverName
      : episodeServer && episodeServer.dub[0] && episodeServer.dub[0].serverName
      ? episodeServer.dub[0].serverName
      : ""
  );
  const [category, setCategory] = useState("sub");
  const [isBuffering, setIsBuffering] = useState(false);
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "animeStreamingLink",
      episodeServer?.episodeId,
      server,
      category,
    ],
    queryFn: async () =>
      await getAnimeStreamingLink(episodeServer!.episodeId, server, category),
    staleTime: 0,
  });

  let player = useRef<MediaPlayerInstance>(null);

  useEffect(() => {
    if (
      episodeServer &&
      episodeServer.sub[0] &&
      episodeServer.sub[0].serverName
    ) {
      setServer(episodeServer.sub[0].serverName);
    } else if (
      episodeServer &&
      episodeServer.dub[0] &&
      episodeServer.dub[0].serverName
    ) {
      setServer(episodeServer.dub[0].serverName);
    } else {
      setServer("");
    }
  }, [episodeServer]);

  useEffect(() => {
    // Subscribe to state updates.
    return player.current!.subscribe(({ paused, viewType, playing }) => {
      console.log("paused", "->", paused);
      console.log("playing", "->", playing);
      // Give a logic to show buffering indicator.

      if (!paused && !playing) {
        setIsBuffering((prev) => !prev);
      } else {
        setIsBuffering(false);
      }
    });
  }, []);

  function onProviderChange(provider: MediaProviderAdapter | null) {
    // We can configure provider's here.
    if (isHLSProvider(provider)) {
      provider.config = {};
    }
  }

  // We can listen for the `can-play` event to be notified when the player is ready.
  function onCanPlay(
    detail: MediaCanPlayDetail,
    nativeEvent: MediaCanPlayEvent
  ) {
    console.log("can play", "->", detail);
  }

  return (
    <>
      <MediaPlayer
        title={episodeServer?.episodeId}
        src={
          data?.data?.sources &&
          data?.data.sources[0] &&
          data?.data.sources[0].url
            ? `${data?.data.sources[0].url}`
            : ""
        }
        className="relative aspect-video bg-black mb-4 rounded-lg text-white overflow-hidden"
        playsInline
        onProviderChange={onProviderChange}
        onCanPlay={onCanPlay}
        ref={player}
        autoPlay={true}
        load="visible"
      >
        <MediaProvider>
          <Poster
            className="absolute inset-0 block h-full w-full rounded-md opacity-0 transition-opacity data-[visible]:opacity-100 object-contain"
            src={aboutData.anime.info.poster}
            // alt={aboutData.anime.info.name || ""}
          />
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Skeleton className="w-full aspect-video bg-white/50" />
            </div>
          )}

          {data?.data?.tracks &&
            data?.data?.tracks.length > 0 &&
            data?.data.tracks
              .filter((track) => track.kind === "captions")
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
            "absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 transition-all duration-300 ",
            {
              hidden: !isBuffering,
            }
          )}
        >
          <Loader2 className="text-white size-10 animate-spin" />
        </div>
        <VideoLayout
          thumbnails={
            (data?.data?.tracks &&
              data?.data.tracks.length > 0 &&
              data?.data.tracks.find((track) => track.kind === "thumbnails")
                ?.file) ||
            ""
          }
        />
      </MediaPlayer>
      <Card className="bg-gray-900 border-t border-gray-800 p-4">
        <div className="flex justify-between items-start flex-col sm:flex-row gap-3">
          <div className="bg-pink-100 text-pink-900 rounded-md p-3 order-2 sm:order-1">
            <p className="font-medium">You are watching</p>
            <p className="font-bold">Episode {episodeServer?.episodeNo}</p>
            <p className="text-xs mt-1">
              If current server doesn&apos;t work please try other servers
              beside.
            </p>
          </div>

          <div className="space-y-4 sm:order-1">
            <div>
              <span className="text-white mr-4">SUB:</span>
              {episodeServer?.sub.map((ser) => (
                <Button
                  key={ser.serverId}
                  variant="secondary"
                  className={`mr-2 uppercase 
                  ${
                    server === ser.serverName && category === "sub"
                      ? "bg-pink-500"
                      : ""
                  }
                    `}
                  onClick={() => {
                    setServer(ser.serverName);
                    setCategory("sub");
                  }}
                >
                  {ser.serverName}
                </Button>
              ))}
            </div>
            <div>
              <span className="text-white mr-4">DUB:</span>
              {episodeServer?.dub.map((ser) => (
                <Button
                  key={ser.serverId}
                  variant="secondary"
                  className={`mr-2 uppercase 
                  ${
                    server === ser.serverName && category === "dub"
                      ? "bg-pink-500"
                      : ""
                  }
                    `}
                  onClick={() => {
                    setServer(ser.serverName);
                    setCategory("dub");
                  }}
                >
                  {ser.serverName}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>
      {/* Video Options */}
      {/* <div className="bg-[#13131f] p-4 rounded-lg space-y-6">
        

        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-pink-500">You are watching</span>
            <span>Episode 1</span>
            <span className="text-gray-400">
              If current server doesn't work please try other servers beside.
            </span>
          </div>

          <div className="grid gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-pink-500 text-white">
                  SUB:
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="bg-pink-500 hover:bg-pink-600"
                >
                  HD-1
                </Button>
                <Button variant="outline" className="bg-transparent">
                  HD-2
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-transparent">
                  DUB:
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="bg-transparent">
                  HD-1
                </Button>
                <Button variant="outline" className="bg-transparent">
                  HD-2
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div> */}
    </>
  );
};

export default VideoPlayer;
