"use server";

import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

export const getAnimeInfoData = async (animeId: string) => {
  const res = await fetch(
    `https://naruto-gaming-api.vercel.app/api/v1/narutogaming/anime?animeId=${animeId}`,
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

  const data = await res.json();
  return { error: false, data: data.data as ScrapedAnimeAboutInfo };
};
