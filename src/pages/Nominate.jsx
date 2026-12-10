import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Badge from "../components/Badge.jsx";
import Journey from "../components/Journey.jsx";
import Turnstile from "../components/Turnstile.jsx";
import { checks, validateAll, maxYear } from "../lib/nominationRules.js";
import { usePage } from "../lib/usePage.js";

// Nominations are saved by functions/api/nominate.js into the D1 database.
// Set to false to hide the form (for a break) and show "Nominations open soon" instead.
const NOMINATIONS_OPEN = true;

const EMPTY = {
  nominator_name: "", nominator_contact: "", relationship: "",
  car_year: "", car_make: "", car_model: "", condition: "",
  reason: "", dropoff_timing: "", website: "",
  consent_filming: false, consent_privacy: false
};

// The order fields appear in, so focus jumps to the first problem
const ORDER = ["nominator_name", "nominator_contact", "relationship", "car_year", "car_make", "car_model",
  "condition", "reason", "consent_filming", "consent_privacy"];

function Error({ name, errors }) {
  return <p className="error" id={`${name}-error`}>{errors[name] || ""}</p>;
}

export default function Nominate() {
  usePage("Nominate a car", "Know someone around Phoenix who could use a free car detail? Nominate them, or yourself.");

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");    // problem message above the button
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const thankYouRef = useRef(null);
  const turnstileRef = useRef(null);
  const [token, setToken] = useState("");       // from the Turnstile spam check
  const [checkFailed, setCheckFailed] = useState(false); // spam check couldn't load

  useEffect(() => {
    if (sent) {
      window.scrollTo({ top: 0 });
      thankYouRef.current?.focus();
    }
  }, [sent]);

  // Re-check one field (used when someone leaves a field or picks an option)
  function recheck(name, value) {
    if (!checks[name]) return;
    const v = typeof value === "string" ? value.trim() : value;
    setErrors((e) => ({ ...e, [name]: checks[name](v) }));
  }

  function update(e) {
    const { name, type, value, checked } = e.target;
    const v = type === "checkbox" ? checked : value;
    setValues((old) => ({ ...old, [name]: v }));
    // Choices re-check right away; typed fields re-check only if they already showed an error
    if (type === "radio" || type === "checkbox" || e.target.tagName === "SELECT" || errors[name]) recheck(name, v);
  }

  function leave(e) {
    if (e.target.value) recheck(e.target.name, e.target.value);
  }

  // Props shared by every input: value, change, error wiring for screen readers
  function field(name, extraDescribedBy = "") {
    return {
      id: name,
      name,
      value: values[name],
      onChange: update,
      onBlur: leave,
      "aria-invalid": errors[name] ? "true" : undefined,
      "aria-describedby": `${extraDescribedBy} ${name}-error`.trim()
    };
  }

  async function submit(e) {
    e.preventDefault();
    setStatus("");

    const found = validateAll(values);
    setErrors(found);
    const firstBad = ORDER.find((name) => found[name]);
    if (firstBad) {
      document.getElementById(firstBad === "relationship" ? "relationship-self" : firstBad)?.focus();
      return;
    }

    // The spam check needs to finish first (usually a second or two, no clicking)
    if (!token) {
      setStatus(checkFailed
        ? "The spam check didn't load. Please turn off any blocker for this site, refresh, and try again."
        : "One moment: the spam check is still running. Please try again in a few seconds.");
      return;
    }

    setSending(true);
    try {
      const data = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
      );
      data.turnstile_token = token;
      const res = await fetch("/api/nominate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setSent(true);
        return;
      }
      // Each spam-check token works once, so get a fresh one before they try again
      turnstileRef.current?.reset();
      // Server found field problems: show them under the right fields
      if (body.errors) setErrors(body.errors);
      setStatus(body.message || "Something went wrong. Please check the form and try again.");
    } catch {
      turnstileRef.current?.reset();
      setStatus("Couldn't send right now. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  function startOver() {
    setValues(EMPTY);
    setErrors({});
    setToken("");
    setSent(false);
  }

  if (sent) {
    return (
      <section className="section tint-3">
        <div className="wrap narrow">
          <div className="thank-you">
            <h1 className="h2" tabIndex="-1" ref={thankYouRef}>Thank you!</h1>
            <p className="lead">Your nomination is in. I read every one myself. If the car is picked, I'll reach out.</p>
            <Journey done={1} />
            <div className="btn-row">
              <Link className="btn" to="/gallery">Watch the videos</Link>
              <button type="button" className="btn btn--secondary" onClick={startOver}>Nominate another car</button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hero">
        <div className="wrap narrow">
          <Badge stage={1}>Nominate</Badge>
          <h1>Who deserves a <span className="swipe">free detail?</span></h1>
          <p className="lead">Tell me about a car and the person who drives it. It can be you. It takes about two minutes.</p>
        </div>
      </section>

      <section className="section tint-3">
        <div className="wrap nominate-grid">
          <div>
            {/* Short privacy notice, required above the form */}
            <div className="notice">
              <p><strong>Your privacy:</strong> Only I see what you send here. I use it only to pick and plan
              free details. I never sell it or post it. Nothing about the owner, their plate or their address
              goes on video without their OK. <Link to="/privacy">Read the privacy note</Link>.</p>
            </div>

            {!NOMINATIONS_OPEN && (
              <div className="notice">
                <p><strong>Nominations open soon.</strong> I'm putting the finishing touches on this form.
                Check back in a few days, or <Link to="/gallery">watch the videos</Link> in the meantime.</p>
              </div>
            )}

            {NOMINATIONS_OPEN && <form className="form" onSubmit={submit} noValidate>
              <p className="hint">Everything is required unless it says optional.</p>

              <div className="field">
                <label htmlFor="nominator_name">Your name</label>
                <input {...field("nominator_name")} type="text" autoComplete="name" autoCapitalize="words"
                       enterKeyHint="next" maxLength={100} required />
                <Error name="nominator_name" errors={errors} />
              </div>

              <div className="field">
                <label htmlFor="nominator_contact">Your phone or email</label>
                <input {...field("nominator_contact", "nominator_contact-hint")} type="text" autoComplete="tel"
                       autoCapitalize="off" autoCorrect="off" spellCheck="false" enterKeyHint="next" maxLength={120} required />
                <p className="hint" id="nominator_contact-hint">I'll text or email you if the car is picked.</p>
                <Error name="nominator_contact" errors={errors} />
              </div>

              <fieldset className="field" aria-describedby="relationship-error">
                <legend>Whose car is it?</legend>
                <div className="choice-row">
                  <label className="choice">
                    <input type="radio" id="relationship-self" name="relationship" value="self" required
                           checked={values.relationship === "self"} onChange={update}
                           aria-invalid={errors.relationship ? "true" : undefined} />
                    My own car
                  </label>
                  <label className="choice">
                    <input type="radio" name="relationship" value="other"
                           checked={values.relationship === "other"} onChange={update}
                           aria-invalid={errors.relationship ? "true" : undefined} />
                    Someone else's car
                  </label>
                </div>
                <Error name="relationship" errors={errors} />
              </fieldset>

              <fieldset className="field">
                <legend>The car</legend>
                <div className="field-row field-row--car">
                  <div className="field">
                    <label htmlFor="car_year">Year</label>
                    <input {...field("car_year")} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={4}
                           placeholder={String(maxYear() - 9)} enterKeyHint="next" required />
                  </div>
                  <div className="field">
                    <label htmlFor="car_make">Make</label>
                    <input {...field("car_make")} type="text" maxLength={50} placeholder="Honda"
                           autoCapitalize="words" enterKeyHint="next" required />
                  </div>
                  <div className="field">
                    <label htmlFor="car_model">Model</label>
                    <input {...field("car_model")} type="text" maxLength={50} placeholder="Civic"
                           autoCapitalize="words" enterKeyHint="next" required />
                  </div>
                </div>
                <Error name="car_year" errors={errors} />
                <Error name="car_make" errors={errors} />
                <Error name="car_model" errors={errors} />
              </fieldset>

              <div className="field">
                <label htmlFor="condition">Condition, 1 to 10</label>
                <select {...field("condition")} required>
                  <option value="">Choose one</option>
                  <option value="1">1 &ndash; Really needs some love</option>
                  {[2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                  <option value="5">5 &ndash; Average daily driver</option>
                  {[6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}
                  <option value="10">10 &ndash; Already pretty clean</option>
                </select>
                <Error name="condition" errors={errors} />
              </div>

              <div className="field">
                <label htmlFor="reason">The story: why them?</label>
                <textarea {...field("reason", "reason-hint")} maxLength={2000} required />
                <p className="hint" id="reason-hint">
                  A few sentences is perfect. Please leave out addresses and license plates.
                  <span className="counter" aria-hidden="true"> {values.reason.length}/2000</span>
                </p>
                <Error name="reason" errors={errors} />
              </div>

              <div className="field">
                <label htmlFor="dropoff_timing">When could the car come in? (optional)</label>
                <input id="dropoff_timing" name="dropoff_timing" value={values.dropoff_timing} onChange={update}
                       type="text" maxLength={200} placeholder="Weekends, or after 5pm" enterKeyHint="done"
                       aria-describedby="dropoff_timing-hint" />
                <p className="hint" id="dropoff_timing-hint">If the car is picked, I'll text you to set the day.</p>
              </div>

              <p className="hint">Photos help, but there's no upload here. If the car is picked, I'll ask you to text a few.</p>

              {/* Spam trap: hidden from people. Bots that fill it in are ignored. */}
              <div className="trap" aria-hidden="true">
                <label htmlFor="website">Leave this empty</label>
                <input id="website" name="website" type="text" tabIndex="-1" autoComplete="off"
                       value={values.website} onChange={update} />
              </div>

              <div className="field">
                <label className="choice">
                  <input type="checkbox" id="consent_filming" name="consent_filming" checked={values.consent_filming}
                         onChange={update} required aria-describedby="consent_filming-error"
                         aria-invalid={errors.consent_filming ? "true" : undefined} />
                  <span>The car owner agrees to be filmed and featured on Free Detail Guy.</span>
                </label>
                <Error name="consent_filming" errors={errors} />

                <label className="choice">
                  <input type="checkbox" id="consent_privacy" name="consent_privacy" checked={values.consent_privacy}
                         onChange={update} required aria-describedby="consent_privacy-error"
                         aria-invalid={errors.consent_privacy ? "true" : undefined} />
                  <span>I've read the <Link to="/privacy">privacy note</Link>.</span>
                </label>
                <Error name="consent_privacy" errors={errors} />
              </div>

              {/* Cloudflare Turnstile spam check. Usually passes on its own, no clicking. */}
              <Turnstile ref={turnstileRef} onToken={setToken} onLoadError={() => setCheckFailed(true)} />

              {status && <div className="form-status" role="alert">{status}</div>}

              <div>
                <button className="btn btn--block-phone" type="submit" disabled={sending}>
                  {sending ? "Sending…" : "Send nomination"}
                </button>
              </div>
            </form>}
          </div>

          {/* Side panel on computers; sits under the form on phones */}
          <aside className="nominate-aside" aria-labelledby="next-heading">
            <div className="card">
              <h2 id="next-heading" className="title">What happens next</h2>
              <Journey />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
