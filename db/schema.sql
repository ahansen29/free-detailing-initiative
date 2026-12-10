-- The nominations table (Cloudflare D1, which is SQLite).
-- Only functions/api/nominate.js writes here. Nothing on the website can read it.
-- Read nominations in the Cloudflare dashboard (Storage & Databases > D1 > freedetailguy > Console)
-- or with: npx wrangler d1 execute freedetailguy --remote --command "SELECT * FROM nominations ORDER BY id DESC"
--
-- Set it up (safe to run again, it won't erase anything):
--   live:  npx wrangler d1 execute freedetailguy --remote --file db/schema.sql
--   local: npx wrangler d1 execute freedetailguy --local  --file db/schema.sql

CREATE TABLE IF NOT EXISTS nominations (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),  -- UTC time
  status            TEXT    NOT NULL DEFAULT 'new'
                    CHECK (status IN ('new', 'selected', 'done', 'declined')),
  nominator_name    TEXT    NOT NULL,
  nominator_contact TEXT    NOT NULL,   -- email or phone
  relationship      TEXT    NOT NULL CHECK (relationship IN ('self', 'other')),
  car_year          INTEGER NOT NULL,
  car_make          TEXT    NOT NULL,
  car_model         TEXT    NOT NULL,
  condition         INTEGER NOT NULL CHECK (condition BETWEEN 1 AND 10),
  reason            TEXT    NOT NULL,
  dropoff_timing    TEXT    NOT NULL DEFAULT '',   -- optional, '' when left empty
  consent_filming   INTEGER NOT NULL CHECK (consent_filming = 1),
  consent_privacy   INTEGER NOT NULL CHECK (consent_privacy = 1)
);

CREATE INDEX IF NOT EXISTS nominations_status ON nominations (status, created_at);
