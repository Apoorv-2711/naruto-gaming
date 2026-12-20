"use client";
import Link from "next/link";
import { Bookmark, Crown, History, LogIn, LogOut, Shield, User, UserPlus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import UserAvatar from "./UserAvatar";
import RoleBadge from "@/components/staff/RoleBadge";
import { canAdmin, canModerate } from "@/lib/staff";

const itemClass =
  "cursor-pointer gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:bg-white/10 focus:text-white";

/** Navbar slot: Sign in / Join buttons for guests, avatar dropdown when logged in. */
export default function UserMenu() {
  const { user, isLoading, openAuth, signOut } = useAuth();
  const toast = useToast();

  if (isLoading) return <Skeleton className="ml-1 h-9 w-9 rounded-full bg-white/10" />;

  if (!user) {
    return (
      <div className="ml-1 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => openAuth("signin")}
          className="hidden h-9 items-center rounded-full px-3.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => openAuth("signup")}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_-6px_rgba(249,115,22,0.8)] transition hover:brightness-110 sm:px-4"
        >
          <UserPlus size={15} className="sm:hidden" />
          <LogIn size={15} className="hidden sm:block" />
          <span className="hidden sm:inline">Join free</span>
          <span className="sm:hidden">Join</span>
        </button>
      </div>
    );
  }

  const p = user.profile;
  const name = p.displayName || p.username;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="ml-1 rounded-full outline-none ring-offset-2 ring-offset-[#0f0f0f] transition hover:ring-2 hover:ring-[#f97316]/60 focus-visible:ring-2 focus-visible:ring-[#f97316] data-[state=open]:ring-2 data-[state=open]:ring-[#f97316]"
      >
        <UserAvatar name={name} src={p.avatarUrl} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-60 rounded-xl border-white/10 bg-[#161616]/95 p-1.5 text-white shadow-2xl backdrop-blur"
      >
        <DropdownMenuLabel className="flex items-center gap-3 px-3 py-2.5">
          <UserAvatar name={name} src={p.avatarUrl} className="h-10 w-10" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <span className="truncate">{name}</span>
              <RoleBadge role={user.role} className="shrink-0" />
            </p>
            <p className="truncate text-xs font-normal text-zinc-400">@{p.username}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/profile">
            <User size={16} className="text-[#fdba74]" /> My profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/watchlist">
            <Bookmark size={16} className="text-[#fdba74]" /> My watchlist
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/watchlist?tab=continue">
            <History size={16} className="text-[#fdba74]" /> Continue watching
          </Link>
        </DropdownMenuItem>
        {canModerate(user) && (
          <>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem asChild className={itemClass}>
              <Link href="/mod">
                <Shield size={16} className="text-sky-300" /> Moderation
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {canAdmin(user) && (
          <DropdownMenuItem asChild className={itemClass}>
            <Link href="/admin">
              <Crown size={16} className="text-[#fdba74]" /> Admin
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem
          className={`${itemClass} text-red-300 focus:bg-red-500/15 focus:text-red-200`}
          onSelect={async () => {
            await signOut();
            toast({ tone: "info", title: "Signed out", description: "See you soon!" });
          }}
        >
          <LogOut size={16} /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
