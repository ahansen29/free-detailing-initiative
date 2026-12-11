# CLAUDE.md — Free Detail Guy website

Read this before every session. It holds the plan, the stack and the rules for this repo.

## What this is
The home base for **Free Detail Guy**, a TikTok / YouTube Shorts channel. Anthony is a
US veteran in Buckeye, AZ (Phoenix area). He details cars for free for people who need
it, films it, and posts it.
Signature line: **"Hi, I'm Anthony. I detail cars for free."**

Long-term goal: a 501(c)(3) nonprofit that gives free details to veterans and families
in need, and hires and trains veterans experiencing homelessness and young people who need a fresh start
as detailers (steady pay, benefits and a sense of purpose).

### What visitors can do on the site
1. Understand the mission and Anthony's story
2. Nominate someone (or themselves) for a free detail
3. Watch past free details (episodes)
4. Later: join the free, donation-supported maintenance plan and support the mission

## Stack (keep it simple)
- **React 19 + React Router, built with Vite** (plain JavaScript/JSX, no TypeScript), one CSS file.
  Chosen for a smooth, app-like phone experience (instant page switches, bottom tab bar).
  Keep dependencies to `react`, `react-dom`, `react-router` (+ `vite`, `@vitejs/plugin-react` for the build).
  No UI kits, CSS frameworks or state libraries. `wrangler` is used only through `npx`.
- Hosting: Cloudflare Pages (free), deployed from GitHub on push to `main`.
  Pages build settings: build command `npm run build`, output directory `dist`.
- URL for now: `freedetailguy.pages.dev` (custom domain later).
- Nomination form → Cloudflare Pages Function `functions/api/nominate.js` → D1 database.
- Cloudflare Turnstile on the form for spam protection.
- Local dev: `npm install` once, then `npm run dev` (Vite, live reload, http://localhost:5173).
  To test like production (headers, and the Function once it exists): `npm run preview`
  (builds, then runs `npx wrangler pages dev` on http://localhost:8788).

## Layout
- `index.html` (repo root): the one HTML shell. `src/main.jsx` starts React; `src/App.jsx` lists every URL.
- `src/pages/`: one file per page. `src/components/`: shared pieces (Layout = header, phone tab bar,
  footer; Journey; BeforeAfter; VideoEmbed; EpisodeCards; Pop; Badge; Turnstile).
- `src/lib/`: helpers (`site.js` social links, text-me number + journey stops, `episodes.js`, `nominationRules.js`).
- `src/data/donations.json`: the public money report (total raised + every expense), shown by
  `DonationReport` on `/book` and `/support`. Field notes in `src/lib/donations.js`.
- `src/data/episodes.json`: the episode list; `src/data/photos.json`: the photo gallery. Both are built
  into the site (edit, push, done). Photo files go in `public/images/photos/`.
- `src/styles.css`: the one stylesheet.
- `public/`: copied as-is into the build (`images/`, `_headers`). Episode photos go in `public/images/episodes/`.
- `dist/`: the build output, the only folder served (`pages_build_output_dir`). Git-ignored.
  Repo files like this one are never public.
- `functions/api/nominate.js`: the only server code. `db/schema.sql`: the D1 table.
- Internal links use React Router's `<Link to="/mission">` (instant, no reload). Outside links use `<a>`.
  Cloudflare serves `index.html` for every unknown path, and the router shows the 404 page.
- `public/_headers` sets the Content-Security-Policy. No inline `<script>` and no `style="…"` strings in
  HTML: the CSP blocks them. (React's `style={{…}}` prop is fine.) A new outside service (embed,
  script, image host) must be added there.

## Pages (MVP)
| File (`src/pages/`) | Purpose |
|---|---|
| `Home.jsx` | Hero with signature line, short mission, latest episode embed, buttons "Nominate someone" + "See the details" |
| `Mission.jsx` | Story: military → burnout → finding the joy again → free details + storytelling; simple roadmap to the nonprofit |
| `Nominate.jsx` | Nomination form, with a short privacy notice above it |
| `Gallery.jsx` | Episodes "Free Detail #1, #2…": TikTok / YouTube Shorts embeds + before/after photos, driven by `episodes.json` |
| `Photos.jsx` | Photo gallery: tap a photo to open a full-screen viewer (swipe / arrow keys), driven by `src/data/photos.json` (fields in `src/lib/photos.js`) |
| `Book.jsx` (`/book`, "Plans" in the nav) | One **free** maintenance plan (no tiers, no prices), drop-off only in Buckeye (Anthony does not go to clients), kept going by optional donations; where donations go, sourced research on clean spaces, FAQ. **Pending** (`PLANS_OPEN = false`): shown as "Coming soon", no sign-up. Don't build sign-up or payments until Anthony says so |
| `Support.jsx` | "Coming soon" placeholder |
| `Privacy.jsx` | Plain-English privacy note |

All pages share the same header, nav, phone tab bar and footer, in `src/components/Layout.jsx`
(change it once there). Each page sets its tab title and description with `usePage()`.

## Nomination form
Fields:
- Nominator name (required)
- Nominator email or phone (required, one field)
- Relationship to the car owner: self / other (required)
- Car year / make / model (required)
- Condition 1–10 (required)
- "Why they deserve a free detail" textarea (required)
- Preferred drop-off timing, free text (optional)
- Checkbox: "The car owner agrees to be filmed and featured" (required)
- Checkbox: privacy policy acknowledged (required)
- Photo upload is **out of scope for v1**. Show a note: photos can be texted later.

Stored with `id`, `created_at`, `status` (`new` / `selected` / `done` / `declined`) and all fields.
Validate on **both** the client and the server; the server is the real gate.
On success, show a friendly thank-you message.

## Privacy and safety rules (non-negotiable)
- Nominations hold personal info. **The D1 data is never exposed publicly.** Only the
  Function writes it. There is **no public API to list or read nominations**: the Function
  only accepts `POST`. Anthony reads nominations through the Cloudflare dashboard or
  `wrangler d1 execute`.
- **Never log personal data** (no `console.log` of the request body or of fields). Log only
  generic errors.
- Sanitize and length-limit all input on the server. Use parameterized D1 queries (`.bind()`),
  never string-built SQL. React escapes text for you; never use `dangerouslySetInnerHTML`.
- Secrets (Turnstile secret key) live in Cloudflare environment variables / `.dev.vars`,
  never in the repo. `.dev.vars` is git-ignored.
- The gallery must never show license plates, addresses or full names without consent.
  Blur plates in photos; use first names only, and only with consent.
  Same rules for the Photos page (`photos.json`): blurred plates, no addresses, faces only with consent.
- A short privacy notice sits above the form and links to `/privacy`.

## Design
Source of truth: the **Free Detail Guy design system** (claude.ai artifact
https://claude.ai/artifact/5Uxo8ydmDYRAhNgyC2g62m). Its tokens are copied into the top of
`src/styles.css`; its components are re-built as React components + CSS classes. If the design system changes, update the tokens block to match.

- Phone-first (most visitors come from TikTok). Fast: lazy-load images; videos are tap-to-play
  (`VideoEmbed` shows a thumbnail, the player loads only on tap).
- Phones (< 48rem): bottom tab bar: Home, My story, **Nominate** (big raised pink button in the middle,
  like a "create" button), Videos (`/gallery`), Photos; no top nav, no sideways scroll,
  hover effects only under `@media (hover: hover)`. Computers: sticky header, wider `--wrap`
  (72rem, 84rem at 90rem+), multi-column grids so the layout spreads out.
- Accessible: WCAG AA contrast, full keyboard use, real `<label>`s, alt text, tap targets 44px+.
  Focus ring: 3px `--dusk-ink` with a 2px gap.
- Ground: `--foam` page, `--foam-raised` cards/inputs, `--foam-sunk` bands. The footer is the only
  `--ink` surface. Text is `--ink` / `--ink-muted`.
- Palette: **Desert sunset** (warm sand `--foam`, plum-brown `--ink`). Section tints follow the story: Why = coral,
  portfolio = saguaro, videos = sunset, nominate = dusk.
- **The journey**: five stops, five colors, used through `--stage-1`…`--stage-5` and the `.s1`…`.s5` classes:
  01 Nominate (coral) · 02 Picked (marigold) · 03 Drop-off (dusk) · 04 The Detail (saguaro) · 05 The Reveal (sunset).
  Fill colors are for big shapes and always carry **`--on-fill` (ink) text, never white**. `-ink` shades are for colored
  text on foam. `-soft` tints back sections and cards. Keep `sunset` for The Reveal only.
- **Sticker style**: buttons, cards, inputs and badges get a 2px ink outline and a hard offset ink shadow
  (`--sticker`), rising on hover. No soft shadows, no gradients (except the marigold `.swipe` highlight).
- **Shapes** (one meaning per shape): anything you tap (buttons, nav links, the tab-bar Nominate button) is a
  rounded rectangle (`--radius-md`); cards use `--radius-lg`; inputs use `--radius-sm`; **pills are only for labels**
  (stage badges, photo/video tags, road stops, number chips) and round icon-only buttons (play, slider, photo viewer).
- Fonts (Google Fonts): **Bricolage Grotesque 800** for headlines (`--font-display`),
  **Figtree 400/600/800** for everything else (`--font-sans`). Labels are uppercase with open tracking.
- Logo: the name is the logo (no symbol). `public/images/logo/wordmark-line.svg` in the header,
  `wordmark-line-reversed.svg` on the ink footer, copied byte-for-byte from the design system. Never
  recolor or redraw them; min width 140px. `favicon.svg` is the wordmark's pink sparkle on its own.
  The sticker wordmarks (for social, thumbnails, stickers) live in the design system.
- Motion (`main.jsx` sets `.motion` on `<html>`; `<Pop>` and `<Journey>` use `useInView`): `.pop` elements pop in; the journey road draws and its stops bounce once.
  Each new page fades in. All of it is off with `prefers-reduced-motion`.
- Voice: short sentences, first person, plain words, at most one exclamation point per screen. Lead with
  the person. No hype words, no pity framing, no product brand names. Buttons: verb first, sentence case.
- No emoji in the UI. Respect `prefers-reduced-motion`.
- The money report shows amounts and what they bought, never a donor's or recipient's name, plate or address.
- Research or statistics on the site must link to the real source and say only what the study found.
  Not a 501(c)(3) yet: donations are welcome but must always be described as not tax-deductible (yet).
- Content from Anthony will be short. Use clear, easy-to-find placeholders marked `[EDIT: …]` or `EDIT:`.

## How we work
1. Build in small steps: static pages → Function + D1 → Turnstile.
2. Keep code simple and commented; Anthony maintains the code without help.
3. Give exact commands for D1 setup, schema, local dev and Pages bindings.
4. Don't add frameworks, bundlers or new services without asking.
