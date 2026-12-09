import { useEffect, useState } from "react";

// True once the element has scrolled into view (and stays true).
// With motion off it is true right away, so nothing is ever hidden.
export function useInView(ref, rootMargin = "0px 0px -10% 0px") {
  const motionOn = typeof document !== "undefined" && document.documentElement.classList.contains("motion");
  const [inView, setInView] = useState(!motionOn);

  useEffect(() => {
    if (inView || !ref.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setInView(true);
        observer.disconnect();
      }
    }, { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin, inView]);

  return inView;
}
