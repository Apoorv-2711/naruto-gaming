"use client";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { Info, Mic, PlayCircleIcon, Subtitles } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import { SpotlightAnime } from "@/types/anime";

type Props = {
  carouselData?: SpotlightAnime[];
};

const arrowClass =
  "!relative !left-auto !right-auto !top-auto !translate-x-0 !translate-y-0 h-10 w-10 rounded-lg border-none bg-white/40 hover:bg-white/60";

export default function CarouselItems({ carouselData }: Props) {
  if (!carouselData?.length) return null;

  return (
    <Carousel
      className="relative w-full"
      plugins={[Autoplay({ delay: 10000, stopOnInteraction: true })]}
      opts={{ loop: true, align: "start" }}
    >
      <CarouselContent className="ml-0">
        {carouselData.map((item, idx) => (
          <CarouselItem key={`${item.id}-${idx}`} className="pl-0">
            <div
              className="relative h-[430px] w-full overflow-hidden sm:h-[560px]"
              style={{
                backgroundImage: `url(${item.poster})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* readability overlays: darken the text side, fade into the page below */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0f0f0f] via-[#0f0f0f]/75 to-[#0f0f0f]/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent" />

              <div className="page-container relative flex h-full items-end pb-14 sm:items-center sm:pb-0">
                <div className="max-w-2xl space-y-4">
                  <p className="text-sm font-semibold text-[#f97316]">
                    #{item.rank ?? idx + 1} Spotlight
                  </p>
                  <h2 className="text-3xl font-bold leading-tight text-white sm:text-5xl">
                    {item.name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-white">
                    {item.otherInfo?.slice(0, 4).map((info, i) => (
                      <span
                        key={`${info}-${i}`}
                        className="rounded bg-white/15 px-2 py-1 backdrop-blur"
                      >
                        {info}
                      </span>
                    ))}
                    {item.episodes?.sub ? (
                      <span className="inline-flex items-center gap-1 rounded bg-green-600 px-2 py-1">
                        <Subtitles size={13} />
                        {item.episodes.sub}
                      </span>
                    ) : null}
                    {item.episodes?.dub ? (
                      <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-1 backdrop-blur">
                        <Mic size={13} />
                        {item.episodes.dub}
                      </span>
                    ) : null}
                  </div>

                  <p className="line-clamp-3 hidden max-w-xl text-sm text-gray-300 md:block">
                    {item.description?.replace(/<[^>]+>/g, "")}
                  </p>

                  <div className="flex gap-3 pt-2">
                    <Link
                      href={`/watch/${item.id}`}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f97316] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#f94f31]"
                    >
                      <PlayCircleIcon size={16} />
                      Watch Now
                    </Link>
                    <Link
                      href={`/anime/${item.id}`}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20"
                    >
                      <Info size={16} />
                      Detail
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="page-container pointer-events-none absolute inset-x-0 bottom-6 hidden justify-end sm:flex">
        <div className="pointer-events-auto flex flex-row gap-2">
          <CarouselPrevious className={arrowClass} />
          <CarouselNext className={arrowClass} />
        </div>
      </div>
    </Carousel>
  );
}
