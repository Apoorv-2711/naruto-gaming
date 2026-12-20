# Staff panel: moderation (`/mod`) and admin (`/admin`)

Frontend for backend Phase 5 (roles & moderation). Backend rules and the full endpoint list:
`../naruto-gaming-api/.claude/auth/09-roles-and-moderation.md`. Branch: `feat/staff-panel`.

## Two areas, two routes

| Area | Route | Who sees it | Purpose |
|---|---|---|---|
| **Moderation** | `/mod` | Hunter-nin, Sennin, Rikudo (permission `reports:view`) | Report queues, warn / mute, member lookup |
| **Admin** | `/admin` | Sennin, Rikudo (permission `audit:view`) | Appoint moderators, ban / unban, audit log |

Admins can open both (the header has a switch link). Moderators who open `/admin` get a friendly "Admins only" page with a link back to `/mod`.
Guests get the normal sign-in prompt, members get "Staff only".

> **The guard only decides what to show.** Every action is re-checked by the API against the live role in the database, so hiding a page is a courtesy, not security.

## Pages

| Route | File | What it does |
|---|---|---|
| `/mod` | `app/(dashboard)/(routes)/mod/page.tsx` | Open-report counts (cards numbered 01/02, Trending style), member lookup, "Your access" permission chips |
| `/mod/comments` | `mod/comments/page.tsx` | Reported comments grouped per comment: count, reasons, the text, author + rank. **Dismiss** or **Remove comment** (optional note). Tabs: Open / Removed / Dismissed. Load more (cursor) |
| `/mod/users` | `mod/users/page.tsx` | Reported members grouped per person. **Dismiss / Warn / Mute / Ban** in one step (buttons appear only if your rank outranks them and you hold the permission) |
| `/mod/members?u=name` | `mod/members/page.tsx` | Look up a member: `MemberPanel` |
| `/admin` | `admin/page.tsx` | Shortcuts, the rank ladder (Rikudo > Sennin > Hunter-nin > Member), last 6 audit entries |
| `/admin/team?u=name` | `admin/team/page.tsx` | Same `MemberPanel`, used to appoint / remove Hunter-nin (Sennin+) and Sennin (Rikudo only) |
| `/admin/audit` | `admin/audit/page.tsx` | Full audit log, filter chips by action, `?target=<id>` for one account, load more |

`MemberPanel` (`components/staff/MemberPanel.tsx`): header with rank + Banned/Muted chips + open-report counts; Warn / Mute-Unmute / Ban-Unban; Role card;
sanction history; link to that account's audit trail. If you don't outrank the person (or it's yourself) the actions are hidden and it says why.
Rikudo can never be changed here (the API refuses it too).

## Everywhere else on the site

| Where | Change |
|---|---|
| Navbar avatar menu | Rank badge next to your name; **Moderation** link (reports:view) and **Admin** link (audit:view) |
| `/user/[username]` | Staff badge next to the name; **Report** button on other people's profiles (`ReportUserDialog`); **Moderate** shortcut for staff |
| `/profile` | Your own rank badge |
| Comments | If a moderator muted you: a blue "Commenting is paused until ..." banner replaces the composer. Staff get **Remove (mod)** in the "..." menu of other people's comments |
| API errors | `code: "MUTED"` is turned into a readable local time inside `lib/api-client.ts`, so every toast that shows `e.message` is already friendly |

## Files

```
types/user.ts                 Me gains role, roleLabel, isStaff, permissions[], mutedUntil; Role + Permission unions
types/staff.ts                report rows, StaffMember, Sanction, AuditEntry, RoleLadder
lib/staff.ts                  ROLE_META (labels, chip colours), hasPermission/canModerate/canAdmin, RANK, audit labels
lib/staff-queries.ts          react-query hooks + one useStaffAction mutation (keys start ["user","staff"], cleared on sign-out)
components/staff/StaffShell.tsx      guard + header + nav (shared by /mod and /admin via each layout.tsx)
components/staff/MemberPanel.tsx     record + actions + role changes + history
components/staff/MemberLookup.tsx    username box -> ?u=
components/staff/ActionDialog.tsx    one confirm dialog: reason (required / optional / none), mute length chips
components/staff/AuditRow.tsx, RoleBadge.tsx, ReportUserDialog.tsx, bits.tsx (tabs, empty/error states, load more, reason chips)
app/(dashboard)/(routes)/mod/*, admin/*   the pages (layout.tsx sets noindex metadata)
```

## Rank colours

Hunter-nin sky, Sennin brand orange, Rikudo fuchsia, Member grey (`ROLE_META` in `lib/staff.ts`). Banned = red, Muted = sky, Warn = amber.
Everything else reuses the existing tokens (see `03-design-system.md`).

## Not built yet

- A **staff roster** ("list everyone who is a Hunter-nin") - the API has no list endpoint; roles are managed by looking a person up.
- Staff badge on **comment authors** (the comment payload has no role yet).
- Report counts in the navbar (a red dot for open reports) - needs a cheap count endpoint.
- Level tags (Shinobi / Jonin / ANBU / Hokage) are Phase 6 and deliberately don't share names with staff ranks.
