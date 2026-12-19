import { load, type CheerioAPI } from "cheerio";
import { client } from "@/server/config/client";
import { HiAnimeError } from "../error";
import {
  ScrapedEpisodeServers,
  type EpisodeServer,
} from "@/types/scrapper/episodeServers";
import { SRC_REST_URL } from "@/lib/constants";

function decodeEmbedUrl(hash?: string): string | null {
  if (!hash) return null;
  try {
    const url = Buffer.from(hash, "base64").toString("utf8").trim();
    return /^https?:\/\//.test(url) ? url : null;
  } catch {
    return null;
  }
}

function parseServers(
  $: CheerioAPI,
  blockSelector: string
): EpisodeServer[] {
  const servers: EpisodeServer[] = [];
  const seen = new Set<string>();
  $(`${blockSelector} .server-item`).each((_, el) => {
    const name = (
      $(el).attr("data-server-name")?.trim() || $(el).find("a").text().trim()
    ).toLowerCase();
    const embedUrl = decodeEmbedUrl($(el).attr("data-hash"));
    // The site lists some servers twice (e.g. a backup link); keep one copy.
    const key = `${name}|${embedUrl}`;
    if (!name || seen.has(key)) return;
    seen.add(key);
    servers.push({
      serverName: name,
      serverId: servers.length + 1,
      embedUrl,
    });
  });
  return servers;
}

export async function getEpisodeServers(
  episodeId: string
): Promise<ScrapedEpisodeServers> {
  const res: ScrapedEpisodeServers = {
    sub: [],
    dub: [],
    raw: [],
    episodeId,
    episodeNo: 0,
  };

  try {
    if (episodeId.trim() === "" || episodeId.indexOf("?ep=") === -1) {
      throw new HiAnimeError(
        "invalid anime episode id",
        getEpisodeServers.name,
        400
      );
    }

    const epId = episodeId.split("?ep=")[1];

    const { data } = await client.get(
      `${SRC_REST_URL}/episode/servers?episodeId=${epId}`
    );

    const $: CheerioAPI = load(data?.html ?? "");

    res.episodeNo =
      Number($(".server-notice b").first().text().split(" ").pop()) || 0;

    res.sub = parseServers($, ".servers-sub");
    res.dub = parseServers($, ".servers-dub");
    res.raw = parseServers($, ".servers-raw");

    return res;
  } catch (err: any) {
    throw HiAnimeError.wrapError(err, getEpisodeServers.name);
  }
}
