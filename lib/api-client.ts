/**
 * Thin client for naruto-gaming-api user features (auth, watchlist, comments).
 *
 * Auth works with an HttpOnly session cookie (preferred). Some browsers block
 * third-party cookies when the site and API are on different domains; for those
 * we fall back to a bearer token kept in localStorage (see AuthProvider).
 * The scraper actions in /actions are separate and unaffected.
 */

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const TOKEN_KEY = "naruto-gaming:auth-token";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage blocked */
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* storage blocked */
    }
  },
};

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** keep the request alive while the page unloads (progress saves) */
  keepalive?: boolean;
  /** never attach the bearer token (used to probe whether cookies work) */
  noBearer?: boolean;
};

export async function api<T = unknown>(path: string, opts: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const token = opts.noBearer ? null : tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: opts.method ?? "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      credentials: "include",
      cache: "no-store",
      signal: opts.signal,
      keepalive: opts.keepalive,
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  if (!res.ok) {
    // muted by a moderator: show a readable local time instead of the raw ISO string
    const message =
      json?.code === "MUTED" && json?.mutedUntil
        ? `You're muted until ${new Date(json.mutedUntil).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}, so you can't comment right now.`
        : json?.message || `Request failed (${res.status})`;
    throw new ApiError(message, res.status, json?.code);
  }
  return json as T;
}

/** For endpoints shaped { success, data }. */
export async function apiData<T>(path: string, opts?: Options): Promise<T> {
  const json = await api<{ data: T }>(path, opts);
  return json.data;
}
