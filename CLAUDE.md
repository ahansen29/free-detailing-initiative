# CLAUDE.md — Free Detail Guy website

Read this before every session. It holds the plan, the stack and the rules for this repo.

## What this is
The home base for **Free Detail Guy**, a TikTok / YouTube Shorts channel. Anthony is a
US veteran in Buckeye, AZ (Phoenix area). He details cars for free for people who need
it, films it, and posts it.
Signature line: **"Hi, I'm Anthony. I detail cars for free."**

Long-term goal: a 501(c)(3) nonprofit that gives free details to veterans and families
in need, and hires and trains veterans and people experiencing homelessness as detailers.

### What visitors can do on the site
1. Understand the mission and Anthony's story
2. Nominate someone (or themselves) for a free detail
3. Watch past free details (episodes)
4. Later: book paid maintenance plans and support the mission

## Stack (keep it simple)
- Plain HTML, CSS and vanilla JS. **No framework, no build step, no npm dependencies
  in the site itself.** `wrangler` is used only through `npx` for local dev.
- Hosting: Cloudflare Pages (free), deployed from GitHub on push to `main`.
- URL for now: `freedetailguy.pages.dev` (custom domain later).
- Nomination form → Cloudflare Pages Function `functions/api/nominate.js` → D1 database.
- Cloudflare Turnstile on the form for spam protection.
- Local dev: `npx wrangler pages dev`.

## Layout
- `public/`: everything the browser gets (HTML, `css/`, `js/`, `data/episodes.json`, `images/`, `_headers`).
  Only this folder is served (`pages_build_output_dir` in `wrangler.toml`), so repo files like this
  one are never public.
- `functions/api/nominate.js`: the only server code. `db/schema.sql`: the D1 table.
- Links use pretty URLs (`/mission`, not `/mission.html`); Pages serves both.
- `public/_headers` sets the Content-Security-Policy. No inline `<script>` or `style=""` attributes:
  the CSP blocks them. A new outside service (embed, script) must be added there.

## Pages (MVP)
| File | Purpose |
|---|---|
| `index.html` | Hero with signature line, short mission, latest episode embed, buttons "Nominate someone" + "See the details" |
| `mission.html` | Story: military → burnout → finding the joy again → free details + storytelling; simple roadmap to the nonprofit |
| `nominate.html` | Nomination form, with a short privacy notice above it |
| `gallery.html` | Episodes "Free Detail #1, #2…": TikTok / YouTube Shorts embeds + before/after photos, driven by `episodes.json` |
| `book.html`, `support.html` | "Coming soon" placeholders |
| `privacy.html` | Plain-English privacy note |

All pages share the same header, nav and footer. With no build step, the header and
footer markup is copied into each page; when you change it, change it in every page.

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
  never string-built SQL. Escape anything rendered into HTML; prefer `textContent` over `innerHTML`.
- Secrets (Turnstile secret key) live in Cloudflare environment variables / `.dev.vars`,
  never in the repo. `.dev.vars` is git-ignored.
- The gallery must never show license plates, addresses or full names without consent.
  Blur plates in photos; use first names only, and only with consent.
- A short privacy notice sits above the form and links to `privacy.html`.

## Design
Source of truth: the **Free Detail Guy design system** (claude.ai artifact
https://claude.ai/artifact/5Uxo8ydmDYRAhNgyC2g62m). Its tokens are copied into the top of
`public/css/styles.css`; its React components are re-built there as plain HTML/CSS classes
(no React on the site). If the design system changes, update the tokens block to match.

- Phone-first (most visitors come from TikTok). Fast: lazy-load embeds and images.
- Accessible: WCAG AA contrast, full keyboard use, real `<label>`s, alt text, tap targets 44px+.
  Focus ring: 3px `--sky-ink` with a 2px gap.
- Ground: `--foam` page, `--foam-raised` cards/inputs, `--foam-sunk` bands. The footer is the only
  `--ink` surface. Text is `--ink` / `--ink-muted`.
- **The journey**: five stops, five colors, used through `--stage-1`…`--stage-5` and the `.s1`…`.s5` classes:
  01 Nominate (bubblegum) · 02 Picked (sunshine) · 03 Drop-off (sky) · 04 The Detail (mint) · 05 The Reveal (grape).
  Fill colors are for big shapes and always carry **ink text, never white**. `-ink` shades are for colored
  text on foam. `-soft` tints back sections and cards. Keep `grape` for The Reveal only.
- **Sticker style**: buttons, cards, inputs and badges get a 2px ink outline and a hard offset ink shadow
  (`--sticker`), rising on hover. No soft shadows, no gradients (except the sunshine `.swipe` highlight).
- Fonts (Google Fonts): **Bricolage Grotesque 800** for headlines (`--font-display`),
  **Figtree 400/600/800** for everything else (`--font-sans`). Labels are uppercase with open tracking.
- Logo: the name is the logo (no symbol). `public/images/logo/wordmark-line.svg` in the header,
  `wordmark-line-reversed.svg` on the ink footer, copied byte-for-byte from the design system. Never
  recolor or redraw them; min width 140px. `favicon.svg` is the wordmark's pink sparkle on its own.
  The sticker wordmarks (for social, thumbnails, stickers) live in the design system.
- Motion (`js/motion.js`): `.pop` elements pop in; the journey road draws and its stops bounce once.
  All of it is off with `prefers-reduced-motion`, and nothing is hidden without JavaScript.
- Voice: short sentences, first person, plain words, at most one exclamation point per screen. Lead with
  the person. No hype words, no pity framing, no product brand names. Buttons: verb first, sentence case.
- No emoji in the UI. Respect `prefers-reduced-motion`.
- Content from Anthony will be short. Use clear, easy-to-find placeholders marked `[EDIT: …]` or `EDIT:`.

## How we work
1. Build in small steps: static pages → Function + D1 → Turnstile.
2. Keep code simple and commented; Anthony maintains the code without help.
3. Give exact commands for D1 setup, schema, local dev and Pages bindings.
4. Don't add frameworks, bundlers or new services without asking.
