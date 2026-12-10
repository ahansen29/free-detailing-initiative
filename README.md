# Free Detail Guy

Website for Free Detail Guy: free car details for people around Phoenix, filmed and shared.
See `CLAUDE.md` for the plan, rules and design notes.

## Run it on your computer

```sh
npm install        # once
npm run dev        # live-reloading site at http://localhost:5173
npm run preview    # build + run like Cloudflare does, at http://localhost:8788
```

## Deploy

Cloudflare Pages, connected to this GitHub repo. Build command `npm run build`, output directory `dist`.
Every push to `main` deploys.

## Read nominations

Nominations are saved in a private Cloudflare D1 database called `freedetailguy`. The website can't read them back.

- **Easiest:** Cloudflare dashboard > Storage & Databases > D1 > `freedetailguy` > Console, then run
  `SELECT * FROM nominations ORDER BY id DESC;`
- **From the terminal:**
  ```sh
  npx wrangler d1 execute freedetailguy --remote --command "SELECT * FROM nominations ORDER BY id DESC"
  ```
- **Mark one** (`new`, `selected`, `done` or `declined`):
  ```sh
  npx wrangler d1 execute freedetailguy --remote --command "UPDATE nominations SET status = 'selected' WHERE id = 3"
  ```

Testing locally with `npm run preview` saves into a separate local copy, not the live one. Set it up once with
`npx wrangler d1 execute freedetailguy --local --file db/schema.sql`.

Spam check: Cloudflare Turnstile (dashboard > Turnstile > "freedetailguy nomination form"). The secret key is
`TURNSTILE_SECRET_KEY` in the Pages project settings. For local testing, `.dev.vars` holds Cloudflare's test secret
(always passes); it's git-ignored.

New-nomination emails: every nomination is emailed to you as a card with all the answers, sent through Resend.
If they gave an email address, hit Reply to write straight to them. Settings in the Pages
project: `RESEND_API_KEY` (a send-only key named "freedetailguy site (send only)") and `NOTIFY_EMAIL`. Remove
either one to turn emails off; nominations still save.

To pause nominations, set `NOMINATIONS_OPEN = false` at the top of `src/pages/Nominate.jsx` and push.

## Add an episode

1. Put the photos (plates blurred!) in `public/images/episodes/`.
2. Add an entry to `src/data/episodes.json` (fields are listed at the top of `src/lib/episodes.js`).
3. Push.

## Add photos

1. Put the photos (plates blurred, no addresses) in `public/images/photos/`. About 1600px on the long side is plenty.
2. Add an entry per photo to `src/data/photos.json`, e.g.
   `{ "src": "/images/photos/civic-wheels.jpg", "alt": "Clean wheel on a silver sedan", "caption": "Wheels on Free Detail #1", "episode": 1 }`
3. Push. The first entry in the file shows first.

## Update the money report ("Where every penny goes")

Edit `src/data/donations.json`, then push:

```json
{
  "updated": "2027-01-31",
  "raised": 1250.50,
  "spending": [
    { "date": "2027-01-05", "what": "Microfiber towels (24)", "category": "Supplies", "amount": 32.40 }
  ]
}
```

- `raised` is the total donated so far. Spent and on hand are worked out for you.
- One line in `spending` per purchase. Reuse the same category names so they group together.
- No names, plates or addresses in `what`.
