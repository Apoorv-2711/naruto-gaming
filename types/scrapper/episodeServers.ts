import type { SubEpisode } from "../anime.js";

export type EpisodeServer = SubEpisode & {
  /** Embed player URL decoded from the site's base64 `data-hash`. */
  embedUrl: string | null;
};

export type ScrapedEpisodeServers = {
  sub: EpisodeServer[];
  dub: EpisodeServer[];
  raw: EpisodeServer[];
  episodeNo: number;
  episodeId: string;
};
