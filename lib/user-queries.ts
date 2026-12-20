"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiData } from "@/lib/api-client";
import { useAuth } from "@/providers/AuthProvider";
import type {
  ContinueItem,
  EpisodeProgress,
  WatchStatus,
  WatchlistItem,
  WatchlistResponse,
} from "@/types/user";

// All keys start with "user" so sign-out clears them (see AuthProvider).

export function useWatchlistItem(animeId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user", "watchlist-item", animeId],
    queryFn: () => apiData<WatchlistItem | null>(`/watchlist/${encodeURIComponent(animeId)}`),
    enabled: !!user,
    staleTime: 60_000,
  });
}

export function useWatchlist(status?: WatchStatus) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user", "watchlist", status ?? "all"],
    queryFn: () =>
      apiData<WatchlistResponse>(`/watchlist?limit=100${status ? `&status=${status}` : ""}`),
    enabled: !!user,
  });
}

export function useContinueWatching(limit = 20) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user", "continue", limit],
    queryFn: () => apiData<ContinueItem[]>(`/progress/continue?limit=${limit}`),
    enabled: !!user,
    staleTime: 30_000,
  });
}

export function useAnimeProgress(animeId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["user", "progress", animeId],
    queryFn: () =>
      apiData<EpisodeProgress[]>(`/progress/anime/${encodeURIComponent(animeId!)}`),
    enabled: !!user && !!animeId,
    staleTime: 30_000,
  });
}

type AnimeSnapshot = { animeId: string; title: string; poster?: string | null; type?: string | null };

export function useSetWatchStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ animeId, title, poster, type, status }: AnimeSnapshot & { status: WatchStatus }) =>
      apiData<WatchlistItem>(`/watchlist/${encodeURIComponent(animeId)}`, {
        method: "PUT",
        body: { status, title, poster: poster ?? null, type: type ?? null },
      }),
    onSuccess: (item) => {
      qc.setQueryData(["user", "watchlist-item", item.animeId], item);
      qc.invalidateQueries({ queryKey: ["user", "watchlist"] });
    },
  });
}

export function useRemoveFromWatchlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (animeId: string) =>
      apiData(`/watchlist/${encodeURIComponent(animeId)}`, { method: "DELETE" }),
    onSuccess: (_d, animeId) => {
      qc.setQueryData(["user", "watchlist-item", animeId], null);
      qc.invalidateQueries({ queryKey: ["user", "watchlist"] });
    },
  });
}
