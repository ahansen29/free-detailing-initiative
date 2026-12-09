import { useRef, useState } from "react";

// Before/after slider. Drag anywhere on the photo (finger or mouse),
// or focus it and use the arrow keys. Scrolling up and down still works on phones.
export default function BeforeAfter({ ep, caption, big = false }) {
  const [pos, setPos] = useState(50);
  const frameRef = useRef(null);
  const dragging = useRef(false);

  function moveTo(clientX) {
    const box = frameRef.current.getBoundingClientRect();
    const pct = ((clientX - box.left) / box.width) * 100;
    setPos(Math.min(100, Math.max(0, Math.round(pct))));
  }

  return (
    <figure className={`ba ${big ? "ba--big" : ""}`}>
      <div
        ref={frameRef}
        className="ba-frame"
        style={{ "--pos": `${pos}%` }}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          moveTo(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div className="ba-layer ba-after">
          <img src={ep.after} alt={ep.alt_after || "After the detail"} loading="lazy" decoding="async" draggable="false" />
        </div>
        <div className="ba-layer ba-before">
          <img src={ep.before} alt={ep.alt_before || "Before the detail"} loading="lazy" decoding="async" draggable="false" />
        </div>
        <span className="ba-tag ba-tag--before">Before</span>
        <span className="ba-tag ba-tag--after">After</span>
        <span className="ba-handle" aria-hidden="true" />
        {/* Invisible slider for keyboards and screen readers */}
        <input
          className="ba-range"
          type="range"
          min="0"
          max="100"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Slide to compare before and after"
        />
      </div>
      {caption && <figcaption className="caption">{caption}</figcaption>}
    </figure>
  );
}
