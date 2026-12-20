# UI map: what exists and where

## Sign in / create account modal
`components/auth/AuthDialog.tsx` (+ `AuthField.tsx`)

- Two-panel dialog (brand panel hidden on mobile). Brand panel: pulsing orange/pink glows, rotating dashed ring around the logo, headline
  "Your anime. Your list. Your voice." and three perks numbered **01 / 02 / 03** in the same bold white zero-padded style as the Trending list.
- Right panel: animated tab pill (Sign in | Create account, shared `layoutId` highlight), optional **reason banner**, form, "Google & more coming soon" note.
- Fields: display name (signup only), **username (signup only, live availability)**, email, password with show/hide; signup shows a 4-bar strength meter (Weak/Okay/Good/Strong).
- **Username check** (`components/auth/UsernameField.tsx`, `lib/use-username-check.ts`): prefilled from the display name once it's a valid length (until the person edits it).
  While typing: spinner, then a green tick + "@name is available", or red **"This username already exists"** with clickable suggestions ("Try: naruto_fan73 · naruto_fan_29").
  Invalid / reserved names are flagged without a request. Submit is blocked for taken/reserved/invalid names; if someone grabs the name between the check and
  submit, the server's `409 USERNAME_TAKEN` is shown on the same field. The API answers from a Bloom filter (see API repo `08-username-availability.md`).
- Validation (client): name >= 2 chars, valid email, password 8-128. Server errors: duplicate email -> inline on the email field; anything else ->
  red alert above the button. Wrong credentials say "Invalid email or password".
- Success: toast ("Welcome to Naruto Gaming!" / "Welcome back!") and the modal closes. The user stays on the page they were on.
- Open it: `useAuth().openAuth("signin" | "signup", "Optional reason banner")`.

## Navbar
`components/Navbar.tsx`, `components/auth/UserMenu.tsx`

- Guest: text "Sign in" (hidden on very small screens) + orange gradient **Join free** pill.
- Logged in: avatar button (ring on hover) -> dropdown: header with name/@username, **My profile**, **My watchlist**, **Continue watching**, **Sign out**.
- Loading: round skeleton so the bar doesn't jump.
- A **Watchlist** link was added next to Home / Browse (desktop bar and the hamburger sheet).

## Watchlist button
`components/watchlist/WatchlistButton.tsx`

- Anime page hero (next to *Watch Now*, `size="full"`, rounded-full) and the watch page header (`size="compact"`).
- Guest click -> sign-in modal with "Sign in to save anime to your watchlist."
- Logged in: dropdown with Watching / Plan to watch / Completed / On hold / Dropped and Remove. The label shows the current status in orange.
- Titles and posters are sent as a snapshot so the list renders without the scraper.

## Watchlist page
`app/(dashboard)/(routes)/watchlist/page.tsx` (`/watchlist`, `?tab=continue|watching|…`)

- Guest: `SignInPrompt` card. Logged in: header, tabs with counts (All, Continue watching, each status), poster grid.
- Each card: poster, type tag, title, status pill that opens a menu to change status or remove (with toasts). Empty states with a *Browse anime* CTA.
- *Continue watching* tab: wide cards with a progress bar and `mm:ss / mm:ss`, linking straight to `/watch/<episodeId>`.

## Home: Continue watching row
`components/ContinueWatching.tsx` placed under the carousel on `/home`. Renders nothing for guests or when nothing is in progress.

## Player & episode list
`app/(dashboard)/(routes)/watch/[id]/components/`

- `video-player.tsx`: `ResumePosition` (server position first, then localStorage), `ServerProgressSync` (saves to the account; skipped for guests).
- `episodes.tsx`: finished episodes are tinted orange, partially watched ones get a thin gradient bar; a footnote explains the colour.
- `hero-section.tsx`: loads the anime's progress once and renders the episode **discussion** under the anime info.
- Only HLS (`MediaPlayer`) playback can be tracked. Iframe servers (embeds) expose no player events, so no progress is saved for them.

## Comments
`components/comments/` (`CommentsSection`, `CommentItem`, `Composer`)

- Used on the watch page (per episode, title "Episode discussion") and the anime page (title "Discussion").
- Header with **Newest / Top** pills; composer for members, a "Join the conversation" card for guests (they can still read).
- Item: avatar -> profile link, name, relative time (+ "edited"), blurred **spoiler** text with "click to reveal" (your own spoilers are not blurred),
  optimistic **like**, **Reply** (2 levels; replying to a reply attaches to the top-level comment), `…` menu: Edit / Delete (own, inline confirm) or Report (dialog with reasons).
- Deleted comments show "[deleted]" and keep their replies. "Load more comments" and "Show more replies" paginate with cursors.
- Composer: auto-grows, spoiler toggle, counter appears near the 2000-char limit, **Ctrl/Cmd+Enter** sends, Esc cancels replies/edits.
- Rate-limit (429) and other API errors surface as toasts; the typed text is kept.

## Profile
- `/profile` (`profile/page.tsx`): gradient banner, avatar, @username, joined date, stat tiles (total + per status), edit form
  (display name, username with the same live availability check (your own current name counts as fine), bio with counter, avatar link with live preview, public/private switch), account card (email, method, sign out).
  Only changed fields are sent. "Username taken" (409) shows inline. Guests see `SignInPrompt`.
- `/user/[username]` (`user/[username]/page.tsx`): public view (banner, avatar, name, bio, joined). Private profiles show a lock notice; unknown -> "User not found".
  Owner sees an *Edit profile* shortcut.

## Small shared pieces
- `components/auth/UserAvatar.tsx`: picture, or initials on a colour derived from the name (stable per user).
- `components/auth/SignInPrompt.tsx`: full-page "sign in to use this" card.
- `components/watchlist/Poster.tsx`: `<img>` with logo fallback; `ContinueCard.tsx`; `status.tsx` (icons + tone classes per status).
- `providers/ToastProvider.tsx`: `useToast()({ tone: "success"|"error"|"info", title, description? })`, 4 s, max 3 visible.
- `lib/time.ts`: `timeAgo`, `joinedDate`, `formatClock`.
