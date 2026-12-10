// POST /api/nominate: saves one nomination into the D1 database.
//
// This is the only server code on the site. Rules it follows (see CLAUDE.md):
// - It only accepts POST. There is NO way to read or list nominations from the website.
//   Read them in the Cloudflare dashboard or with `npx wrangler d1 execute` (see db/schema.sql).
// - It never logs personal info. Only generic errors are logged.
// - It checks every field again (the form's checks can be skipped by a bot), using the same rules
//   file as the form: src/lib/nominationRules.js.
// - It saves with a parameterized query (.bind), never by gluing text into SQL.
// - It asks Cloudflare Turnstile if the form's spam-check token is real before saving.
//
// The database is connected as `env.DB` by the [[d1_databases]] block in wrangler.toml.
// TURNSTILE_SECRET_KEY is a secret in the Cloudflare Pages settings (and in .dev.vars locally).
//
// New-nomination email (optional): if RESEND_API_KEY and NOTIFY_EMAIL are set in the Pages settings,
// Anthony gets a short email through Resend: "New nomination #12". It holds NO personal details
// (no names, contact info or story), so nothing private sits in an inbox or at Resend.
// If the email fails, the nomination is still saved.

import { validateAll } from "../../src/lib/nominationRules.js";

const MAX_BODY_BYTES = 10_000; // a full form is about 3 KB

// Fields we accept. Anything else in the request is ignored.
const TEXT_FIELDS = ["nominator_name", "nominator_contact", "relationship", "car_year", "car_make",
  "car_model", "condition", "reason", "dropoff_timing"];

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Ask Cloudflare if the spam-check token is real. Returns true or false.
async function passedSpamCheck(token, secret, ip) {
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const res = await fetch(SITEVERIFY_URL, { method: "POST", body: form });
  const outcome = await res.json();
  return outcome.success === true;
}

// Email Anthony that a nomination came in. Only the number, never what's in it.
async function notify(env, id) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return; // not set up: skip quietly
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `nomination-${id}` // never two emails for the same nomination
      },
      body: JSON.stringify({
        // Resend's shared test sender. It can only email the Resend account's own address.
        // With a custom domain later, change this to e.g. "Free Detail Guy <hello@mail.yourdomain.com>".
        from: "Free Detail Guy <onboarding@resend.dev>",
        to: [env.NOTIFY_EMAIL],
        subject: `New nomination #${id}`,
        text: `Nomination #${id} just came in on freedetailguy.pages.dev.\n\n` +
          `Read it in the Cloudflare dashboard: Storage & Databases > D1 > freedetailguy > Console:\n` +
          `SELECT * FROM nominations WHERE id = ${id};\n`
      })
    });
    if (!res.ok) console.error("nominate: notification email failed, status", res.status);
  } catch (err) {
    console.error("nominate: notification email failed", err && err.name);
  }
}

// Send a JSON answer back to the form
function reply(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}

// Turn any value into clean text: strings only, invisible control characters removed
// (newlines and tabs are kept), spaces trimmed.
function clean(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export async function onRequest({ request, env, waitUntil }) {
  // Only POST is allowed. Anything else (like opening /api/nominate in a browser) gets a plain no.
  if (request.method !== "POST") {
    return reply(405, { message: "Not allowed." });
  }

  try {
    // Refuse anything too big before reading it
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return reply(413, { message: "That's too much text. Please shorten your story and try again." });
    }

    let raw;
    try {
      raw = JSON.parse(text);
    } catch {
      return reply(400, { message: "Something went wrong. Please refresh the page and try again." });
    }
    if (!raw || typeof raw !== "object") {
      return reply(400, { message: "Something went wrong. Please refresh the page and try again." });
    }

    // Spam trap: people never see the "website" field, so only bots fill it in.
    // Pretend it worked so the bot moves on, but save nothing.
    if (clean(raw.website)) {
      return reply(200, { ok: true });
    }

    // Spam check (Cloudflare Turnstile). No secret set = refuse, rather than let spam through.
    if (!env.TURNSTILE_SECRET_KEY) {
      console.error("nominate: TURNSTILE_SECRET_KEY is not set");
      return reply(500, { message: "Sorry, something went wrong on my end. Please try again in a few minutes." });
    }
    const ip = request.headers.get("CF-Connecting-IP") || "";
    if (!(await passedSpamCheck(raw.turnstile_token, env.TURNSTILE_SECRET_KEY, ip))) {
      return reply(403, { message: "The spam check didn't go through. Please wait a few seconds and try again." });
    }

    // Build a clean copy with only the fields we know
    const data = {};
    for (const name of TEXT_FIELDS) data[name] = clean(raw[name]);
    data.consent_filming = raw.consent_filming === true;
    data.consent_privacy = raw.consent_privacy === true;

    // Same checks as the form
    const errors = validateAll(data);
    if (Object.keys(errors).length > 0) {
      return reply(400, { message: "Please fix the marked fields and try again.", errors });
    }

    const saved = await env.DB.prepare(
      `INSERT INTO nominations
         (nominator_name, nominator_contact, relationship, car_year, car_make, car_model,
          condition, reason, dropoff_timing, consent_filming, consent_privacy)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)`
    ).bind(
      data.nominator_name,
      data.nominator_contact,
      data.relationship,
      Number(data.car_year),
      data.car_make,
      data.car_model,
      Number(data.condition),
      data.reason,
      data.dropoff_timing
    ).run();

    // Send the email in the background, so the person doesn't wait for it
    waitUntil(notify(env, saved.meta.last_row_id));

    return reply(200, { ok: true });
  } catch (err) {
    // Generic error only: never log the request or any field
    console.error("nominate: could not save nomination", err && err.name);
    return reply(500, { message: "Sorry, something went wrong on my end. Please try again in a few minutes." });
  }
}
