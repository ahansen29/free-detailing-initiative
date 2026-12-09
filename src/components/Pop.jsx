import { useRef } from "react";
import { useInView } from "../lib/useInView.js";

// Wraps a block so it pops in (small overshoot) when it scrolls into view.
// Use like: <Pop as="article" className="card">…</Pop>
export default function Pop({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  return (
    <Tag ref={ref} className={`pop ${inView ? "is-in" : ""} ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
