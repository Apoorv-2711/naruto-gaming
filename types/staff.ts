import type { Role } from "./user";

export type CommentReportRow = {
  commentId: string;
  body: string;
  isDeleted: boolean;
  animeId: string;
  episodeId: string | null;
  authorId: string;
  authorUsername: string | null;
  authorRole: Role;
  reportCount: number;
  lastReportedAt: string;
  reasons: string[];
};

export type UserReportRow = {
  userId: string;
  username: string | null;
  displayName: string | null;
  role: Role;
  bannedAt: string | null;
  mutedUntil: string | null;
  reportCount: number;
  lastReportedAt: string;
  reasons: string[];
};

export type Paged<T> = { items: T[]; nextCursor: string | null };

export type Sanction = {
  id: string;
  kind: "warn" | "mute" | "ban";
  reason: string;
  issuedBy: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
};

export type StaffMember = {
  user: {
    id: string;
    username: string;
    displayName: string | null;
    role: Role;
    roleLabel: string;
    bannedAt: string | null;
    mutedUntil: string | null;
    createdAt: string;
  };
  openReports: { openUserReports: number; openCommentReports: number };
  sanctions: Sanction[];
};

export type AuditEntry = {
  id: string;
  action: string;
  targetType: "user" | "comment" | "report";
  targetId: string;
  targetUsername: string | null;
  actorId: string | null;
  actorUsername: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
};

export type RoleLadder = {
  you: { role: Role; label: string; permissions: string[] };
  roles: { role: Role; label: string; assignable: boolean; permissions: string[] }[];
  permissions: string[];
};
