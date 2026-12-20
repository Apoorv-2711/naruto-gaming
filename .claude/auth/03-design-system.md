# Design language used by the account UI

The goal was to look like the existing site, not like a bolt-on. Reuse these instead of inventing new styles.

## Tokens (already in the app)

| Token | Value | Used for |
|---|---|---|
| Page background | `#0f0f0f` | everything under the dashboard layout |
| Card / panel | `#161616`, `#1a1a1a`, `bg-white/[0.04]` on dark | profile cards, menus, inputs |
| Brand orange | `#f97316` | section headings (e.g. Trending), active tab, focus rings, links |
| Soft orange | `#fdba74` | text on orange tints, icons, "active" labels |
| CTA gradient | `from-[#f97316] to-[#f94f31]` | primary buttons (matches *Watch Now* hover colour) |
| Accent pink | `pink-500` | the watch page's own controls (kept as is) |
| Border | `border-white/10` (hover `/25`) | outlines everywhere |
| Font | Poppins (loaded in `app/layout.tsx`) | all text |

Layout helpers from `globals.css`: `page-container` (max 1440, shared padding), `page-x`.
Section headings follow Trending: `text-2xl font-bold text-[#f97316]`.

## Copy-paste patterns

**Primary button (pill)**
`inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#f97316] to-[#f94f31] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(249,115,22,0.8)] transition hover:brightness-110`

**Secondary / ghost pill**
`inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/10`

**Selected state (tabs, chips, active item)**
`border-[#f97316] bg-[#f97316]/15 text-[#fdba74]` vs idle `border-white/10 text-zinc-300 hover:border-white/25 hover:text-white`

**Text input** (see `AuthField.tsx`)
`h-11 rounded-xl border border-white/10 bg-white/[0.04] text-sm text-white placeholder:text-zinc-600 focus:border-[#f97316]/70 focus:ring-4 focus:ring-[#f97316]/10`; error: `border-red-500/60`.

**Dropdown menu** (`ui/dropdown-menu`)
Content: `rounded-xl border-white/10 bg-[#161616]/95 p-1.5 text-white backdrop-blur`; item: `rounded-lg px-3 py-2 text-sm focus:bg-white/10`; destructive: `text-red-300 focus:bg-red-500/15`.

**Status pills** (`components/watchlist/status.tsx`): emerald = watching, sky = plan, orange = completed, amber = on hold, zinc = dropped.

**Poster card hover**: `hover:-translate-y-1 hover:ring-[#f97316]/60 hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.6)]`, image `group-hover:scale-105`.

**Numbering (from Trending)**: `text-2xl font-bold text-white` with `(i + 1).toString().padStart(2, "0")`. Used for the three perks in the sign-in modal.

**Glow backdrops**: absolutely-positioned `rounded-full bg-[#f97316]/25 blur-3xl` blobs; dotted texture via
`radial-gradient(#fff 1px, transparent 1px)` at `opacity-[0.07]`.

## Motion

framer-motion (already a dependency): spring tab highlight (`layoutId`), soft pulsing glows, list enter/exit on the watchlist grid, toast slide-up.
Keep it subtle: durations 0.15-0.3 s, looping ambient motion only in the modal's brand panel.

## Accessibility

Dialog has a hidden title/description; tabs use `role="tablist"`/`aria-selected`; icon-only buttons have `aria-label`; toasts are `aria-live="polite"`;
form errors use `aria-invalid` + `aria-describedby`; spoilers are `aria-hidden` until revealed.
