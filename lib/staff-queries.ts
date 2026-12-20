"use client";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiData, ApiError } from "@/lib/api-client";
import { useAuth } from "@/providers/AuthProvider";
import { hasPermission } from "@/lib/staff";
import type { Permission } from "@/types/user";
import type {
  AuditEntry,
  CommentReportRow,
  Paged,
  RoleLadder,
  StaffMember,
  UserReportRow,
} from "@/types/staff";

// Everything starts with ["user","staff"] so sign-out clears it (see AuthProvider).
const K = ["user", "staff"] as const;

/** Only fire when the account really has the permission (the API enforces it anyway). */
function useCan(perm: Permission) {
  const { user } = useAuth();
  return hasPermission(user, perm);
}

export function useCommentReports(status: "open" | "reviewed" | "dismissed") {
  const enabled = useCan("reports:view");
  return useInfiniteQuery({
    queryKey: [...K, "comment-reports", status],
    enabled,
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      apiData<Paged<CommentReportRow>>(
        `/staff/reports/comments?status=${status}&limit=15${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ""}`
      ),
    getNextPageParam: (l) => l.nextCursor ?? undefined,
    staleTime: 15_000,
  });
}

export function useUserReports(status: "open" | "actioned" | "dismissed") {
  const enabled = useCan("reports:view");
  return useInfiniteQuery({
    queryKey: [...K, "user-reports", status],
    enabled,
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      apiData<Paged<UserReportRow>>(
        `/staff/reports/users?status=${status}&limit=15${pageParam ? `&cursor=${encodeURIComponent(pageParam)}` : ""}`
      ),
    getNextPageParam: (l) => l.nextCursor ?? undefined,
    staleTime: 15_000,
  });
}

export function useStaffMember(username: string | null) {
  const enabled = useCan("users:inspect") && !!username;
  return useQuery({
    queryKey: [...K, "member", username?.toLowerCase()],
    enabled,
    queryFn: () => apiData<StaffMember>(`/staff/users/${encodeURIComponent(username!)}`),
    retry: (n, e) => !(e instanceof ApiError && [403, 404].includes(e.status)) && n < 2,
    staleTime: 10_000,
  });
}

export function useAuditLog(action: string, target: string) {
  const enabled = useCan("audit:view");
  return useInfiniteQuery({
    queryKey: [...K, "audit", action, target],
    enabled,
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const qs = new URLSearchParams({ limit: "25" });
      if (action) qs.set("action", action);
      if (target) qs.set("target", target);
      if (pageParam) qs.set("cursor", pageParam);
      return apiData<Paged<AuditEntry>>(`/staff/audit-log?${qs}`);
    },
    getNextPageParam: (l) => l.nextCursor ?? undefined,
    staleTime: 15_000,
  });
}

export function useRoleLadder() {
  const enabled = useCan("reports:view");
  return useQuery({
    queryKey: [...K, "roles"],
    enabled,
    queryFn: () => apiData<RoleLadder>("/staff/roles"),
    staleTime: 5 * 60_000,
  });
}

/**
 * One mutation for every staff POST (resolve report, warn, mute, ban, role...).
 * Refreshes the queues, member records and the public profile afterwards.
 */
export function useStaffAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ path, body }: { path: string; body?: unknown }) =>
      apiData<unknown>(`/staff${path}`, { method: "POST", body: body ?? {} }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: K });
      qc.invalidateQueries({ queryKey: ["public-profile"] });
      qc.invalidateQueries({ queryKey: ["comments"] });
    },
  });
}
