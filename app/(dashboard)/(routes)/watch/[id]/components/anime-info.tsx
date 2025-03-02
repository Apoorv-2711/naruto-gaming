import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { MessageCircle, Star } from "lucide-react";
import Image from "next/image";
import React from "react";

type Props = {
  aboutData?: ScrapedAnimeAboutInfo;
};

export default function AnimeInfo({ aboutData }: Props) {
  return (
    <aside className="w-full xl:w-[320px] order-3 px-4 sm:px-0">
      <Card className="bg-[#13131f] p-4">
        <div className="aspect-[3/4] relative mb-4">
          <Image
            src={aboutData?.anime.info.poster || ""}
            alt={aboutData?.anime.info.name || ""}
            fill
            className="object-cover rounded-lg"
          />
        </div>

        <h1 className="text-2xl font-bold mb-2">
          {aboutData?.anime.info.name}
        </h1>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline" className="bg-transparent">
            {aboutData?.anime.info.stats.rating}
          </Badge>
          <Badge variant="secondary" className="bg-pink-500">
            {aboutData?.anime.info.stats.quality}
          </Badge>
          <Badge variant="outline" className="bg-green-600 text-white">
            {aboutData?.anime.info.stats.episodes.sub}
          </Badge>
          <Badge variant="outline" className="bg-transparent">
            {aboutData?.anime.info.stats.episodes.dub}
          </Badge>
          <Badge variant="outline" className="bg-transparent">
            {aboutData?.anime.info.stats.type}
          </Badge>
          <Badge variant="outline" className="bg-transparent">
            {aboutData?.anime.info.stats.duration}
          </Badge>
        </div>

        <p className="text-sm text-gray-400 mb-6">
          {aboutData?.anime.info.description?.substring(0, 100)}...
          <Button variant="link" className="px-1 text-pink-500 h-auto p-0">
            + More
          </Button>
        </p>

        <div className="mb-6">
          {/* <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">9.4</span>
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            </div>
            <Button className="bg-pink-500 hover:bg-pink-600">Vote now</Button>
          </div> */}

          {/* <div className="text-sm text-gray-400 mb-2">
            What do you think about this anime?
          </div> */}

          {/* <div className="flex gap-2">
            <Button variant="outline" className="flex-1 bg-transparent">
              😢 Boring
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              😊 Great
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              🤩 Amazing
            </Button>
          </div> */}
        </div>

        {/* <Button className="w-full bg-[#232334] hover:bg-[#2b2b40]">
          <MessageCircle className="w-4 h-4 mr-2" />
          Comments
        </Button> */}
      </Card>
    </aside>
  );
}
