"use server";

import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

export const getAnimeInfoData = async (animeId: string) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/narutogaming/anime?animeId=${animeId}`,
    {
      method: "GET",
      cache: "no-store",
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
