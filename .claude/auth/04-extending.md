# Extending it

## Gate a new action behind login
```tsx
const { requireAuth } = useAuth();
function onClick() {
  if (!requireAuth("Sign in to rate this anime.")) return;   // opens the modal with that banner
  doTheThing();
}
```
Never hide the control from guests: show it, and let the click explain why an account is needed.

## Add a new per-user query / mutation (`lib/user-queries.ts`)
1. Key **must** start with `"user"`: `["user", "ratings", animeId]`.
2. `enabled: !!user` (use `useAuth()`), so guests never call it.
3. After a mutation, `setQueryData` for the single item and `invalidateQueries({ queryKey: ["user","ratings"] })` for lists.
4. Call the API with `apiData<T>(path, { method, body })`; errors are `ApiError` with a user-readable `message`.

## Add a social login button (backend first)
1. Enable the provider on the API (see API repo `.claude/auth/04-adding-providers.md`).
2. In `AuthDialog.tsx`, replace the "coming soon" line with a button:
   ```ts
   const { url } = await api<{ url: string }>("/auth/sign-in/social", {
     method: "POST",
     body: { provider: "google", callbackURL: window.location.href },
   });
   window.location.href = url;
   ```
3. After the redirect back, `AuthProvider`'s `/me` query picks up the session automatically (cookie). If you rely on the bearer fallback, read
   the token on return (Better Auth `set-auth-token` header isn't available on redirects, so prefer the cookie route / same parent domain for social login).
4. Update the "Sign-in method" row in `profile/page.tsx` to read the linked accounts.

## Avatar upload
Today `avatarUrl` is pasted as a link. For uploads: add object storage + a signed-upload endpoint to the API, upload from `profile/page.tsx`
(replace the URL field with a file input + preview), then `PATCH /me/profile { avatarUrl }` as now. `UserAvatar` needs no change.

## Password reset / email verification
Needs backend phase 5 (email provider). UI pieces to add: a "Forgot password?" link under the password field in sign-in mode,
a `/reset-password` page that reads the token from the URL and calls Better Auth's reset endpoint, and a verify-email banner in `profile`.

## Show a user's comments / public watchlist on their profile
The API has no endpoint for it yet. Add one (e.g. `GET /users/:username/comments`) and render it in `user/[username]/page.tsx`.

## Moderation UI
Roles are set in the DB (`user.role`). A moderator view needs API endpoints to list/resolve reports first; the delete action on comments already
works for moderators (the "Delete" menu item is currently shown only for your own comments, so extend `CommentItem` once `me` exposes the role).

## Reuse the username check elsewhere
```tsx
<UsernameField value={v} onChange={setV} ignore={currentName} onResult={(r) => setBlocked(isBlocking(r.status))} />
```
`useUsernameCheck(value, { ignore })` returns `{ status, message, suggestions }` if you need a custom UI. Statuses: idle, own, checking, available, taken, reserved, invalid, error
(`error` never blocks: the server decides on save).

## Gotchas
- Don't call `useAuth()` outside `AuthProvider` (it throws). Everything under `app/layout.tsx` is inside it.
- `useSearchParams` pages must be wrapped in `<Suspense>` (see the watchlist page) or `next build` fails.
- Dialogs/menus use Radix; keep `DialogTitle` + `DialogDescription` (can be `sr-only`) for accessibility.
- Posters come from many hosts, so account pages use plain `<img>` (`Poster.tsx`) instead of `next/image` to avoid allow-list errors.
