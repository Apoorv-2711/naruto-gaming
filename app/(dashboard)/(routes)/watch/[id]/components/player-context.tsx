"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type TimeRange = { start: number; end: number };

/** Viewer preferences kept in localStorage across visits. */
export type PlayerPrefs = {
  autoSkip: boolean;
  autoNext: boolean;
  /** Subtitle size multiplier: 0.75 – 2. */
  captionScale: number;
  captionColor: string;
  /** Opacity of the box behind subtitles: 0 – 1. */
  captionBg: number;
};

export const DEFAULT_PREFS: PlayerPrefs = {
  autoSkip: false,
  autoNext: true,
  captionScale: 1,
  captionColor: "#ffffff",
  captionBg: 0.6,
};

const PREFS_KEY = "naruto-gaming:player-prefs";

export function usePlayerPrefs() {
  const [prefs, setPrefs] = useState<PlayerPrefs>(DEFAULT_PREFS);

  // Read after mount: storage is not available during server rendering.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "null");
      if (saved && typeof saved === "object") setPrefs({ ...DEFAULT_PREFS, ...saved });
    } catch {
      /* storage blocked or corrupt: keep defaults */
    }
  }, []);

  const update = useCallback((patch: Partial<PlayerPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: still applies for this visit */
      }
      return next;
    });
  }, []);

  return [prefs, update] as const;
}

/** Everything the custom controls need that Vidstack does not know about. */
export type PlayerExtras = {
  intro: TimeRange | null;
  outro: TimeRange | null;
  downloadUrl: string | null;
  onNext: (() => void) | null;
  onPrev: (() => void) | null;
  prefs: PlayerPrefs;
  setPrefs: (patch: Partial<PlayerPrefs>) => void;
};

const PlayerExtrasContext = createContext<PlayerExtras>({
  intro: null,
  outro: null,
  downloadUrl: null,
  onNext: null,
  onPrev: null,
  prefs: DEFAULT_PREFS,
  setPrefs: () => {},
});

export const PlayerExtrasProvider = PlayerExtrasContext.Provider;
export const usePlayerExtras = () => useContext(PlayerExtrasContext);

/** A usable range, or null when the source gave none (0–0 means "unknown"). */
export function toRange(value?: { start?: number; end?: number } | null): TimeRange | null {
  const start = Number(value?.start);
  const end = Number(value?.end);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
}
