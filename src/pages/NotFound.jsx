import { Link } from "react-router";
import { usePage } from "../lib/usePage.js";

export default function NotFound() {
  usePage("Page not found", "Page not found.");
  return (
    <section className="hero hero--tall">
      <div className="wrap narrow">
        <span className="eyebrow">404</span>
        <h1>This page took a <span className="swipe">wrong turn.</span></h1>
        <p className="lead">It might have moved, or the link has a typo.</p>
        <div className="btn-row">
          <Link className="btn" to="/">Go home</Link>
          <Link className="btn btn--secondary" to="/gallery">Watch the videos</Link>
        </div>
      </div>
    </section>
  );
}
