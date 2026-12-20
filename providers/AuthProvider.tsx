"use client";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiData, ApiError, tokenStore } from "@/lib/api-client";
import type { Me } from "@/types/user";
import AuthDialog, { type AuthMode } from "@/components/auth/AuthDialog";

/**
 * Everything user-specific lives under the ["user", ...] query-key prefix so it can be
 * cleared in one go on sign-out. Guests never trigger any of those queries.
 */
export const ME_KEY = ["user", "me"] as const;

type AuthContextValue = {
  user: Me | null;
  isLoading: boolean;
  /** Open the login/signup modal. `reason` is shown as a banner ("Sign in to comment"). */
  openAuth: (mode?: AuthMode, reason?: string) => void;
  /** Returns true when logged in; otherwise opens the modal and returns false. */
  requireAuth: (reason?: string) => boolean;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: { name: string; email: string; password: string; username?: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<unknown>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthResponse = { token?: string };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const [dialog, setDialog] = useState<{ open: boolean; mode: AuthMode; reason?: string }>({
    open: false,
    mode: "signin",
  });

  const meQuery = useQuery({
    queryKey: ME_KEY,
    queryFn: () => apiData<Me | null>("/me"),
    staleTime: 5 * 60 * 1000,
    retry: false,
    // API down / not configured: behave like a guest instead of breaking the site
    throwOnError: false,
  });
  const user = meQuery.data ?? null;

  /**
   * After login/signup: if the cookie session works, great. If the browser blocked the
   * cookie (third-party cookie blocking), keep the bearer token as a fallback.
   */
  const settleSession = useCallback(
    async (res: AuthResponse) => {
      tokenStore.clear();
      let me = await apiData<Me | null>("/me", { noBearer: true });
      if (!me && res.token) {
        tokenStore.set(res.token);
        me = await apiData<Me | null>("/me");
      }
      if (!me) throw new ApiError("Signed in, but the session could not be started.", 0);
      // drop anything cached for a previous (guest) state, then store the user
      qc.removeQueries({ predicate: (q) => q.queryKey[0] === "user" });
      qc.setQueryData(ME_KEY, me);
      qc.invalidateQueries({ queryKey: ["comments"] }); // likedByMe / isMine change
    },
    [qc]
  );

  const signIn = useCallback<AuthContextValue["signIn"]>(
    async ({ email, password }) => {
      const res = await api<AuthResponse>("/auth/sign-in/email", {
        method: "POST",
        body: { email, password },
        noBearer: true,
      });
      await settleSession(res);
    },
    [settleSession]
  );

  const signUp = useCallback<AuthContextValue["signUp"]>(
    async ({ name, email, password, username }) => {
      const res = await api<AuthResponse>("/auth/sign-up/email", {
        method: "POST",
        body: { name, email, password, ...(username ? { username } : {}) },
        noBearer: true,
      });
      await settleSession(res);
    },
    [settleSession]
  );

  const signOut = useCallback(async () => {
    try {
      await api("/auth/sign-out", { method: "POST", body: {} });
    } catch {
      /* already signed out server-side: still clear locally */
    }
    tokenStore.clear();
    qc.removeQueries({ predicate: (q) => q.queryKey[0] === "user" });
    qc.setQueryData(ME_KEY, null);
    qc.invalidateQueries({ queryKey: ["comments"] });
  }, [qc]);

  const openAuth = useCallback<AuthContextValue["openAuth"]>((mode = "signin", reason) => {
    setDialog({ open: true, mode, reason });
  }, []);

  const requireAuth = useCallback<AuthContextValue["requireAuth"]>(
    (reason) => {
      if (user) return true;
      setDialog({ open: true, mode: "signin", reason });
      return false;
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: meQuery.isPending,
      openAuth,
      requireAuth,
      signIn,
      signUp,
      signOut,
      refresh: () => meQuery.refetch(),
    }),
    [user, meQuery, openAuth, requireAuth, signIn, signUp, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthDialog
        open={dialog.open}
        mode={dialog.mode}
        reason={dialog.reason}
        onModeChange={(mode) => setDialog((d) => ({ ...d, mode }))}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
