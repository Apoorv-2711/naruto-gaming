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
  type MediaProviderChangeEvent,
} from "@vidstack/react";
import { textTracks } from "./tracks";
import { VideoLayout } from "./video-layout";
import { ScrapedEpisodeServers } from "@/types/scrapper/episodeServers";

type Props = {
  episodeServer: ScrapedEpisodeServers;
  videoSrc?: {
    sources: { url: string; type: string }[];
    tracks: { file: string; label: string; kind: string; default?: boolean }[];
    intro: { start: number; end: number };
    outro: { start: number; end: number };
  };
};

const NewVideoPlayer = ({ episodeServer, videoSrc }: Props) => {
  let player = useRef<MediaPlayerInstance>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    // Subscribe to state updates.
    return player.current!.subscribe(({ paused, viewType,  }) => {
      console.log('is paused?', '->', paused);
      // console.log('is audio view?', '->', state.viewType === 'audio');
    });
  }, []);

  function onProviderChange(
    provider: MediaProviderAdapter | null,
    nativeEvent: MediaProviderChangeEvent
  ) {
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
    console.log('can play', '->', detail);
  }
  return (
    <div>
      <MediaPlayer
        title="Sprite Fight"
        src={
          videoSrc?.sources && videoSrc.sources[0] && videoSrc.sources[0].url
            ? videoSrc.sources[0].url
            : ""
        }
        className="w-full aspect-video bg-slate-900 text-white font-sans overflow-hidden rounded-md ring-media-focus data-[focus]:ring-4"
        crossOrigin
        playsInline
        onProviderChange={onProviderChange}
        onCanPlay={onCanPlay}
        ref={player}
      >
        <MediaProvider>
          <Poster
            className="absolute inset-0 block h-full w-full rounded-md opacity-0 transition-opacity data-[visible]:opacity-100 object-cover"
            src="https://files.vidstack.io/sprite-fight/poster.webp"
            alt="Girl walks into campfire with gnomes surrounding her friend ready for their next meal!"
          />
          {videoSrc?.tracks &&
            videoSrc.tracks.length > 0 &&
            videoSrc.tracks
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

        <VideoLayout
          thumbnails={
            (videoSrc?.tracks &&
              videoSrc.tracks.length > 0 &&
              videoSrc.tracks.find((track) => track.kind === "thumbnails")
                ?.file) ||
            ""
          }
        />
      </MediaPlayer>
    </div>
  );
};

export default NewVideoPlayer;
