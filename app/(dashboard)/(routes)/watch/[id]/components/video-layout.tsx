import captionStyles from "./captions.module.css";
import styles from "./video-layout.module.css";

import { useEffect, useRef, useState } from "react";
import { Captions, Controls, useMediaPlayer, useMediaRemote } from "@vidstack/react";
import { PauseIcon, PlayIcon, SeekBackwardIcon, SeekForwardIcon } from "@vidstack/react/icons";

import * as Buttons from "./buttons";
import * as Menus from "./menus";
import * as Sliders from "./sliders";
import { TimeGroup } from "./time-group";
import { usePlayerExtras } from "./player-context";

export interface VideoLayoutProps {
  thumbnails?: string;
}

export function VideoLayout({ thumbnails }: VideoLayoutProps) {
  const { prefs } = usePlayerExtras();
  const captionStyle = {
    "--cue-scale": prefs.captionScale,
    "--media-cue-color": prefs.captionColor,
    "--media-cue-bg": `rgba(0, 0, 0, ${prefs.captionBg})`,
  };
  return (
    <>
      <Gestures />
      <Buttons.SkipAndAutoNext />
      <Captions
        style={captionStyle}
        className={`${captionStyles.captions} media-preview:opacity-0 media-controls:bottom-[85px] media-captions:opacity-100 absolute inset-0 bottom-2 z-10 select-none break-words opacity-0 transition-[opacity,bottom] duration-300`}
      />
      <Controls.Root
        className={`${styles.controls} media-controls:opacity-100 absolute inset-0 z-0 flex h-full w-full flex-col bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity`}
      >
        <div className="flex-1" />
        <Controls.Group className="flex w-full items-center px-2">
          <Sliders.Time thumbnails={thumbnails} />
        </Controls.Group>
        <Controls.Group className="-mt-0.5 flex w-full items-center px-2 pb-2">
          <Buttons.PrevEpisode tooltipPlacement="top start" />
          <Buttons.Play />
          <Buttons.NextEpisode tooltipPlacement="top" />
          <div className="hidden sm:contents">
            <Buttons.SeekBackward tooltipPlacement="top" />
            <Buttons.SeekForward tooltipPlacement="top" />
          </div>
          <Buttons.Mute tooltipPlacement="top" />
          <Sliders.Volume />
          <TimeGroup />
          {/* <Title /> */}
          <div className="flex-1" />
          <Buttons.Download tooltipPlacement="top" />
          <Buttons.Caption tooltipPlacement="top" />
          <Menus.Settings placement="top end" tooltipPlacement="top" />
          <Buttons.PIP tooltipPlacement="top" />
          <Buttons.Fullscreen tooltipPlacement="top end" />
        </Controls.Group>
      </Controls.Root>
    </>
  );
}

const DOUBLE_CLICK_MS = 280;
const SEEK_STEP = 10;

/**
 * Single click/tap anywhere: play/pause.
 * Double click/tap: left half seeks back 10 s, right half forward 10 s.
 * Each further quick click on the same side adds another 10 s (like YouTube).
 * A single click waits briefly so it is not mistaken for the start of a double click.
 */
function Gestures() {
  const player = useMediaPlayer();
  const remote = useMediaRemote();
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = useRef({ at: 0, side: "" as "" | "left" | "right", streak: 0 });
  const [flash, setFlash] = useState<{ id: number; side: "left" | "right" | "center"; text: string } | null>(null);

  useEffect(() => () => { if (pending.current) clearTimeout(pending.current); }, []);
  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 650);
    return () => clearTimeout(t);
  }, [flash]);

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const side = e.clientX - rect.left < rect.width / 2 ? "left" : "right";
    const now = Date.now();
    const quick = now - last.current.at < DOUBLE_CLICK_MS && last.current.side === side;
    const native = e.nativeEvent;

    if (quick) {
      if (pending.current) clearTimeout(pending.current);
      pending.current = null;
      const streak = last.current.streak + 1;
      last.current = { at: now, side, streak };
      if (player) {
        const delta = side === "left" ? -SEEK_STEP : SEEK_STEP;
        remote.seek(Math.max(0, player.currentTime + delta), native);
        setFlash({ id: now, side, text: `${side === "left" ? "−" : "+"}${SEEK_STEP * (streak - 1)}s` });
      }
      return;
    }

    last.current = { at: now, side, streak: 1 };
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      pending.current = null;
      if (!player) return;
      const willPlay = player.paused;
      remote.togglePaused(native);
      setFlash({ id: Date.now(), side: "center", text: willPlay ? "play" : "pause" });
    }, DOUBLE_CLICK_MS);
  }

  return (
    <>
      <div
        className="absolute inset-0 z-0 block h-full w-full cursor-pointer select-none"
        onPointerUp={onPointerUp}
        // A double click would otherwise select text or toggle browser zoom on mobile.
        onDoubleClick={(e) => e.preventDefault()}
        style={{ touchAction: "manipulation" }}
      />
      {flash && (
        <div
          key={flash.id}
          className={`pointer-events-none absolute top-1/2 z-20 flex -translate-y-1/2 items-center justify-center ${
            flash.side === "left" ? "left-[12%]" : flash.side === "right" ? "right-[12%]" : "left-1/2 -translate-x-1/2"
          }`}
        >
          <div className="flex h-16 min-w-16 animate-in fade-in zoom-in-75 items-center justify-center gap-1 rounded-full bg-black/55 px-4 text-base font-semibold text-white backdrop-blur-sm">
            {flash.side === "center" ? (
              flash.text === "play" ? <PlayIcon className="h-9 w-9" /> : <PauseIcon className="h-9 w-9" />
            ) : flash.side === "left" ? (
              <><SeekBackwardIcon className="h-7 w-7" />{flash.text}</>
            ) : (
              <>{flash.text}<SeekForwardIcon className="h-7 w-7" /></>
            )}
          </div>
        </div>
      )}
    </>
  );
}
