import {
  CaptionButton,
  FullscreenButton,
  isTrackCaptionKind,
  MuteButton,
  PIPButton,
  PlayButton,
  SeekButton,
  Tooltip,
  useMediaRemote,
  useMediaState,
  type TooltipPlacement,
} from "@vidstack/react";
import {
  ClosedCaptionsIcon,
  ClosedCaptionsOnIcon,
  DownloadIcon,
  NextIcon,
  PreviousIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  MuteIcon,
  PauseIcon,
  PictureInPictureExitIcon,
  PictureInPictureIcon,
  PlayIcon,
  SeekBackward10Icon,
  SeekForward10Icon,
  VolumeHighIcon,
  VolumeLowIcon,
} from "@vidstack/react/icons";
import { useEffect, useRef } from "react";
import { usePlayerExtras, type TimeRange } from "./player-context";

export interface MediaButtonProps {
  tooltipPlacement?: TooltipPlacement;
}

export const buttonClass =
  "group ring-media-focus relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md outline-none ring-inset hover:bg-white/20 data-[focus]:ring-4";

export const tooltipClass =
  "animate-out fade-out slide-out-to-bottom-2 data-[visible]:animate-in data-[visible]:fade-in data-[visible]:slide-in-from-bottom-4 z-10 rounded-sm bg-black/90 px-2 py-0.5 text-sm font-medium text-white parent-data-[open]:hidden";

export function Play({ tooltipPlacement }: MediaButtonProps) {
  const isPaused = useMediaState("paused");
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <PlayButton className={buttonClass}>
          {isPaused ? (
            <PlayIcon className="w-8 h-8" />
          ) : (
            <PauseIcon className="w-8 h-8" />
          )}
        </PlayButton>
      </Tooltip.Trigger>
      {/* <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        {isPaused ? "Play" : "Pause"}
      </Tooltip.Content> */}
    </Tooltip.Root>
  );
}

export function SeekForward({ tooltipPlacement }: MediaButtonProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <SeekButton className={buttonClass} seconds={10}>
          <SeekForward10Icon className="w-8 h-8" />
        </SeekButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        +10s
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function SeekBackward({ tooltipPlacement }: MediaButtonProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <SeekButton className={buttonClass} seconds={-10}>
          <SeekBackward10Icon className="w-8 h-8" />
        </SeekButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        -10s
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function Mute({ tooltipPlacement }: MediaButtonProps) {
  const volume = useMediaState("volume"),
    isMuted = useMediaState("muted");
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <MuteButton className={buttonClass}>
          {isMuted || volume == 0 ? (
            <MuteIcon className="w-8 h-8" />
          ) : volume < 0.5 ? (
            <VolumeLowIcon className="w-8 h-8" />
          ) : (
            <VolumeHighIcon className="w-8 h-8" />
          )}
        </MuteButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        {isMuted ? "Unmute" : "Mute"}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function Caption({ tooltipPlacement }: MediaButtonProps) {
  const track = useMediaState("textTrack"),
    isOn = track && isTrackCaptionKind(track);
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <CaptionButton className={buttonClass}>
          {isOn ? (
            <ClosedCaptionsOnIcon className="w-8 h-8" />
          ) : (
            <ClosedCaptionsIcon className="w-8 h-8" />
          )}
        </CaptionButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        {isOn ? "Closed-Captions Off" : "Closed-Captions On"}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function PIP({ tooltipPlacement }: MediaButtonProps) {
  const isActive = useMediaState("pictureInPicture");
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <PIPButton className={buttonClass}>
          {isActive ? (
            <PictureInPictureExitIcon className="w-8 h-8" />
          ) : (
            <PictureInPictureIcon className="w-8 h-8" />
          )}
        </PIPButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        {isActive ? "Exit PIP" : "Enter PIP"}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function Fullscreen({ tooltipPlacement }: MediaButtonProps) {
  const isActive = useMediaState("fullscreen");
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <FullscreenButton className={buttonClass}>
          {isActive ? (
            <FullscreenExitIcon className="w-8 h-8" />
          ) : (
            <FullscreenIcon className="w-8 h-8" />
          )}
        </FullscreenButton>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        {isActive ? "Exit Fullscreen" : "Enter Fullscreen"}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function PrevEpisode({ tooltipPlacement }: MediaButtonProps) {
  const { onPrev } = usePlayerExtras();
  if (!onPrev) return null;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" className={buttonClass} onClick={onPrev} aria-label="Previous episode">
          <PreviousIcon className="w-7 h-7" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        Previous episode
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function NextEpisode({ tooltipPlacement }: MediaButtonProps) {
  const { onNext } = usePlayerExtras();
  if (!onNext) return null;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" className={buttonClass} onClick={onNext} aria-label="Next episode">
          <NextIcon className="w-7 h-7" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        Next episode
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function Download({ tooltipPlacement }: MediaButtonProps) {
  const { downloadUrl } = usePlayerExtras();
  if (!downloadUrl) return null;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <a
          href={downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="Download episode"
        >
          <DownloadIcon className="w-7 h-7" />
        </a>
      </Tooltip.Trigger>
      <Tooltip.Content className={tooltipClass} placement={tooltipPlacement}>
        Download
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

const inRange = (t: number, r: TimeRange | null) => !!r && t >= r.start && t < r.end - 0.5;

/**
 * "Skip Intro" / "Skip Outro" pill, auto-skip, and autoplay of the next episode.
 * Rendered inside <MediaPlayer> so it can read the playback time.
 */
export function SkipAndAutoNext() {
  const { intro, outro, onNext, prefs } = usePlayerExtras();
  const remote = useMediaRemote();
  const currentTime = useMediaState("currentTime");
  const duration = useMediaState("duration");
  const ended = useMediaState("ended");
  // Auto-skip each part once, so seeking back into it lets the viewer watch it.
  const autoSkipped = useRef({ intro: false, outro: false });

  useEffect(() => {
    autoSkipped.current = { intro: false, outro: false };
  }, [intro, outro]);

  // The outro runs to the end (or close): skipping it means going to the next episode.
  const outroIsEnding = !!outro && duration > 0 && outro.end >= duration - 5;

  const skip = (part: "intro" | "outro") => {
    const range = part === "intro" ? intro : outro;
    if (!range) return;
    if (part === "outro" && outroIsEnding && onNext) onNext();
    else remote.seek(range.end);
  };

  useEffect(() => {
    if (!prefs.autoSkip) return;
    if (inRange(currentTime, intro) && !autoSkipped.current.intro) {
      autoSkipped.current.intro = true;
      remote.seek(intro!.end);
    } else if (inRange(currentTime, outro) && !autoSkipped.current.outro) {
      autoSkipped.current.outro = true;
      if (outroIsEnding && onNext && prefs.autoNext) onNext();
      else remote.seek(outro!.end);
    }
  }, [currentTime, intro, outro, prefs.autoSkip, prefs.autoNext, outroIsEnding, onNext, remote]);

  useEffect(() => {
    if (ended && prefs.autoNext && onNext) onNext();
  }, [ended, prefs.autoNext, onNext]);

  const part = inRange(currentTime, intro) ? "intro" : inRange(currentTime, outro) ? "outro" : null;
  if (!part || prefs.autoSkip) return null;
  return (
    <button
      type="button"
      onClick={() => skip(part)}
      className="absolute bottom-24 right-4 z-30 inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/75 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:border-pink-500 hover:bg-pink-500"
    >
      {part === "intro" ? "Skip Intro" : outroIsEnding && onNext ? "Next Episode" : "Skip Outro"}
      <NextIcon className="h-5 w-5" />
    </button>
  );
}
