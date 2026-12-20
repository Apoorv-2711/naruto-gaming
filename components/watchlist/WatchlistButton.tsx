"use client";
import { Bookmark, BookmarkCheck, ChevronDown, Loader2, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  useRemoveFromWatchlist,
  useSetWatchStatus,
  useWatchlistItem,
} from "@/lib/user-queries";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, WATCH_STATUSES, type WatchStatus } from "@/types/user";
import { STATUS_ICON } from "./status";

type Props = {
  animeId: string;
  title: string;
  poster?: string | null;
  type?: string | null;
  /** "full" for the anime page hero, "compact" for the watch page header */
  size?: "full" | "compact";
  className?: string;
};

/**
 * Add-to-list control. Guests can see and click it; clicking asks them to sign in
 * (the rest of the site keeps working without an account).
 */
export default function WatchlistButton({
  animeId,
  title,
  poster,
  type,
  size = "full",
  className,
}: Props) {
  const { user, openAuth } = useAuth();
  const toast = useToast();
  const item = useWatchlistItem(animeId);
  const setStatus = useSetWatchStatus();
  const remove = useRemoveFromWatchlist();

  const current = item.data?.status ?? null;
  const busy = setStatus.isPending || remove.isPending || (!!user && item.isPending);
  const CurrentIcon = current ? STATUS_ICON[current] : null;

  const base =
    size === "full"
      ? "h-11 gap-2 rounded-full px-5 text-sm font-semibold"
      : "h-9 gap-1.5 rounded-md px-3 text-sm";
  const tone = current
    ? "border border-[#f97316]/50 bg-[#f97316]/15 text-[#fdba74] hover:bg-[#f97316]/25"
    : "border border-white/15 bg-white/5 text-white hover:border-[#f97316]/60 hover:bg-white/10";

  function guestClick() {
    openAuth("signin", "Sign in to save anime to your watchlist.");
  }

  async function choose(status: WatchStatus) {
    try {
      await setStatus.mutateAsync({ animeId, title, poster, type, status });
      toast({
        tone: "success",
        title: current ? `Moved to ${STATUS_LABEL[status]}` : `Added to ${STATUS_LABEL[status]}`,
        description: title,
      });
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't update your list", description: e?.message });
    }
  }

  async function onRemove() {
    try {
      await remove.mutateAsync(animeId);
      toast({ tone: "info", title: "Removed from your list", description: title });
    } catch (e: any) {
      toast({ tone: "error", title: "Couldn't remove it", description: e?.message });
    }
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={guestClick}
        className={cn("inline-flex items-center justify-center transition-colors", base, tone, className)}
      >
        <Bookmark size={size === "full" ? 16 : 15} />
        {size === "full" ? "Add to list" : "Add"}
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={busy && !item.data && item.isPending}
        className={cn(
          "inline-flex items-center justify-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#f97316] disabled:opacity-60",
          base,
          tone,
          className
        )}
      >
        {busy ? (
          <Loader2 size={16} className="animate-spin" />
        ) : current ? (
          <BookmarkCheck size={size === "full" ? 16 : 15} />
        ) : (
          <Bookmark size={size === "full" ? 16 : 15} />
        )}
        <span>{current ? STATUS_LABEL[current] : size === "full" ? "Add to list" : "Add"}</span>
        <ChevronDown size={14} className="opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="w-52 rounded-xl border-white/10 bg-[#161616]/95 p-1.5 text-white shadow-2xl backdrop-blur"
      >
        <DropdownMenuLabel className="px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-500">
          Add to list
        </DropdownMenuLabel>
        {WATCH_STATUSES.map((s) => {
          const Icon = STATUS_ICON[s];
          const active = s === current;
          return (
            <DropdownMenuItem
              key={s}
              onSelect={() => !active && choose(s)}
              className={cn(
                "cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-sm focus:bg-white/10 focus:text-white",
                active ? "text-[#fdba74]" : "text-zinc-200"
              )}
            >
              <Icon size={16} />
              {STATUS_LABEL[s]}
              {active && <span className="ml-auto text-xs">✓</span>}
            </DropdownMenuItem>
          );
        })}
        {current && CurrentIcon && (
          <>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem
              onSelect={onRemove}
              className="cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-sm text-red-300 focus:bg-red-500/15 focus:text-red-200"
            >
              <Trash2 size={16} /> Remove from list
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
