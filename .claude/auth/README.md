# Accounts, watchlist, comments & profiles (frontend)

Everything the Next.js app does for user accounts. The backend half (database, endpoints, security) is documented in the API repo:
`../naruto-gaming-api/.claude/auth/` (start with its `03-api-reference.md`).

Branches: `feat/user-auth` (accounts UI), `feat/staff-panel` (moderation + admin).

| File | What's in it |
|---|---|
| [01-architecture.md](01-architecture.md) | Provider tree, session flow, cookie vs bearer fallback, API client, query-key rules |
| [02-ui-map.md](02-ui-map.md) | Every feature: where it shows up, which files own it, how it behaves |
| [03-design-system.md](03-design-system.md) | The visual language we matched (colours, buttons, inputs, pills, numbering) with copy-paste classes |
| [04-extending.md](04-extending.md) | Recipes: gate a new action, add a provider button, add a user query, avatar upload, etc. |
| [05-testing-checklist.md](05-testing-checklist.md) | Manual click-through to run before shipping (this was not browser-tested when written) |
| [06-changelog.md](06-changelog.md) | Files added / changed by the feature |
| [07-staff-panel.md](07-staff-panel.md) | `/mod` and `/admin`: moderation queues, member actions, roles, audit log, and where staff features appear on the site |

## Golden rule

**Guests lose nothing.** Browsing, searching and streaming never require an account. Only *write* actions (add to list, like, comment, reply,
edit profile) ask for a login, and they do it with the sign-in modal plus a one-line reason, not a redirect.
Reading comments is public.

## Run it locally

| Service | Port | Needs |
|---|---|---|
| API `naruto-gaming-api` | 3000 | `.env`: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, `NARUTO_GAMING_API_CORS_ALLOWED_ORIGINS=http://localhost:3001,http://localhost:3000` |
| Frontend (this repo) | 3001 | `.env`: `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1` |

```bash
# API repo
yarn db:migrate && yarn dev
# this repo
npm run dev -- -p 3001
```

If the API is down or has no `DATABASE_URL`, the site still works: `/me` fails, the session query resolves to "guest", and the account UI
simply offers sign-in (which will show a connection error). Nothing else breaks.

## Status

- [x] Sign in / create account (email + password), sign out
- [x] Navbar user menu, profile page, public profile page
- [x] Watchlist (add / change status / remove), watchlist page, continue watching
- [x] Resume + progress sync from the player, watched-episode markers
- [x] Comments (anime page + per-episode), replies, likes, edit, delete, report, spoilers
- [ ] Social login buttons (Google etc.): backend is ready, see `04-extending.md`
- [ ] Email verification / password reset UI (needs backend phase 5)
- [ ] Avatar upload, moderation UI, notifications
