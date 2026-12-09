/* =========================================================
   motion.js — the design system's motion rules:
   - cards and blocks marked .pop pop in (small overshoot)
     when they scroll into view
   - the journey road draws itself, and each stop's number
     bounces once, when the road scrolls well into view
   People who turn on "reduce motion" get none of it: everything
   is simply shown. Without JavaScript, everything is shown too.
   ========================================================= */

(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  // Tell the CSS that motion is on (it only hides things when this class is set)
  document.documentElement.classList.add("motion");

  var popObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        popObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  // The road: trigger once it is well into view
  var roadObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        roadObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -30% 0px" });

  function watch() {
    document.querySelectorAll(".pop:not(.is-watched)").forEach(function (node) {
      node.classList.add("is-watched");
      popObserver.observe(node);
    });
    document.querySelectorAll(".journey:not(.is-watched)").forEach(function (node) {
      node.classList.add("is-watched");
      roadObserver.observe(node);
    });
  }

  watch();
  // Cards added later (from episodes.json) get watched too
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
})();
