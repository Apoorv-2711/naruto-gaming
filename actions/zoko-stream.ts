"use server";

import { AnimeEpisodeServers } from "@/types/types";

export const getZokoStream = async (input: {
  id: string;
  episode: number;
  category: "sub" | "dub";
  idType: "mal" | "anilist";
}) => {
  const params = new URLSearchParams({
    id: input.id,
    episode: String(input.episode),
    category: input.category,
    idType: input.idType,
  });
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/narutogaming/episode/zoko?${params}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) {
    return { error: true as const, message: "Failed to fetch data" };
  }

  const data = (await res.json()) as AnimeEpisodeServers;
  return { error: false as const, data: data.data };
};
