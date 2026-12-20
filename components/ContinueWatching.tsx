"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useContinueWatching } from "@/lib/user-queries";
import ContinueCard from "./watchlist/ContinueCard";

/** Home page row. Invisible for guests and for users with nothing in progress. */
export default function ContinueWatching() {
  const { user } = useAuth();
  const { data } = useContinueWatching(12);
  if (!user || !data || data.length === 0) return null;

  return (
    <section className="page-container pt-10" aria-label="Continue watching">
      <div className="flex items-end justify-between">
        <h3 className="text-2xl font-bold text-[#f97316]">Continue watching</h3>
        <Link
          href="/watchlist?tab=continue"
          className="inline-flex items-center gap-1 text-sm text-zinc-400 transition hover:text-[#fdba74]"
        >
          See all <ChevronRight size={16} />
        </Link>
      </div>
      <div className="-mx-1 mt-5 flex gap-4 overflow-x-auto px-1 pb-3 scrollbar-thin scrollbar-thumb-orange-500/40 scrollbar-track-transparent">
        {data.map((item) => (
          <ContinueCard key={item.animeId} item={item} />
        ))}
      </div>
    </section>
  );
}
