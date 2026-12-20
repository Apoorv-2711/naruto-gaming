import type { Me, Permission, Role } from "@/types/user";

/** Display metadata for each rank. Keys match the API. */
export const ROLE_META: Record<
  Role,
  { label: string; blurb: string; chip: string; dot: string }
> = {
  user: {
    label: "Member",
    blurb: "Everyone else",
    chip: "border-white/10 bg-white/5 text-zinc-300",
    dot: "bg-zinc-500",
  },
  hunter_nin: {
    label: "Hunter-nin",
    blurb: "Moderator: handles reports, warns and mutes",
    chip: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    dot: "bg-sky-400",
  },
  sennin: {
    label: "Sennin",
    blurb: "Admin: bans, appoints Hunter-nin, reads the audit log",
    chip: "border-[#f97316]/40 bg-[#f97316]/15 text-[#fdba74]",
    dot: "bg-[#f97316]",
  },
  rikudo: {
    label: "Rikudo",
    blurb: "Super admin (max 2): appoints Sennin",
    chip: "border-fuchsia-400/40 bg-fuchsia-400/15 text-fuchsia-200",
    dot: "bg-fuchsia-400",
  },
};

export const hasPermission = (user: Me | null | undefined, perm: Permission) =>
  !!user && (user.permissions ?? []).includes(perm);

/** UX-only checks. The API re-checks everything, so these just hide what won't work. */
export const canModerate = (user: Me | null | undefined) => hasPermission(user, "reports:view");
export const canAdmin = (user: Me | null | undefined) => hasPermission(user, "audit:view");

export const AUDIT_ACTIONS: { value: string; label: string }[] = [
  { value: "user.warn", label: "Warnings" },
  { value: "user.mute", label: "Mutes" },
  { value: "user.unmute", label: "Unmutes" },
  { value: "user.ban", label: "Bans" },
  { value: "user.unban", label: "Unbans" },
  { value: "role.change", label: "Role changes" },
  { value: "role.seed_rikudo", label: "Rikudo seeded" },
  { value: "comment.remove", label: "Comment removals" },
  { value: "report.dismiss", label: "Reports dismissed" },
  { value: "report.action", label: "Reports actioned" },
];

export const ACTION_TEXT: Record<string, string> = {
  "user.warn": "warned",
  "user.mute": "muted",
  "user.unmute": "unmuted",
  "user.ban": "banned",
  "user.unban": "unbanned",
  "role.change": "changed the role of",
  "role.seed_rikudo": "made a Rikudo:",
  "comment.remove": "removed a comment by",
  "report.dismiss": "dismissed reports on",
  "report.action": "actioned reports on",
  "report.user_dismiss": "dismissed user reports on",
  "report.user_warn": "closed user reports with a warning on",
  "report.user_mute": "closed user reports with a mute on",
  "report.user_ban": "closed user reports with a ban on",
};

export const RANK: Record<Role, number> = { user: 0, hunter_nin: 1, sennin: 2, rikudo: 3 };
