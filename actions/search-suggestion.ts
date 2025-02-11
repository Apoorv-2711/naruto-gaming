"use server";

import { getAnimeSearchSuggestion } from "@/server/narutogaming/scrappers/animeSearchSuggestion";

export const getSearchSuggestion = async (q?: string) => {
  if (!q) {
    return { error: true, message: "Query is required." };
  }
  try {
    const res = await getAnimeSearchSuggestion(q);
    return { error: false, data: res };
  } catch (error) {
    return { error: true, message: "Internal server error." };
  }
};
