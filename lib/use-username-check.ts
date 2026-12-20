"use client";
import { useEffect, useState } from "react";
import { apiData } from "@/lib/api-client";

export type UsernameStatus =
  | "idle" // nothing typed
  | "own" // it's the user's current username (profile page)
  | "checking"
  | "available"
  | "taken"
  | "reserved"
  | "invalid"
  | "error"; // couldn't check (offline / rate limited): never blocks, the server decides on save

export type UsernameCheckState = {
  status: UsernameStatus;
  message: string;
  suggestions: string[];
};

type ApiResult = {
  username: string;
  available: boolean;
  reason?: "invalid" | "reserved" | "taken";
  message: string;
  suggestions?: string[];
};

export const USERNAME_RE = /^[a-z0-9_]{3,24}$/;
const INVALID_MSG = "Use 3-24 characters: letters, numbers and underscore";
const DEBOUNCE_MS = 350;
const CACHE_MS = 2 * 60 * 1000;

// results survive re-renders and quick back-and-forth typing (a name can change state, so short TTL)
const cache = new Map<string, { at: number; state: UsernameCheckState }>();

/** Statuses that should stop a form from being submitted. */
export const isBlocking = (s: UsernameStatus) =>
  s === "taken" || s === "reserved" || s === "invalid";

/**
 * Live "is this username free?" while typing. Validates locally first (no request for
 * obviously bad input), debounces, cancels stale requests and caches answers.
 * The API answers most checks from an in-memory Bloom filter, so it's cheap to call.
 */
export function useUsernameCheck(value: string, opts: { ignore?: string } = {}): UsernameCheckState {
  const [state, setState] = useState<UsernameCheckState>({ status: "idle", message: "", suggestions: [] });
  const name = value.trim().toLowerCase();
  const ignore = opts.ignore?.trim().toLowerCase();

  useEffect(() => {
    if (!name) return setState({ status: "idle", message: "", suggestions: [] });
    if (ignore && name === ignore) return setState({ status: "own", message: "This is your current username", suggestions: [] });
    if (!USERNAME_RE.test(name)) {
      return setState({ status: "invalid", message: INVALID_MSG, suggestions: [] });
    }
    const hit = cache.get(name);
    if (hit && Date.now() - hit.at < CACHE_MS) return setState(hit.state);

    setState({ status: "checking", message: "Checking…", suggestions: [] });
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await apiData<ApiResult>(`/users/check-username?username=${encodeURIComponent(name)}`, {
          signal: ctrl.signal,
        });
        const next: UsernameCheckState = r.available
          ? { status: "available", message: `@${r.username} is available`, suggestions: [] }
          : {
              status: r.reason ?? "taken",
              message: r.message,
              suggestions: r.suggestions ?? [],
            };
        cache.set(name, { at: Date.now(), state: next });
        setState(next);
      } catch (e: any) {
        if (e?.name === "AbortError" || ctrl.signal.aborted) return;
        setState({ status: "error", message: "Couldn't check right now. We'll verify when you submit.", suggestions: [] });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [name, ignore]);

  return state;
}

/** "Naruto Uzumaki" -> "naruto_uzumaki" (valid username shape, max 24) */
export function slugifyUsername(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .slice(0, 24);
}
