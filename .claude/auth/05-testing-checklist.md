# Manual test checklist

Written when only type-check, lint, an SSR smoke test and an API end-to-end run had been done. **Click through this once in a real browser.**
Start both servers (see README). Use a throwaway email.

## Guest (logged out), nothing should be blocked
- [ ] Home, search, an anime page and a watch page load and play as before
- [ ] Navbar shows *Sign in* and *Join free*; no console errors about `/me`
- [ ] Anime page: *Add to list* opens the modal with the "save anime" banner
- [ ] Watch page: comments list is visible; composer is replaced by the "Join the conversation" card
- [ ] Clicking Like / Reply opens the modal; `/watchlist` and `/profile` show the sign-in card
- [ ] Episode resume still works from localStorage (play, reload)

## Sign up / sign in
- [ ] Create account: empty/short/invalid fields show inline errors; password meter moves
- [ ] Duplicate email shows the error on the email field
- [ ] After signup the modal closes, toast appears, navbar shows the avatar (initials)
- [ ] Reload: still logged in. Sign out from the menu: back to guest, comments' "You"/liked states clear
- [ ] Wrong password shows "Invalid email or password"
- [ ] Mobile width: modal scrolls, brand panel hidden, tabs usable

## Watchlist
- [ ] Add from anime page -> button shows the status; change status; remove
- [ ] `/watchlist` counts match, tabs filter, status menu works on cards, empty states look right
- [ ] Same anime shows the right state on the watch page button

## Player progress
- [ ] Play an HLS episode ~30 s, pause: *Continue watching* (home + `/watchlist?tab=continue`) shows it with a progress bar
- [ ] Reload the episode: it resumes near where you stopped; open in another browser/profile logged in: same position
- [ ] Watch to >90%: episode turns orange in the grid and disappears from Continue watching
- [ ] Iframe (embed) servers: nothing is saved (expected)

## Comments
- [ ] Post on an episode, appears at top; spoiler toggle blurs it for others (not for you)
- [ ] Reply, reply to a reply (stays one level), expand/collapse replies
- [ ] Like/unlike updates instantly; reload keeps it
- [ ] Edit shows "edited"; delete asks inline, leaves "[deleted]" if it had replies
- [ ] Report dialog sends; reporting your own comment isn't offered
- [ ] 6 comments in a minute -> "Slow down a little" toast, text kept
- [ ] The anime page "Discussion" is separate from episode discussions

## Profile
- [ ] Edit name/bio/avatar link, Save is disabled until something changes, toast on success, navbar avatar updates
- [ ] Taking an existing username shows "That username is taken"
- [ ] Toggle private: `/user/<name>` in a private window shows the lock notice
- [ ] `/user/doesnotexist` shows "User not found"

## Cross-site (before deploying)
- [ ] Frontend on its production domain, API with `AUTH_CROSS_SITE=true` and the right CORS origin: sign in works in Chrome and in Safari
  (Safari should fall back to the bearer token; check `localStorage["naruto-gaming:auth-token"]`)

## Staff panel (needs the API with migration 0002 and at least one Rikudo, see the API's `09` doc)
- [ ] Member: avatar menu has no Moderation/Admin; opening `/mod` or `/admin` shows "Staff only"
- [ ] Guest: `/mod` shows the sign-in prompt
- [ ] Hunter-nin: menu shows **Moderation** only; `/admin` shows "Admins only" with a link back
- [ ] Sennin / Rikudo: both links; header switch link works; rank badge shows in menu and on `/profile`
- [ ] Report a comment and a user from a second account; both show up in `/mod/comments` and `/mod/users`
- [ ] Remove a comment: it shows as removed everywhere, the report moves to the "Removed" tab, an audit entry appears (admin)
- [ ] Mute a member for 1 day: their composer is replaced by the blue banner, posting returns the readable "muted until" message; Unmute restores it
- [ ] Ban a member: they're signed out on their next request; Unban lets them in again
- [ ] A Hunter-nin looking up a Sennin or another Hunter-nin sees read-only with the explanation
- [ ] `/admin/team?u=name`: Sennin can make a Hunter-nin; only Rikudo sees "Make Sennin"; Rikudo rows have no role buttons
- [ ] Demote a Hunter-nin while they're on `/mod`: their next click shows the permission error (live role, not cached)
- [ ] `/admin/audit`: filter chips, "Audit trail" link from a member, load more
