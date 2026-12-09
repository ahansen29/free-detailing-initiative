import { useRef } from "react";
import { STOPS } from "../lib/site.js";
import { useInView } from "../lib/useInView.js";

// The five-stop road. The road draws itself and each stop bounces once.
// done = how many stops are finished (shows a check), the rest look "not yet".
// Leave done out to show all five stops in full color.
export default function Journey({ done }) {
  const ref = useRef(null);
  const inView = useInView(ref, "0px 0px -30% 0px");
  const showProgress = typeof done === "number";

  return (
    <ol ref={ref} className={`journey ${inView ? "is-in" : ""}`} aria-label="The journey: five stops">
      {STOPS.map((stop) => {
        const isDone = showProgress && stop.n <= done;
        const isNext = showProgress && stop.n > done;
        return (
          <li key={stop.n} className={`stop s${stop.n} ${isNext ? "is-next" : ""}`}>
            <span className="stop-dot" aria-hidden="true">{isDone ? "✓" : `0${stop.n}`}</span>
            <span className="stop-text">
              <span className="stop-name">
                {stop.name}
                {isDone && <span className="visually-hidden"> (done)</span>}
              </span>
              <span className="stop-blurb">{stop.blurb}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
