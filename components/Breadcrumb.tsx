import { ScrapedAnimeAboutInfo } from "@/types/scrapper/animeAboutInfo";
import { ChevronRight, HomeIcon, Tv2 } from "lucide-react";
import Link from "next/link";
import React from "react";

type Props = {
  aboutData: ScrapedAnimeAboutInfo["anime"];
};

export default function Breadcrumb({ aboutData }: Props) {
  return (
    // <nav className="py-4 flex items-center gap-2 text-sm text-gray-400">
    //   <Link href="/" className="hover:text-white flex items-center gap-1">
    //     <HomeIcon className="w-4 h-4" />
    //     Home
    //   </Link>
    //   <ChevronRight className="w-4 h-4" />
    //   <Link href="/tv" className="hover:text-white flex items-center gap-1">
    //     <Tv2 className="w-4 h-4" />
    //     {aboutData.info.stats.type}
    //   </Link>
    //   <ChevronRight className="w-4 h-4" />
    //   <span className="text-gray-500 capitalize">
    //     Watching {aboutData.info.name}
    //   </span>
    // </nav>
    <nav className="p-4 flex items-center gap-2 text-sm text-gray-400 bg-[#212135]">
      <Link href="/" className="hover:text-white flex items-center gap-1">
        <HomeIcon className="w-4 h-4" />
        Home
      </Link>
      <ChevronRight className="w-4 h-4" />
      <Link href="/tv" className="hover:text-white flex items-center gap-1">
        <Tv2 className="w-4 h-4" />
        {aboutData.info.stats.type}
      </Link>
      <ChevronRight className="w-4 h-4" />
      <span className="text-gray-500 truncate">Watching {aboutData.info.name}</span>
    </nav>
  );
}
