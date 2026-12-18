# alexlorton.com: "The Study" redesign, handoff to Claude Code

This folder holds everything from the design phase (done in Claude's design canvas) that you need to build the new home page and admin into the existing site repo, `alorton27/alexlorton-site` (Next.js app in `mysite/`).

**The approved design is "Photo-real · modern study v2".** The pixel and open-world-game versions were explorations only. Don't build them.

---

## 1. What's in this folder

| Path | What it is |
|---|---|
| `design/screenshots/` | Approved look: `study-desktop.png`, `study-phone.png`, `admin-desktop.png`, `admin-phone.png` |
| `design/canvas-source/*.dc.html` | The working prototypes from the design canvas. They're in the canvas's own component format (`<x-dc>`, `{{holes}}`, a `DCLogic` class) and need its runtime, so **read them as a spec, don't ship them**. The markup, inline styles and the `renderVals()` logic are the source of truth for layout, copy and behavior. |
| `scene/study-scene.svg` | The whole room as one standalone 1440×900 SVG (lamp on, night, nothing hovered). Open it in a browser. The pennant, headshot, game photo and laptop-screen text are **not** in the SVG on purpose: they're overlays layered on top (positions in `hotspots.json`), so the photos stay swappable and the laptop text stays editable. |
| `scene/study-scene.template.svg` | The same SVG with its dynamic hooks left in as `{{tokens}}` (list in §4). Port this into a React component. |
| `scene/hotspots.json` | Every clickable area, glow-dot position, image overlay and live-text overlay, in scene pixels |
| `content/site-content.json` | The complete default content model (every pop-out, plus the home intro card). This is the CMS seed. |
| `assets/` | `pennant.png` (cut-out, transparent), `headshot-360.jpg`, `ohio-state-photo-480.jpg`; `originals/` has the full-size uploads, including the notebook reference photo |
| `source/generators/` | The Python scripts that generated the prototypes (`photoreal_v3.py` = desktop study, `study_mobile.py`, `admin.py`, `admin_mobile.py`, shared `common.py`). Use them only to look up exact values. |

---

## 2. What the existing repo already has (and what to reuse)

Looked at `main` @ `4e5beee` (Feb 9 2026):

- **Next.js 15 App Router + Tailwind 4**, `@vercel/analytics`, so it's presumably deployed on **Vercel**.
- **Auth:** `next-auth` credentials provider in `lib/authOptions.ts`, checked against the `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars. `middleware.ts` protects `/dashboard/*`, and the login page is `/login`. **Reuse this for the new admin.** One recommended improvement: store a bcrypt hash (`ADMIN_PASSWORD_HASH`) instead of the plain password, and add basic rate limiting on sign-in.
- **Contact:** `app/api/contact/route.ts` sends mail through Gmail with nodemailer (`GMAIL_USER`, `GMAIL_APP_PASSWORD`, `TO_EMAIL`). Point the study's "Get in touch" form at it. Note that the route currently requires firstName/lastName/subject, while the new form has Name / Email / Message only, so adapt one side.
- **Blog:** `lib/substack.ts` reads `SUBSTACK_FEED_URL`. The Blog pop-out's list should be the latest 3 posts from this feed (with a manual override in the admin).
- **Projects ("The Lab"):** `/fun/timer`, `/fun/game`, `/fun/whiteboard`, `/fun/pizza-party`, `/fun/relax` already exist. The Projects pop-out rows should link to these.
- Existing pages `/about`, `/blog`, `/projects`, `/contact`, `/dashboard/*` stay. "Browse as a list" on the home page should go to a plain, accessible list version of the same content (new `/list`, or `/about`).

---

## 3. Build plan

**Phase 1: Home page (desktop)**
1. `components/study/StudyScene.tsx`: inline the template SVG as JSX (or `dangerouslySetInnerHTML` from a build-time import), replacing the tokens with props. Keep the SVG's `viewBox="0 0 1440 900"` and scale the whole scene to the viewport (`width:100%; aspect-ratio:16/10`, or cover-fit with a minimum height). All overlays (photos, laptop text, hotspot buttons) live in the same scaled box, positioned in scene pixels from `hotspots.json`.
2. Hotspots are real `<button>`s with `aria-label` (and an `<a>` for the YouTube frame), keyboard-focusable, with a pulsing glow dot plus a hover/focus tag. Hovering also brightens that object group (`class="obj on"` → CSS filter).
3. Pop-out panel: right-side frosted sheet (480px) on desktop, as in `study-desktop.dc.html` (`panel()` markup). It needs to support stats, rows, sections (reading list), the contact form, a CTA link, and, for "Hi, I'm Alex", the Day | Night switch.
4. Intro card (bottom-left glass card) and the "Lights off" hint.

**Phase 2: Phone layout (≤ 768px)**, per `study-phone.dc.html`:
- The header has the name and a lamp toggle.
- The scene is shown 400px tall (scale 0.444) in a horizontally swipeable strip, initially scrolled about 150px to centre the desk. Glow dots are drawn larger, and there are no hover tags.
- The intro, an "In the study" list of every pop-out (labels come from content kickers), and a footer with an "Admin" link.
- Pop-outs become bottom sheets (max-height 88%).

**Phase 3: Content storage + admin**
- **Storage (recommended: Supabase, which is already connected to Alex's Claude):** a single table `site_content (id text primary key, data jsonb not null, updated_at timestamptz default now())` with one row, `id='study'`, seeded from `content/site-content.json`.
  - Enable RLS: allow public `select`; no public writes.
  - Writes go only through a Next.js route handler (`POST /api/site-content`) that checks the NextAuth session server-side and uses the Supabase service-role key (server only, never shipped to the client).
- **Reads:** the home page fetches the row server-side, cached with `unstable_cache`/`fetch` tags (`site-content`). On save, call `revalidateTag('site-content')` so the live site updates within seconds.
- **Admin UI:** build at `/dashboard/study` (already protected by `middleware.ts`), per `admin-desktop.dc.html` / `admin-phone.dc.html`:
  - Sidebar of sections showing where each opens from. A dot marks unsaved sections.
  - Text fields (heading, title, intro), highlights (add/remove), list items (edit, ↑/↓ reorder, remove, add), book lists (rename list, add/reorder/remove books), and button label + link.
  - A live preview pane. Status chip, Discard, "Save and publish".
  - On phones: section list → editor with Edit | Preview tabs and a sticky Publish bar.
- **Entry points:** the lock on the bottom filing-cabinet drawer (hidden door, no glow dot; aria-label "Admin sign-in"). The phone footer also has an "Admin" link. Both go to `/login?callbackUrl=/dashboard/study`. Restyle `/login` to match the admin sign-in design.
- Optional later: image uploads (headshot, game photo) to Supabase Storage.

**Phase 4: Polish and launch.** See §6 (staging) and §7 (checklist).

---

## 4. Scene tokens and behaviors

Tokens in `study-scene.template.svg`:

| Token | Meaning |
|---|---|
| `{{h.<id>}}` | Inside `class="obj {{h.<id>}}"`: becomes `on` while that hotspot is hovered or focused (CSS: `.obj.on{filter:brightness(1.22) drop-shadow(0 0 14px rgba(255,210,150,.55))}`) |
| `{{lampOn}}` / `{{lampOff}}` | 1/0 opacities for the warm lamp light layers and the night-dim layer (`transition: opacity .5s`). The dim layer uses a mask so the window, laptop screen and city stay bright. |
| `{{dayOn}}` | 1 shows the daytime skyline layer inside the window. 0 shows night. |

Hotspot ids: `about` (window), `career` (laptop), `education` (Wharton diploma), `running` (bib + medals), `buckeyes` (pennant), `life` (kids' drawing), `writing` (Blog notebook), `books` (reading-list shelf row), `lab` (filing cabinet = Projects), `contact` (inbox tray), `lamp` (toggles the lights; doesn't open a panel).

Behaviors:
- **Lamp:** clicking toggles lights on/off. Off: the room dims, the pennant image goes to brightness 0.42, the headshot and game photo get a dark multiply overlay, and the "Lights off. Try the lamp." hint shows.
- **Day / Night outside the window:** the initial value comes from the real time in New York. The rough sunrise/sunset table by month is in `study-desktop.dc.html` (`nycDay()`). If `Intl` fails, pick at random. The Day | Night switch is in the "Hi, I'm Alex" pop-out.
- **Laptop screen** is live text: `career.kicker` in caps, then the first 5 `career.rows`, then a "Download résumé" pill. It must reflect admin edits.
- **Game photo frame** opens https://www.youtube.com/watch?v=J9yLHd52u2g in a new tab.
- **Reduced motion:** honor `prefers-reduced-motion` (no pulsing dots, no steam animation, no sheet slide).
- **Fonts:** Newsreader (headings), Inter (UI), Caveat (the kids' drawing caption). Use `next/font/google`.

---

## 5. Content model (`content/site-content.json`)

```
{
  home:   { kicker, title, intro },
  <id>:   { kicker, title, intro, accent, glow,
            stats:    [{ v, k }],
            rows:     [{ a, b }],
            sections: [{ h, rows: [{ a, b }] }],   // books only
            cta, ctaUrl }
}
```
Add an optional `href` on rows (Projects rows → `/fun/...`, Blog rows → post URLs). Sections: about, career, education, running, buckeyes, life, writing, books, lab, contact.

**Placeholders still to fill** (they're in brackets in the JSON): reading lists (titles/authors), latest run / weekly miles / next race (Strava), Ohio State record / next game, crossword time / streak, blog post titles (or pull them from Substack), the résumé PDF link, the Strava link. The live-data items (Strava, Ohio State schedule) can stay manual at launch.

---

## 6. Staging, then go live

alexlorton.com is live today (Next.js, likely on Vercel). Don't replace it until the new site is ready:
1. Work on a branch, e.g. `study-redesign`. Every push gets a Vercel preview URL automatically.
2. For a stable review address, add the domain **`beta.alexlorton.com`** in Vercel and assign it to the `study-redesign` branch. In DNS, add a `CNAME beta → cname.vercel-dns.com`.
3. Keep beta out of search engines (`X-Robots-Tag: noindex` header or `robots` metadata on non-production), and put it behind Vercel Deployment Protection or a simple password.
4. Use a separate Supabase row (`id='study-beta'`) or project for staging content, so testing edits never touch production.
5. Launch: merge to `main`. Production stays on alexlorton.com with no DNS change. Optionally keep the old home at `/classic` for a while.

---

## 7. Launch checklist

- [ ] Scene matches `design/screenshots/study-desktop.png` at 1440×900 and scales cleanly from 1024 to 1920+ wide
- [ ] Phone layout matches `study-phone.png`; every pop-out is reachable from the "In the study" list
- [ ] All hotspots keyboard-reachable with visible focus; panels close with Esc and return focus
- [ ] Lamp on/off and Day/Night both work; reduced-motion respected
- [ ] Admin: sign-in required; edit, reorder, add and remove all work; publish updates the live home page; discard works; a failed save surfaces an error
- [ ] Contact form sends through the existing Gmail route; the honeypot is kept
- [ ] No secrets in the client bundle (Supabase service key server-only)
- [ ] Lighthouse: performance ≥ 85, accessibility ≥ 95 on the home page
- [ ] Image rights confirmed for the Ohio State game photo (it looks like a press photo)

---

## 8. Prompt to start Claude Code with

> Read `design-handoff/HANDOFF.md` and the files it references. We're rebuilding the home page of this Next.js site (`mysite/`) as the interactive "Study" scene, plus an admin at `/dashboard/study` backed by Supabase. Start on a new branch `study-redesign`. Begin with Phase 1: port `scene/study-scene.template.svg` into a `StudyScene` React component with the hotspots from `scene/hotspots.json` and the pop-out panel, reading content from `content/site-content.json` for now. Match `design/screenshots/study-desktop.png`. Show me the result before moving to Phase 2.
