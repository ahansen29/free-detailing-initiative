import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

// Cloudflare Turnstile: the "are you a person?" check on the nomination form.
// Usually nobody has to click anything; it checks quietly and hands us a one-time token.
// The server (functions/api/nominate.js) asks Cloudflare if that token is real before saving.
//
// The site key is public (it's fine in the code). The SECRET key lives only in the Cloudflare
// Pages settings (TURNSTILE_SECRET_KEY) and in .dev.vars for local testing.
// Manage it: Cloudflare dashboard > Turnstile > "freedetailguy nomination form".
const SITE_KEY = "0x4AAAAAAGplbb3SZlcmciRp";

// On your own computer, use Cloudflare's test key (always passes), since the real key only
// works on freedetailguy.pages.dev.
const TEST_SITE_KEY = "1x00000000000000000000AA";
const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

// Load Cloudflare's script once, no matter how many times the form opens
let scriptPromise;
function loadScript() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_URL;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => {
        scriptPromise = undefined; // let a later visit try again
        reject(new Error("turnstile script failed"));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

// onToken(token) gets the token, or "" when it expires or fails.
// The parent can call ref.current.reset() to get a fresh token (each one works only once).
const Turnstile = forwardRef(function Turnstile({ onToken, onLoadError }, ref) {
  const boxRef = useRef(null);
  const widgetId = useRef(null);
  // Keep the latest callbacks without re-drawing the widget
  const callbacks = useRef({ onToken, onLoadError });
  callbacks.current = { onToken, onLoadError };

  useImperativeHandle(ref, () => ({
    reset() {
      callbacks.current.onToken("");
      if (widgetId.current !== null) window.turnstile?.reset(widgetId.current);
    }
  }));

  useEffect(() => {
    let gone = false;
    loadScript()
      .then(() => {
        if (gone || !boxRef.current) return;
        widgetId.current = window.turnstile.render(boxRef.current, {
          sitekey: isLocal ? TEST_SITE_KEY : SITE_KEY,
          action: "nominate",
          theme: "light",
          size: "flexible", // fills the width on phones
          callback: (token) => callbacks.current.onToken(token),
          "expired-callback": () => callbacks.current.onToken(""),
          "error-callback": () => callbacks.current.onToken("")
        });
      })
      .catch(() => {
        if (!gone) callbacks.current.onLoadError?.();
      });

    return () => {
      gone = true;
      if (widgetId.current !== null) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  return <div className="turnstile" ref={boxRef} />;
});

export default Turnstile;
