// Starts the React app. Pages and their URLs live in App.jsx.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// Motion is on unless the visitor asked for less (or the browser is very old).
// The CSS only animates or hides things when <html> has the "motion" class.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduce && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
