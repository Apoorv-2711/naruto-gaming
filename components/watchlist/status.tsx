import {
  CheckCircle2,
  Clock3,
  PauseCircle,
  PlayCircle,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { WatchStatus } from "@/types/user";

export const STATUS_ICON: Record<WatchStatus, LucideIcon> = {
  watching: PlayCircle,
  plan_to_watch: Clock3,
  completed: CheckCircle2,
  on_hold: PauseCircle,
  dropped: XCircle,
};

/** Tailwind classes for a status pill / dot. */
export const STATUS_TONE: Record<WatchStatus, string> = {
  watching: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  plan_to_watch: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  completed: "bg-[#f97316]/15 text-[#fdba74] ring-[#f97316]/30",
  on_hold: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  dropped: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30",
};
