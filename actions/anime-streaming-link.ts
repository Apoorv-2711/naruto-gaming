"use server";

import { AnimeEpisodeServers } from "@/types/types";

export const getAnimeStreamingLink = async (
  animeEpisodeId: string,
  server: string,
  category: string
) => {
  const res = await fetch(
    `https://naruto-gaming-api.vercel.app/api/v1/narutogaming/episode/sources?animeEpisodeId=${animeEpisodeId}&server=${server}&category=${category}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) {
    return { error: true, message: "Failed to fetch data" };
  }

  const data = (await res.json()) as AnimeEpisodeServers;
  return { error: false, data: data.data };
};
