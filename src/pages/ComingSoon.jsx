import { Link } from "react-router";

// Shared layout for the "coming soon" pages (Book, Support)
export default function ComingSoon({ tint, title, highlight, children }) {
  return (
    <section className={`hero hero--tall ${tint}`}>
      <div className="wrap narrow">
        <span className="eyebrow">Coming soon</span>
        <h1>{title} <span className="swipe">{highlight}</span></h1>
        {children}
        <div className="btn-row">
          <Link className="btn" to="/nominate">Nominate a car</Link>
          <Link className="btn btn--secondary" to="/gallery">Watch the videos</Link>
        </div>
      </div>
    </section>
  );
}
