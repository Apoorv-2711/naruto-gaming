# Architecture

## Provider tree (`app/layout.tsx`)

```
<TanstackProvider>            react-query client (staleTime 60 s)
  <NextTopLoader/>
  <ToastProvider>             useToast() -> bottom-centre toasts
    <AuthProvider>            useAuth()  -> session + the sign-in modal
      {children}
```

`AuthProvider` renders `<AuthDialog/>` once for the whole app. Any component opens it with `useAuth().openAuth(mode, reason)`.

## Session

`providers/AuthProvider.tsx`

- On load: `GET /me` through react-query (`["user","me"]`, 5 min stale, no retry). Guest => `data: null` (the API answers 200, not 401).
  Any failure (API offline) is treated as "guest".
- `useAuth()` returns `{ user, isLoading, openAuth, requireAuth, signIn, signUp, signOut, refresh }`.
  `user` is `{ id, email, emailVerified, profile }` (see `types/user.ts`).
- `requireAuth(reason?)` returns `true` if logged in, otherwise opens the modal and returns `false`. Use it to gate actions.

### Cookie first, bearer as fallback

The API sets an HttpOnly session cookie. That is the preferred, safest path, and it is what you get in dev (same *site*: localhost:3000 <-> 3001)
and once both apps share a parent domain.

If the site and API are on different domains (e.g. `*.vercel.app` + another host), Safari/Brave may block that cookie. So after
sign-in/sign-up `settleSession()`:

1. clears any old token, calls `/me` **without** a bearer header (`noBearer: true`);
2. if that returns a user, the cookie works and nothing is stored;
3. otherwise it saves the token returned by the API in `localStorage` (`naruto-gaming:auth-token`) and calls `/me` again with
   `Authorization: Bearer <token>`.

`lib/api-client.ts` attaches that header automatically whenever a token exists. Sign-out clears it.
(Tradeoff: a token in localStorage is readable by any injected script, which is why it's only a fallback.)

### Sign-out / cache hygiene

`signOut()` calls `POST /auth/sign-out`, clears the token, **removes every query whose key starts with `"user"`**, sets `["user","me"]` to `null`,
and invalidates `["comments"]` (so `likedByMe` / `isMine` flip back). Sign-in does the same cleanup before storing the new user.

## API client (`lib/api-client.ts`)

```ts
api<T>(path, { method, body, signal, keepalive, noBearer })   // raw JSON
apiData<T>(path, opts)                                        // unwraps { success, data }
class ApiError extends Error { status: number; code?: string }
```

- Base URL: `NEXT_PUBLIC_API_URL` (already ends in `/api/v1`). Always `credentials: "include"`, `cache: "no-store"`.
- Network failure => `ApiError(status 0, "Can't reach the server…")`.
- Server errors expose the API's `message` (and Better Auth's `code`, e.g. `USER_ALREADY_EXISTS`), which the UI shows directly.
- The existing scraper `actions/*.ts` don't use this client and are untouched.

## Query-key rules (important)

| Prefix | Meaning | Cleared on sign-out |
|---|---|---|
| `["user", ...]` | anything per-user: `me`, `watchlist`, `watchlist-item`, `continue`, `progress` | yes (removed) |
| `["comments", ...]` | comment lists/replies (public, but personalised) | invalidated on sign-in/out |
| `["public-profile", name]` | another person's profile | no |

**Always put per-user data under `"user"`**, otherwise it leaks between accounts on a shared browser after sign-out.
Hooks live in `lib/user-queries.ts` and are `enabled` only when logged in, so guests never fire user requests.

## Data flow examples

- *Add to list:* `WatchlistButton` -> `useSetWatchStatus` -> `PUT /watchlist/:animeId` (sends a title/poster/type snapshot) -> updates
  `["user","watchlist-item",id]` in the cache and invalidates `["user","watchlist"]`.
- *Watch progress:* `ServerProgressSync` (inside `<MediaPlayer>`) -> `PUT /progress` every ~15 s while playing, on pause, on tab hide/close
  (`keepalive`), on episode change -> invalidates `["user","continue"]` and `["user","progress",animeId]`.
  Resume: `ResumePosition` seeks to the server position (any device) and falls back to the old per-browser localStorage value for guests.
- *Comment:* `CommentsSection` -> `POST /comments` -> invalidates `["comments"]`. Likes are optimistic and local to each item, reverted on error.

## SSR note

Account UI is entirely client-side (it depends on cookies for a different origin). Pages that need it are client components; server components
such as `Info.tsx` only embed client islands (`WatchlistButton`, `CommentsSection`).
