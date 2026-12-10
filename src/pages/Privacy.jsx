import { usePage } from "../lib/usePage.js";

export default function Privacy() {
  usePage("Privacy", "How Free Detail Guy handles the information you share, in plain English.");
  return (
    <>
      <section className="hero">
        <div className="wrap narrow">
          <span className="eyebrow">Privacy</span>
          <h1>Privacy, in plain English</h1>
          <p className="muted">Last updated: [EDIT: date]</p>
        </div>
      </section>

      <section className="section section--sunk">
        <div className="wrap narrow prose">
          <h2>What I collect</h2>
          <p>When you send a nomination, I collect what you type into the form: your name, your
          phone or email, whose car it is, the car's year, make and model, its condition, why
          they deserve a free detail, and when the car could come in.</p>
          <p>I don't collect your location, and I don't use ad trackers or analytics cookies.</p>

          <h2>Why I collect it</h2>
          <p>Only to choose who gets a free detail and to contact you to set it up.</p>

          <h2>Who sees it</h2>
          <p>Only me (Anthony). It's stored in a private database at Cloudflare, the company that
          hosts this site, and a copy is emailed to my private inbox (sent through Resend, an email
          service) so I don't miss it. It is never public, never sold, and never shared for marketing.</p>

          <h2>Filming and what goes on video</h2>
          <ul>
            <li>I only film a car and its owner with the owner's OK.</li>
            <li>License plates, home addresses and full names never appear in videos or photos.</li>
            <li>I only use a first name on screen, and only if the owner says it's OK.</li>
            <li>If you change your mind about a video you're in, contact me and I'll take it down.</li>
          </ul>

          <h2>How long I keep it</h2>
          <p>[EDIT: for example, "I delete nominations 12 months after a decision, unless you ask me to delete them sooner."]</p>

          <h2>Spam protection</h2>
          <p>The form uses Cloudflare Turnstile to stop spam bots. Cloudflare may process basic
          technical information (like your browser and IP address) to do that check.</p>

          <h2>Videos on this site</h2>
          <p>Episode videos play from TikTok and YouTube. Video preview pictures come from YouTube's
          image server, and the player itself only loads when you tap play. Once it loads, those
          companies may set their own cookies, and their own privacy policies apply.</p>

          <h2>Your choices</h2>
          <p>To see, fix or delete what you sent, contact me at [EDIT: your contact email] and I'll take care of it.</p>
        </div>
      </section>
    </>
  );
}
