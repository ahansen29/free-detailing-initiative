import { useEffect, useRef } from "react";
import { Link } from "react-router";

// Full-screen photo viewer. Swipe left/right (or use the arrow keys / buttons),
// Esc or the Close button to leave. Built on <dialog>, which handles focus for us.
export default function Lightbox({ photos, index, onChange, onClose }) {
  const dialogRef = useRef(null);
  const startX = useRef(null);
  const photo = index === null ? null : photos[index];

  useEffect(() => {
    const d = dialogRef.current;
    if (photo && !d.open) d.showModal();
    if (!photo && d.open) d.close();
  }, [photo]);

  function go(step) {
    onChange((index + step + photos.length) % photos.length);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  }

  // Swipe: a sideways move of 40px or more changes the photo
  function onPointerDown(e) { startX.current = e.clientX; }
  function onPointerUp(e) {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label="Photo viewer"
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      {photo && (
        <>
          <div className="lightbox-top">
            <span className="lightbox-count">{index + 1} / {photos.length}</span>
            <button type="button" className="lightbox-btn" onClick={onClose} aria-label="Close">
              <span aria-hidden="true">{"✕"}</span>
            </button>
          </div>
          <figure
            className="lightbox-figure"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (startX.current = null)}
          >
            <img key={photo.src} src={photo.src} alt={photo.alt || ""} draggable="false" />
            {(photo.caption || photo.episode) && (
              <figcaption>
                {photo.caption}
                {photo.episode && (
                  <> {" "}<Link to={`/gallery#ep-${photo.episode}`} onClick={onClose}>See Free Detail #{photo.episode}</Link></>
                )}
              </figcaption>
            )}
          </figure>
          {photos.length > 1 && (
            <div className="lightbox-nav">
              <button type="button" className="lightbox-btn" onClick={() => go(-1)} aria-label="Previous photo">
                <span aria-hidden="true">{"←"}</span>
              </button>
              <button type="button" className="lightbox-btn" onClick={() => go(1)} aria-label="Next photo">
                <span aria-hidden="true">{"→"}</span>
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
