import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import AnimeHoverLink from "./AnimeHoverLink";

type Props = {
  items?: ScrapedAnimeAboutInfo["recommendedAnimes"];
};

export default function AnimeRecommended({ items }: Props) {
  if (!items?.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-[#f97316]">Recommended For You</h2>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((anime) => (
          <AnimeHoverLink key={anime.id} anime={anime} />
        ))}
      </div>
    </section>
  );
}
