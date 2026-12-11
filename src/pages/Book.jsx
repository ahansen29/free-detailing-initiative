import { Link } from "react-router";
import Pop from "../components/Pop.jsx";
import DonationReport from "../components/DonationReport.jsx";
import { usePage } from "../lib/usePage.js";
import { CONTACT } from "../lib/site.js";

// PENDING: the plan isn't open yet. When they are, set PLANS_OPEN to true and the
// "Text me" buttons come back (set your number in CONTACT in src/lib/site.js first).
const PLANS_OPEN = false;

// The research. Every line links to its source. Keep claims exactly as the studies found them.
const RESEARCH = [
  {
    big: "1 hour",
    text: "The average American driver spends about an hour behind the wheel every day.",
    source: "AAA Foundation for Traffic Safety, American Driving Survey, 2024",
    href: "https://aaafoundation.org/american-driving-survey-2024"
  },
  {
    big: "60",
    text: "In a UCLA study of 60 working spouses, describing your living space as cluttered was linked to a flatter daily cortisol pattern (a stress hormone) and a low mood that got worse as the day went on. The link showed up in the wives.",
    source: "Saxbe & Repetti, Personality and Social Psychology Bulletin, 2010",
    href: "https://doi.org/10.1177/0146167209352864"
  },
  {
    big: "1,394",
    text: "In a study of 1,394 adults, more clutter in the spaces they lived in went with lower well-being.",
    source: "Roster, Ferrari & Jurkat, Journal of Environmental Psychology, 2016",
    href: "https://doi.org/10.1016/j.jenvp.2016.03.003"
  },
  {
    big: "$5",
    text: "People who spent as little as $5 on someone else were happier by the end of the day than people who spent it on themselves.",
    source: "Dunn, Aknin & Norton, Science, 2008",
    href: "https://doi.org/10.1126/science.1150952"
  }
];

export default function Book() {
  usePage("Maintenance plan", "A free maintenance plan for your car, kept going by donations. Every donation goes back into supplies and free details.");
  return (
    <>
      <section className="hero">
        <div className="wrap narrow">
          <span className="eyebrow">Maintenance plan {!PLANS_OPEN && <>&middot; Coming soon</>}</span>
          <h1>Free upkeep. <span className="swipe">Pay it forward.</span></h1>
          <p className="lead">
            A free maintenance plan for your car. Drop it off on a regular schedule and I'll keep it clean.
            If you want to give something back, donations go into supplies and free details for people who need one.
          </p>
          {!PLANS_OPEN && <p className="pending-note">The plan isn't open yet. Here's what's coming.</p>}
          <div className="btn-row">
            <a className="btn" href="#plan">See the plan</a>
            {PLANS_OPEN && <a className="btn btn--secondary" href={CONTACT.sms}>{CONTACT.label}</a>}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section--sunk" aria-labelledby="how-heading">
        <div className="wrap">
          <h2 id="how-heading">How it works</h2>
          <ol className="steps">
            <Pop as="li" className="card step">
              <span className="step-num" aria-hidden="true">1</span>
              <h3>Join for free</h3>
              <p>No cost, no tiers. One plan, same for everyone.</p>
            </Pop>
            <Pop as="li" className="card step">
              <span className="step-num" aria-hidden="true">2</span>
              <h3>Drop off your car</h3>
              <p>On a schedule that works for you. I'll text you when it's ready to pick up.</p>
            </Pop>
            <Pop as="li" className="card step">
              <span className="step-num" aria-hidden="true">3</span>
              <h3>Give back if you want</h3>
              <p>Donations are optional. They buy supplies and pay for the next free detail.</p>
            </Pop>
          </ol>
        </div>
      </section>

      {/* The plan: one plan, free, drop-off */}
      <section className="section tint-4" id="plan" aria-labelledby="plan-heading">
        <div className="wrap plan-grid">
          <Pop as="article" className="card plan">
            <span className="eyebrow">Drop-off in Buckeye, AZ</span>
            <h2 id="plan-heading" className="title">The maintenance plan</h2>
            {/* EDIT: what's included and how often */}
            <ul className="plan-list">
              <li>Hand wash and dry</li>
              <li>Wheels and tires</li>
              <li>Interior vacuum and wipe-down</li>
              <li>Windows inside and out</li>
              <li>[EDIT: how often, e.g. once a month]</li>
            </ul>
            <p className="plan-price">
              <span className="plan-amount">Free</span>
              <span className="caption">Donations welcome, never required</span>
            </p>
            {PLANS_OPEN
              ? <a className="btn" href={CONTACT.sms}>Text me to join</a>
              : <span className="plan-soon">Coming soon</span>}
          </Pop>
          <Pop className="money-stat">
            <span className="money-big">$0</span>
            <span className="money-text">to join. Every donation goes back into the work.</span>
          </Pop>
        </div>
      </section>

      {/* Where donations go, and the live money report */}
      <section className="section tint-1" aria-labelledby="money-heading">
        <div className="wrap money-grid">
          <div>
            <h2 id="money-heading">Where every penny goes</h2>
            <p className="lead">Nothing fancy. It all goes back into the work, and I show every dollar.</p>
            <ul className="money-list">
              <li><strong>Supplies.</strong> Soap, towels, water, and everything else a detail uses up.</li>
              <li><strong>Free details.</strong> Donations cover the cost of a free detail for someone who needs one.</li>
              <li><strong>The nonprofit.</strong> Building toward a 501(c)(3) that hires and trains veterans and people experiencing homelessness as detailers.</li>
            </ul>
          </div>
          <DonationReport />
        </div>
      </section>

      {/* Why clean matters: research, with sources */}
      <section className="section section--sunk" aria-labelledby="why-clean-heading">
        <div className="wrap">
          <h2 id="why-clean-heading">Why a clean car matters</h2>
          <p className="lead">
            Most of us spend about an hour a day in the car. Research on the spaces we live in suggests
            that less clutter goes with less stress. And helping someone else feels good too.
          </p>
          <div className="grid grid--4 research">
            {RESEARCH.map((r) => (
              <Pop as="figure" key={r.href} className="card research-card">
                <span className="research-big">{r.big}</span>
                <blockquote><p>{r.text}</p></blockquote>
                <figcaption className="caption">
                  <a href={r.href} rel="noopener">{r.source}</a>
                </figcaption>
              </Pop>
            ))}
          </div>
        </div>
      </section>

      {/* Questions */}
      <section className="section" aria-labelledby="faq-heading">
        <div className="wrap narrow">
          <h2 id="faq-heading">Questions</h2>
          <div className="faq">
            <details>
              <summary>Is it really free?</summary>
              <p>Yes. The plan is free for everyone. Donations are welcome and help keep it going, but you never have to give anything.</p>
            </details>
            <details>
              <summary>Do you come to me?</summary>
              <p>No. It's drop-off only, in Buckeye. I'll send you the details when you join.</p>
            </details>
            <details>
              <summary>Is my donation tax-deductible?</summary>
              <p>Not yet. Free Detail Guy isn't a 501(c)(3) nonprofit yet, so donations aren't tax-deductible.
              Becoming a nonprofit is the goal, and I'll update this when it happens.</p>
            </details>
            <details>
              <summary>How do I join?</summary>
              {PLANS_OPEN
                ? <p>Text me and we'll set up a schedule.</p>
                : <p>The plan isn't open yet. I'll post on TikTok and YouTube when it is.</p>}
            </details>
            <details>
              <summary>I just want to help. Can I?</summary>
              <p>Yes. See <Link to="/support">Support the mission</Link>, or <Link to="/nominate">nominate someone</Link> who could use a free detail.</p>
            </details>
          </div>
          <div className="btn-row">
            {PLANS_OPEN && <a className="btn" href={CONTACT.sms}>Text me to join</a>}
            <Link className={PLANS_OPEN ? "btn btn--secondary" : "btn"} to="/nominate">Nominate a car</Link>
            {!PLANS_OPEN && <Link className="btn btn--secondary" to="/gallery">Watch the videos</Link>}
          </div>
        </div>
      </section>
    </>
  );
}
