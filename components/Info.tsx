import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { Mic, PlayCircleIcon, Subtitles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  animeData?: ScrapedAnimeAboutInfo;
};

export default function Info({ animeData }: Props) {
  return (
    <div className="bg-[#13131f] text-white">
      <div className="mx-auto px-4 sm:px-6 lg:px-16 xl:px-20 sm:py-16 py-8">
        <div className="grid gap-8 grid-cols-6">
          {/* Left Column - Cover Image */}
          <div className="space-y-4 xl:col-span-1 md:col-span-2 col-span-full">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg">
              <Image
                src={
                  animeData?.anime.info.poster
                    ? animeData?.anime.info.poster
                    : ""
                }
                alt="One Piece Cover"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Middle Column - Main Content */}
          <div className="space-y-6 md:col-span-4 col-span-full">
            <h1 className="text-4xl font-bold">{animeData?.anime.info.name}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary">
                {animeData?.anime.info.stats.rating}
              </Badge>
              <Badge variant="secondary">
                {animeData?.anime.info.stats.quality}
              </Badge>
              <div className="flex flex-row gap-x-[1px]">
                <Badge
                  variant="secondary"
                  className="flex flex-row rounded-r-none"
                >
                  <Subtitles size={15} className="mr-1" />
                  <span>{animeData?.anime.info.stats.episodes.sub}</span>
                </Badge>
                {animeData?.anime.info.stats.episodes.dub && (
                  <Badge
                    variant="secondary"
                    className="flex flex-row rounded-none"
                  >
                    <Mic size={15} className="mr-1" />
                    <span>{animeData.anime.info.stats.episodes.dub}</span>
                  </Badge>
                )}
              </div>
              <span className="text-sm text-zinc-400">
                • {animeData?.anime.info.stats.type} •{" "}
                {animeData?.anime.info.stats.duration}
              </span>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href={`/watch/${animeData?.anime.info.id}`}>
                <Button
                  variant="default"
                  className="flex justify-center items-center gap-x-1 bg-[#f97316] hover:bg-[#f94f31] text-white transition-colors duration-300 ease-out"
                >
                  <PlayCircleIcon size={15} />
                  <span>Watch Now</span>
                </Button>
              </Link>
              <Button variant="outline">Add to List</Button>
            </div>
            <p className="text-zinc-300">
              <span>
                {animeData?.anime.info.description?.substring(0, 300)}...
              </span>
              <Button
                variant={"link"}
                className="ml-2 text-[#f97316] hover:underline"
              >
                + More
              </Button>
            </p>
            <div className="text-sm text-zinc-300">
              <p>
                Naruto Gaming is the best site to watch{" "}
                <span className="font-semibold">
                  {animeData?.anime.info.name}
                </span>{" "}
                online, in HD quality. You can also find{" "}
                <span className="font-semibold">
                  {animeData?.anime.moreInfo.studios}
                </span>{" "}
                anime on HiAnime website.
              </p>
            </div>{" "}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-4 text-sm col-span-full xl:col-span-1 bg-[#1e1e30] xl:bg-transparent p-4 xl:p-0 rounded-md">
            {/* {map this key value pair to the div below} */}
            {animeData &&
              Object.entries(animeData.anime.moreInfo).map(([key, value]) => (
                <div key={key}>
                  <span className="text-zinc-400 capitalize">{key}:</span>
                  <span className="ml-2">
                    {
                      // value is an array of strings so we need to join them with a comma and space in between each string value
                      Array.isArray(value) ? value.join(", ") : value
                    }
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
