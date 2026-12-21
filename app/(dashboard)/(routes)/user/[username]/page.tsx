"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Flag, Lock, Pencil, Shield, UserX } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import RoleBadge from "@/components/staff/RoleBadge";
import ReportUserDialog from "@/components/staff/ReportUserDialog";
import { hasPermission } from "@/lib/staff";
import UserAvatar from "@/components/auth/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import { ApiError, apiData } from "@/lib/api-client";
import { joinedDate } from "@/lib/time";

type PublicProfile = {
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  isPublic: boolean;
  createdAt?: string;
  staffBadge?: { role: "hunter_nin" | "sennin" | "rikudo"; label: string } | null;
};

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params?.username ?? "");
  const { user, openAuth } = useAuth();
  const [reporting, setReporting] = useState(false);
  const q = useQuery({
    queryKey: ["public-profile", username.toLowerCase()],
    queryFn: () => apiData<PublicProfile>(`/users/${encodeURIComponent(username)}`),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  });

  useEffect(() => {
    document.title = `${q.data?.displayName || q.data?.username || username} | Naruto Gaming`;
  }, [q.data, username]);

  const notFound = q.error instanceof ApiError && q.error.status === 404;
  const mine = user?.profile.username.toLowerCase() === username.toLowerCase();

  return (
    <div className="pt-[56px] text-white sm:pt-[70px]">
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#f97316] via-[#f94f31] to-pink-600 sm:h-48">
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "20px 20px" }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/20 to-transparent" />
      </div>

      <div className="page-container -mt-14 min-h-[40dvh] pb-16 sm:-mt-16">
        {q.isPending ? (
          <div className="flex items-end gap-4">
            <Skeleton className="size-28 rounded-full bg-white/10" />
            <Skeleton className="h-8 w-56 bg-white/10" />
          </div>
        ) : notFound || q.isError ? (
          <div className="mx-auto mt-16 flex max-w-md flex-col items-center text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10">
              <UserX size={28} className="text-zinc-400" />
            </div>
            <h1 className="mt-4 text-2xl font-bold">{notFound ? "User not found" : "Something went wrong"}</h1>
            <p className="mt-1 text-sm text-zinc-400">
              {notFound ? `There's nobody called @${username} here.` : "We couldn't load this profile. Try again shortly."}
            </p>
            <Link href="/home" className="mt-5 inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-5 text-sm font-semibold">
              Back home
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <UserAvatar
                name={q.data.displayName || q.data.username}
                src={q.data.avatarUrl}
                className="h-28 w-28 text-3xl ring-4 ring-[#0f0f0f] sm:h-32 sm:w-32"
              />
              <div className="min-w-0 flex-1 pb-1">
                <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-extrabold sm:text-3xl">
                  <span className="truncate">{q.data.displayName || q.data.username}</span>
                  <RoleBadge role={q.data.staffBadge?.role} className="text-xs" />
                </h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-zinc-400">
                  <span>@{q.data.username}</span>
                  {q.data.createdAt && (
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays size={14} /> Joined {joinedDate(q.data.createdAt)}
                    </span>
                  )}
                </p>
              </div>
              {mine ? (
                <Link
                  href="/profile"
                  className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium transition hover:bg-white/10 sm:self-end"
                >
                  <Pencil size={14} /> Edit profile
                </Link>
              ) : (
                <div className="flex gap-2 self-start sm:self-end">
                  {hasPermission(user, "users:inspect") && (
                    <Link
                      href={`/mod/members?u=${q.data.username}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-4 text-sm font-medium text-sky-300 transition hover:bg-sky-400/20"
                    >
                      <Shield size={14} /> Moderate
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => (user ? setReporting(true) : openAuth("signin", "Sign in to report someone."))}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <Flag size={14} /> Report
                  </button>
                </div>
              )}
            </div>

            <ReportUserDialog username={q.data.username} open={reporting} onOpenChange={setReporting} />

            {q.data.isPublic ? (
              <div className="mt-8 max-w-2xl rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#f97316]">About</h2>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-zinc-300">
                  {q.data.bio || "This user hasn't written a bio yet."}
                </p>
              </div>
            ) : (
              <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/10 bg-[#161616] p-5 text-sm text-zinc-400">
                <Lock size={18} className="text-[#fdba74]" /> This profile is private.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
