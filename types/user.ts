export type Profile = {
  userId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  isPublic: boolean;
  createdAt: string;
};

export type Role = "user" | "hunter_nin" | "sennin" | "rikudo";

export type Permission =
  | "reports:view"
  | "reports:resolve"
  | "comments:remove"
  | "users:inspect"
  | "users:warn"
  | "users:mute"
  | "users:ban"
  | "roles:assign_hunter_nin"
  | "roles:assign_sennin"
  | "audit:view";

export type Me = {
  id: string;
  email: string;
  emailVerified: boolean;
  profile: Profile;
  /** live role from the API (never cached for long): user | hunter_nin | sennin | rikudo */
  role: Role;
  roleLabel: string;
  isStaff: boolean;
  permissions: Permission[];
  /** set while a moderator's mute is active */
  mutedUntil: string | null;
};

export const WATCH_STATUSES = [
  "watching",
  "plan_to_watch",
  "completed",
  "on_hold",
  "dropped",
] as const;
export type WatchStatus = (typeof WATCH_STATUSES)[number];

export const STATUS_LABEL: Record<WatchStatus, string> = {
  watching: "Watching",
  plan_to_watch: "Plan to watch",
  completed: "Completed",
  on_hold: "On hold",
  dropped: "Dropped",
};

export type WatchlistItem = {
  id: string;
  animeId: string;
  title: string;
  poster: string | null;
  type: string | null;
  status: WatchStatus;
  createdAt: string;
  updatedAt: string;
};

export type WatchlistResponse = {
  items: WatchlistItem[];
  counts: Record<WatchStatus, number>;
  total: number;
};

export type ContinueItem = {
  animeId: string;
  animeTitle: string | null;
  animePoster: string | null;
  episodeId: string;
  episodeNumber: number | null;
  positionSec: number;
  durationSec: number | null;
  completed: boolean;
  updatedAt: string;
};

export type EpisodeProgress = {
  episodeId: string;
  episodeNumber: number | null;
  positionSec: number;
  durationSec: number | null;
  completed: boolean;
  updatedAt: string;
};

export type CommentAuthor = {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
};

export type CommentData = {
  id: string;
  animeId: string;
  episodeId: string | null;
  parentId: string | null;
  body: string;
  isSpoiler: boolean;
  isDeleted: boolean;
  likeCount: number;
  replyCount: number;
  likedByMe: boolean;
  isMine: boolean;
  createdAt: string;
  editedAt: string | null;
  author: CommentAuthor | null;
};

export type CommentPage = { items: CommentData[]; nextCursor: string | null };
