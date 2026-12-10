// POST /api/nominate: saves one nomination into the D1 database.
//
// This is the only server code on the site. Rules it follows (see CLAUDE.md):
// - It only accepts POST. There is NO way to read or list nominations from the website.
//   Read them in the Cloudflare dashboard or with `npx wrangler d1 execute` (see db/schema.sql).
// - It never logs personal info. Only generic errors are logged.
// - It checks every field again (the form's checks can be skipped by a bot), using the same rules
//   file as the form: src/lib/nominationRules.js.
// - It saves with a parameterized query (.bind), never by gluing text into SQL.
//
// The database is connected as `env.DB` by the [[d1_databases]] block in wrangler.toml.

import { validateAll } from "../../src/lib/nominationRules.js";

const MAX_BODY_BYTES = 10_000; // a full form is about 3 KB

// Fields we accept. Anything else in the request is ignored.
const TEXT_FIELDS = ["nominator_name", "nominator_contact", "relationship", "car_year", "car_make",
  "car_model", "condition", "reason", "dropoff_timing"];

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

export async function onRequest({ request, env }) {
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

    await env.DB.prepare(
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

    return reply(200, { ok: true });
  } catch (err) {
    // Generic error only: never log the request or any field
    console.error("nominate: could not save nomination", err && err.name);
    return reply(500, { message: "Sorry, something went wrong on my end. Please try again in a few minutes." });
  }
}
