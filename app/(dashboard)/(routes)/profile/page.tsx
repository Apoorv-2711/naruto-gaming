"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  ExternalLink,
  FileText,
  ImageIcon,
  Loader2,
  Lock,
  LogOut,
  Mail,
  User,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import SignInPrompt from "@/components/auth/SignInPrompt";
import UserAvatar from "@/components/auth/UserAvatar";
import AuthField from "@/components/auth/AuthField";
import UsernameField from "@/components/auth/UsernameField";
import RoleBadge from "@/components/staff/RoleBadge";
import { isBlocking, type UsernameCheckState } from "@/lib/use-username-check";
import { STATUS_ICON } from "@/components/watchlist/status";
import { ME_KEY, useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { useWatchlist } from "@/lib/user-queries";
import { apiData } from "@/lib/api-client";
import { joinedDate } from "@/lib/time";
import { STATUS_LABEL, WATCH_STATUSES, type Me, type Profile } from "@/types/user";

const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;
const BIO_MAX = 300;

export default function ProfilePage() {
  const { user, isLoading, signOut } = useAuth();
  const toast = useToast();

  useEffect(() => {
    document.title = "My Profile | Naruto Gaming";
  }, []);

  if (isLoading) {
    return (
      <div className="page-container pt-[90px]">
        <Skeleton className="h-48 w-full rounded-3xl bg-white/10" />
      </div>
    );
  }
  if (!user) {
    return (
      <SignInPrompt
        emoji="🥷"
        title="Make it yours"
        text="Sign in to set your username, avatar and bio, and to manage your account."
      />
    );
  }
  return <ProfileEditor me={user} onSignOut={async () => {
    await signOut();
    toast({ tone: "info", title: "Signed out", description: "See you soon!" });
  }} />;
}

function ProfileEditor({ me, onSignOut }: { me: Me; onSignOut: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const p = me.profile;
  const wl = useWatchlist();

  const initial = useMemo(
    () => ({
      displayName: p.displayName ?? "",
      username: p.username,
      bio: p.bio ?? "",
      avatarUrl: p.avatarUrl ?? "",
      isPublic: p.isPublic,
    }),
    [p]
  );
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const [uname, setUname] = useState<UsernameCheckState>({ status: "idle", message: "", suggestions: [] });

  useEffect(() => setForm(initial), [initial]);
  useEffect(() => setImgOk(true), [form.avatarUrl]);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.displayName.trim()) errs.displayName = "Display name can't be empty.";
    if (!USERNAME_RE.test(form.username)) errs.username = "3-24 characters: letters, numbers, underscore.";
    else if (isBlocking(uname.status)) errs.username = uname.message;
    if (form.avatarUrl && !/^https?:\/\/.+/i.test(form.avatarUrl)) errs.avatarUrl = "Use a full image link starting with https://";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    // send only what changed
    const patch: Record<string, unknown> = {};
    if (form.displayName.trim() !== initial.displayName) patch.displayName = form.displayName.trim();
    if (form.username !== initial.username) patch.username = form.username;
    if (form.bio.trim() !== initial.bio) patch.bio = form.bio.trim() || null;
    if (form.avatarUrl.trim() !== initial.avatarUrl) patch.avatarUrl = form.avatarUrl.trim() || null;
    if (form.isPublic !== initial.isPublic) patch.isPublic = form.isPublic;

    setSaving(true);
    try {
      const updated = await apiData<Profile>("/me/profile", { method: "PATCH", body: patch });
      qc.setQueryData<Me | null>(ME_KEY, (old) => (old ? { ...old, profile: updated } : old));
      setSaved(true);
      toast({ tone: "success", title: "Profile updated" });
    } catch (err: any) {
      if (err?.status === 409) setErrors({ username: "That username is taken. Try another." });
      else toast({ tone: "error", title: "Couldn't save changes", description: err?.message });
    } finally {
      setSaving(false);
    }
  }

  const shownName = form.displayName.trim() || p.username;
  const previewSrc = imgOk && form.avatarUrl ? form.avatarUrl : null;

  return (
    <div className="pt-[56px] text-white sm:pt-[70px]">
      {/* banner */}
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#f97316] via-[#f94f31] to-pink-600 sm:h-52">
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "20px 20px" }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/20 to-transparent" />
      </div>

      <div className="page-container -mt-14 pb-16 sm:-mt-16">
        {/* identity */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <UserAvatar
            name={shownName}
            src={previewSrc}
            className="h-28 w-28 text-3xl ring-4 ring-[#0f0f0f] sm:h-32 sm:w-32"
          />
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-extrabold sm:text-3xl">
              <span className="truncate">{shownName}</span>
              <RoleBadge role={me.role} className="text-xs" />
            </h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-400">
              <span>@{p.username}</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} /> Joined {joinedDate(p.createdAt)}
              </span>
            </p>
          </div>
          <Link
            href={`/user/${p.username}`}
            className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium transition hover:bg-white/10 sm:self-end"
          >
            <ExternalLink size={15} /> View public profile
          </Link>
        </div>

        {/* stats */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatTile label="Total saved" value={wl.data?.total} accent />
          {WATCH_STATUSES.map((s) => {
            const Icon = STATUS_ICON[s];
            return <StatTile key={s} label={STATUS_LABEL[s]} value={wl.data?.counts[s]} icon={<Icon size={14} />} />;
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* edit form */}
          <form onSubmit={save} noValidate className="space-y-5 rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-7">
            <div>
              <h2 className="text-lg font-bold">Edit profile</h2>
              <p className="text-sm text-zinc-400">This is how you appear in comments and on your public page.</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <AuthField
                label="Display name"
                icon={User}
                maxLength={50}
                value={form.displayName}
                onChange={(e) => set("displayName", e.target.value)}
                error={errors.displayName}
              />
              <UsernameField
                value={form.username}
                onChange={(v) => set("username", v)}
                ignore={initial.username}
                onResult={setUname}
                error={errors.username}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bio" className="flex items-center justify-between text-xs font-medium text-zinc-400">
                <span>Bio</span>
                <span className={form.bio.length > BIO_MAX ? "text-red-400" : "text-zinc-600"}>
                  {form.bio.length}/{BIO_MAX}
                </span>
              </label>
              <div className="group relative">
                <FileText size={16} className="pointer-events-none absolute left-3.5 top-3.5 text-zinc-500 group-focus-within:text-[#f97316]" />
                <textarea
                  id="bio"
                  rows={4}
                  maxLength={BIO_MAX}
                  value={form.bio}
                  onChange={(e) => set("bio", e.target.value)}
                  placeholder="Favourite anime, current obsession, hot takes…"
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-3 text-sm text-white placeholder:text-zinc-600 transition focus:border-[#f97316]/70 focus:bg-white/[0.07] focus:outline-none focus:ring-4 focus:ring-[#f97316]/10"
                />
              </div>
            </div>

            <AuthField
              label="Avatar image link (optional)"
              icon={ImageIcon}
              type="url"
              placeholder="https://…/me.png"
              value={form.avatarUrl}
              onChange={(e) => set("avatarUrl", e.target.value)}
              error={errors.avatarUrl}
              hint={
                form.avatarUrl && !imgOk ? (
                  <p className="text-xs text-amber-400">We couldn&apos;t load that image, check the link.</p>
                ) : (
                  <p className="text-xs text-zinc-600">Paste a link to any image. Leave empty to use your initials.</p>
                )
              }
            />
            {form.avatarUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.avatarUrl} alt="" className="hidden" onError={() => setImgOk(false)} onLoad={() => setImgOk(true)} />
            )}

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <span>
                <span className="block text-sm font-semibold">Public profile</span>
                <span className="block text-xs text-zinc-400">
                  When off, others only see your username on your profile page.
                </span>
              </span>
              <Switch checked={form.isPublic} onCheckedChange={(v) => set("isPublic", v)} />
            </label>

            <div className="flex items-center justify-end gap-3 pt-1">
              {dirty && (
                <button
                  type="button"
                  onClick={() => {
                    setForm(initial);
                    setErrors({});
                  }}
                  className="h-11 rounded-xl px-4 text-sm font-medium text-zinc-400 transition hover:text-white"
                >
                  Discard
                </button>
              )}
              <button
                type="submit"
                disabled={!dirty || saving}
                className="inline-flex h-11 min-w-[140px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f97316] to-[#f94f31] px-6 text-sm font-bold text-white shadow-[0_8px_24px_-8px_rgba(249,115,22,0.8)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : saved && !dirty ? (
                  <>
                    <Check size={16} /> Saved
                  </>
                ) : (
                  "Save changes"
                )}
              </button>
            </div>
          </form>

          {/* account */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#161616] p-5">
              <h2 className="text-base font-bold">Account</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail size={16} className="mt-0.5 text-[#fdba74]" />
                  <div className="min-w-0">
                    <dt className="text-xs text-zinc-500">Email</dt>
                    <dd className="truncate text-zinc-200">{me.email}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Lock size={16} className="mt-0.5 text-[#fdba74]" />
                  <div>
                    <dt className="text-xs text-zinc-500">Sign-in method</dt>
                    <dd className="text-zinc-200">Email &amp; password</dd>
                  </div>
                </div>
              </dl>
              <button
                onClick={onSignOut}
                className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
            <div className="rounded-2xl border border-[#f97316]/20 bg-gradient-to-br from-[#f97316]/10 to-transparent p-5 text-sm text-zinc-300">
              <p className="font-semibold text-[#fdba74]">Tip</p>
              <p className="mt-1 text-zinc-400">
                Your watchlist and watch progress follow you everywhere you sign in.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value?: number;
  icon?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={
        accent
          ? "rounded-xl bg-gradient-to-br from-[#f97316] to-[#f94f31] p-4 shadow-[0_8px_24px_-10px_rgba(249,115,22,0.8)]"
          : "rounded-xl border border-white/10 bg-[#161616] p-4"
      }
    >
      <p className="text-2xl font-extrabold tabular-nums">{value ?? "–"}</p>
      <p className={`mt-0.5 flex items-center gap-1.5 text-xs ${accent ? "text-white/80" : "text-zinc-400"}`}>
        {icon}
        {label}
      </p>
    </div>
  );
}
