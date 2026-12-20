# Changelog: `feat/user-auth`

## New files
```
types/user.ts                         shared types (Me, Profile, WatchlistItem, CommentData, …) + status labels
lib/api-client.ts                     fetch wrapper, ApiError, bearer-token store
lib/user-queries.ts                   react-query hooks for watchlist / continue / progress
lib/time.ts                           timeAgo, joinedDate, formatClock
providers/AuthProvider.tsx            session, signIn/signUp/signOut (signUp sends `username`), modal state
providers/ToastProvider.tsx           toasts
components/auth/AuthDialog.tsx        sign in / create account modal
components/auth/AuthField.tsx         icon input with password toggle, `adornment` + `invalid` props
components/auth/UsernameField.tsx     username input with live availability + suggestions
lib/use-username-check.ts             debounced, cancellable, cached availability hook + slugifyUsername
components/auth/UserMenu.tsx          navbar slot (guest buttons / avatar menu)
components/auth/UserAvatar.tsx        avatar with initials fallback
components/auth/SignInPrompt.tsx      "sign in to use this page" card
components/watchlist/WatchlistButton.tsx
components/watchlist/ContinueCard.tsx
components/watchlist/Poster.tsx
components/watchlist/status.tsx
components/ContinueWatching.tsx       home row
components/comments/CommentsSection.tsx
components/comments/CommentItem.tsx
components/comments/Composer.tsx
app/(dashboard)/(routes)/watchlist/page.tsx
app/(dashboard)/(routes)/profile/page.tsx
app/(dashboard)/(routes)/user/[username]/page.tsx
.claude/auth/*                        this documentation
```

## Modified files
```
app/layout.tsx                              wraps the app in ToastProvider + AuthProvider
components/Navbar.tsx                       UserMenu replaces the placeholder avatar; Watchlist link
components/Info.tsx                         WatchlistButton next to "Watch Now"
app/(dashboard)/(routes)/home/page.tsx      <ContinueWatching/>
app/(dashboard)/(routes)/anime/[id]/page.tsx   <CommentsSection/> ("Discussion")
watch/[id]/components/video-section.tsx     compact WatchlistButton in the header
watch/[id]/components/hero-section.tsx      progress map + episode discussion
watch/[id]/components/episodes.tsx          watched / partial-progress styling
watch/[id]/components/video-player.tsx      server resume + ServerProgressSync
```

## Not changed
Scraper `actions/*`, `server/*`, the home page's sample `CommentSection` carousel, `.env` (local edits are yours), dependencies
(no packages were added; uses framer-motion, radix, lucide, react-query already in `package.json`).

## Username availability (follow-up)
Sign-up form gained a username field with the live check; the profile editor's username field uses the same component.
Files: `lib/use-username-check.ts`, `components/auth/UsernameField.tsx` (new); `components/auth/AuthDialog.tsx`, `AuthField.tsx`,
`providers/AuthProvider.tsx`, `app/(dashboard)/(routes)/profile/page.tsx` (modified).

## Staff panel (branch `feat/staff-panel`)
New: `types/staff.ts`, `lib/staff.ts`, `lib/staff-queries.ts`, `components/staff/*` (StaffShell, MemberPanel, MemberLookup, ActionDialog, AuditRow,
RoleBadge, ReportUserDialog, bits), routes `mod/{layout,page,comments,users,members}` and `admin/{layout,page,team,audit}` under `app/(dashboard)/(routes)/`.
Modified: `types/user.ts` (Me role fields), `lib/api-client.ts` (readable MUTED message), `components/auth/UserMenu.tsx` (rank badge + Moderation/Admin links),
`components/comments/CommentsSection.tsx` (muted banner), `components/comments/CommentItem.tsx` (Remove (mod)),
`app/(dashboard)/(routes)/user/[username]/page.tsx` (staff badge, Report, Moderate), `profile/page.tsx` (rank badge).
No packages added. See `07-staff-panel.md`.
