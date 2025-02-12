"use server";

import { getAnimeEpisodes } from "@/server/narutogaming/scrappers/animeEpisodes";

export const getSearchSuggestion = async (id?: string) => {
  if (!id) {
    return { error: true, message: "Anime id is required." };
  }
  try {
    const res = await getAnimeEpisodes(id);
    return { error: false, data: res };
  } catch (error) {
    return { error: true, message: "Internal server error." };
  }
};
