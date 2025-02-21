"use server";

import { getEpisodeServers } from "@/server/narutogaming/scrappers/episodeServers";

export const fetchEpisodeServers = async (id?: string) => {
  if (!id) {
    return { error: true, message: "Anime id is required." };
  }
  try {
    const res = await getEpisodeServers(id);
    return { error: false, data: res };
  } catch (error) {
    return { error: true, message: "Internal server error." };
  }
};
