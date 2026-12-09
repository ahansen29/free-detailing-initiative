import { Link } from "react-router";
import Badge from "../components/Badge.jsx";
import { EpisodeCard } from "../components/EpisodeCards.jsx";
import { episodes } from "../lib/episodes.js";
import { usePage } from "../lib/usePage.js";

export default function Gallery() {
  usePage("The details", "Every free detail, numbered. Watch the before, the after, and the owner's face.");
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <Badge stage={5}>The Reveal</Badge>
          <h1>Every free detail, <span className="swipe">numbered.</span></h1>
          <p className="lead">Newest first. Plates and addresses always stay out of frame.</p>
        </div>
      </section>

      <section className="section tint-5" aria-label="Episodes">
        <div className="wrap">
          {episodes.length ? (
            <div className="grid grid--episodes">
              {episodes.map((ep) => <EpisodeCard key={ep.number} ep={ep} />)}
            </div>
          ) : (
            <p className="muted">The first free detail is coming soon.</p>
          )}
        </div>
      </section>

      <section className="section tint-3">
        <div className="wrap narrow">
          <h2>Know a car that should be next?</h2>
          <div className="btn-row">
            <Link className="btn" to="/nominate">Nominate a car</Link>
          </div>
        </div>
      </section>
    </>
  );
}
