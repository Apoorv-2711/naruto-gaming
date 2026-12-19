import { load, type CheerioAPI } from "cheerio";
import { client } from "@/server/config/client";
import { HiAnimeError } from "../error";
import { ScrapedAnimeEpisodes } from "@/types/scrapper/animeEpisodes";
import { SRC_REST_URL } from "@/lib/constants";

/**
 * Loads the episode list for an anime from the site's REST route.
 * Each episode's `episodeId` is `<animeId>?ep=<numericEpisodeId>`, the
 * format the watch page and the server scraper expect.
 */
export async function getAnimeEpisodes(
  animeId: string
): Promise<ScrapedAnimeEpisodes> {
  const res: ScrapedAnimeEpisodes = {
    totalEpisodes: 0,
    episodes: [],
  };

  try {
    if (animeId.trim() === "" || animeId.indexOf("-") === -1) {
      throw new HiAnimeError("invalid anime id", getAnimeEpisodes.name, 400);
    }

    const numericId = animeId.split("-").pop();
    const { data } = await client.get(
      `${SRC_REST_URL}/episode/list/${numericId}`
    );

    const $: CheerioAPI = load(data?.html ?? "");

    $("a.ep-item").each((_, el) => {
      const dataId = $(el).attr("data-id")?.trim();
      res.episodes.push({
        title: $(el)?.attr("title")?.trim() || null,
        episodeId: dataId ? `${animeId}?ep=${dataId}` : null,
        number: Number($(el).attr("data-number")),
        isFiller: $(el).hasClass("ssl-item-filler"),
      });
    });

    res.totalEpisodes = res.episodes.length;
    return res;
  } catch (err: any) {
    throw HiAnimeError.wrapError(err, getAnimeEpisodes.name);
  }
}
