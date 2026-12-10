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
// Anthony gets every answer in one card-style email through Resend, sent only to his own inbox.
// Everything typed is escaped before it goes into the email. If the email fails, the nomination
// is still saved.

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

// ---------- New-nomination email ----------

// Make typed text safe to put inside the email's HTML (so nobody can inject links or code)
function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Colors from the design system (src/styles.css). Emails can't use the CSS file, so they're repeated here.
const C = { foam: "#FBF1E4", card: "#FFFAF3", sunk: "#F1DFC8", ink: "#2B1622", muted: "#6B5160", coral: "#FF6A4D" };

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Build the email: one card with every answer. Returns { subject, html, text }.
function buildEmail(id, d) {
  const car = `${d.car_year} ${d.car_make} ${d.car_model}`;
  const when = new Date().toLocaleString("en-US", {
    timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short"
  });
  const whose = d.relationship === "self" ? "Their own car" : "Someone else's car";

  // Tap-to-call / tap-to-email link for the contact
  const contactLink = isEmail(d.nominator_contact)
    ? `mailto:${encodeURIComponent(d.nominator_contact)}`
    : `tel:${d.nominator_contact.replace(/[^\d+]/g, "")}`;

  // [label, value as safe HTML, value as plain text]
  const rows = [
    ["Nominated by", esc(d.nominator_name), d.nominator_name],
    ["Contact", `<a href="${esc(contactLink)}" style="color:${C.ink};font-weight:700;">${esc(d.nominator_contact)}</a>`, d.nominator_contact],
    ["Whose car", whose, whose],
    ["Car", esc(car), car],
    ["Condition", `${esc(d.condition)} / 10`, `${d.condition} / 10`],
    ["Drop-off timing", esc(d.dropoff_timing || "Not given"), d.dropoff_timing || "Not given"],
    ["Agreed to", "Filming and the privacy note", "Filming and the privacy note"],
    ["Received", esc(when), when]
  ];

  const label = `font:700 11px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:${C.muted};`;
  const value = `font:16px/1.5 Arial,sans-serif;color:${C.ink};`;

  const rowsHtml = rows.map(([l, v]) => `
          <tr><td style="padding:10px 0;border-top:1px solid ${C.sunk};">
            <div style="${label}">${l}</div>
            <div style="${value}">${v}</div>
          </td></tr>`).join("");

  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:24px 12px;background:${C.foam};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;">
    <tr><td style="background:${C.card};border:2px solid ${C.ink};border-radius:16px;padding:24px;box-shadow:4px 4px 0 ${C.ink};">
      <span style="display:inline-block;background:${C.coral};color:${C.ink};border:2px solid ${C.ink};border-radius:999px;padding:4px 12px;font:800 12px/1.4 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;">01 Nominate</span>
      <h1 style="margin:16px 0 4px;font:800 26px/1.2 Arial,sans-serif;color:${C.ink};">New nomination #${id}</h1>
      <p style="margin:0 0 12px;font:16px/1.5 Arial,sans-serif;color:${C.muted};">${esc(car)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}
        <tr><td style="padding:10px 0;border-top:1px solid ${C.sunk};">
          <div style="${label}">Their story</div>
          <div style="${value}white-space:pre-wrap;background:${C.foam};border-radius:12px;padding:12px;margin-top:6px;">${esc(d.reason)}</div>
        </td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:16px 8px;font:13px/1.5 Arial,sans-serif;color:${C.muted};">
      Saved as #${id} in the freedetailguy database (status: new).
      To mark it, run in the D1 console: UPDATE nominations SET status = 'selected' WHERE id = ${id};
    </td></tr>
  </table>
</body></html>`;

  const text = `New nomination #${id}\n\n` +
    rows.map(([l, , t]) => `${l}: ${t}`).join("\n") +
    `\n\nTheir story:\n${d.reason}\n`;

  return { subject: `New nomination #${id}: ${car}`, html, text };
}

// Email Anthony the nomination. Goes only to NOTIFY_EMAIL (his own inbox).
async function notify(env, id, data) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return; // not set up: skip quietly
  try {
    const { subject, html, text } = buildEmail(id, data);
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
        // If they gave an email, hitting Reply writes straight to them
        ...(isEmail(data.nominator_contact) ? { reply_to: data.nominator_contact } : {}),
        subject,
        html,
        text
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
    waitUntil(notify(env, saved.meta.last_row_id, data));

    return reply(200, { ok: true });
  } catch (err) {
    // Generic error only: never log the request or any field
    console.error("nominate: could not save nomination", err && err.name);
    return reply(500, { message: "Sorry, something went wrong on my end. Please try again in a few minutes." });
  }
}
