"use client";
import Link from "next/link";
import { Play } from "lucide-react";
import { formatClock } from "@/lib/time";
import type { ContinueItem } from "@/types/user";
import Poster from "./Poster";

export default function ContinueCard({ item }: { item: ContinueItem }) {
  const pct =
    item.durationSec && item.durationSec > 0
      ? Math.min(100, Math.round((item.positionSec / item.durationSec) * 100))
      : 0;
  const title = item.animeTitle ?? item.animeId;
  return (
    <Link
      href={`/watch/${item.episodeId}`}
      className="group relative block w-[220px] shrink-0 overflow-hidden rounded-xl bg-[#1a1a1a] ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-[#f97316]/60 hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.6)] sm:w-[250px]"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <Poster src={item.animePoster} alt={title} className="transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <span className="absolute left-1/2 top-1/2 inline-flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#f97316] text-white opacity-0 shadow-lg transition group-hover:opacity-100">
          <Play size={18} fill="currentColor" />
        </span>
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] tabular-nums text-zinc-200">
          {formatClock(item.positionSec)}
          {item.durationSec ? ` / ${formatClock(item.durationSec)}` : ""}
        </span>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
          <div className="h-full bg-gradient-to-r from-[#f97316] to-[#f94f31]" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="space-y-0.5 p-3">
        <p className="truncate text-sm font-semibold text-white">{title}</p>
        <p className="text-xs text-[#fdba74]">
          {item.episodeNumber ? `Episode ${item.episodeNumber}` : "Resume"} · {pct}%
        </p>
      </div>
    </Link>
  );
}
