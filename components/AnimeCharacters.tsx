import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";

type Props = {
  items?: ScrapedAnimeAboutInfo["anime"]["info"]["charactersVoiceActors"];
};

export default function AnimeCharacters({ items }: Props) {
  if (!items?.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-[#f97316]">Characters &amp; Voice Actors</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, idx) => (
          <div
            key={`${item.character.id}-${idx}`}
            className="flex items-center justify-between gap-3 rounded-xl bg-[#1e1e30] p-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Avatar src={item.character.poster} name={item.character.name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{item.character.name}</p>
                <p className="text-xs text-zinc-400">{item.character.cast}</p>
              </div>
            </div>
            <div className="flex min-w-0 items-center gap-3 text-right">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{item.voiceActor.name}</p>
                <p className="text-xs text-zinc-400">{item.voiceActor.cast}</p>
              </div>
              <Avatar src={item.voiceActor.poster} name={item.voiceActor.name} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Avatar({ src, name }: { src: string; name: string }) {
  return (
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-white/10">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" />
      ) : null}
    </div>
  );
}
