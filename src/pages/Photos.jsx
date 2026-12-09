import { useState } from "react";
import { Link } from "react-router";
import Lightbox from "../components/Lightbox.jsx";
import { photos } from "../lib/photos.js";
import { usePage } from "../lib/usePage.js";

export default function Photos() {
  usePage("Photos", "Photos from the free details: the shine, the wheels, the interiors, the reveals.");
  const [open, setOpen] = useState(null);   // index of the photo being viewed, or null

  return (
    <>
      <section className="hero">
        <div className="wrap narrow">
          <span className="eyebrow">Photos</span>
          <h1>The shine, <span className="swipe">up close.</span></h1>
          <p className="lead">Photos from the free details. Tap one to see it big.</p>
        </div>
      </section>

      <section className="section section--sunk section--tight" aria-label="Photos">
        <div className="wrap">
          {photos.length ? (
            <ul className="photo-grid">
              {photos.map((p, i) => (
                <li key={p.src}>
                  <button type="button" className="photo-tile" onClick={() => setOpen(i)}>
                    <img src={p.src} alt={p.alt || ""} loading={i < 6 ? "eager" : "lazy"} decoding="async" />
                    <span className="visually-hidden">Open photo {i + 1} of {photos.length}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="photo-empty">
              <p className="title">Photos are on the way.</p>
              <p className="muted">The first free detail is coming soon. Follow along on TikTok and YouTube.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section tint-3">
        <div className="wrap narrow">
          <h2>Know a car that should be next?</h2>
          <div className="btn-row">
            <Link className="btn" to="/nominate">Nominate a car</Link>
            <Link className="btn btn--secondary" to="/gallery">Watch the videos</Link>
          </div>
        </div>
      </section>

      <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </>
  );
}
