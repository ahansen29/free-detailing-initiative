// The frame around every page: header, the phone tab bar, the page, the footer.
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { SOCIAL } from "../lib/site.js";

// Simple line icons for the phone tab bar (drawn in ink, no emoji)
const ICONS = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10",
  story: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  details: "M5 4.5v15l14-7.5-14-7.5Z",
  photos: "M4 7h3l1.5-2h7L17 7h3v12H4V7Zm8 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  nominate: "M12 5v14M5 12h14"
};

function Icon({ name }) {
  return (
    <svg className="tab-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="brand" to="/">
            <img src="/images/logo/wordmark-line.svg" alt="Free Detail Guy, home" width="693" height="163" />
          </Link>
          {/* Full nav: tablets and computers. Phones use the tab bar at the bottom. */}
          <nav aria-label="Main" className="nav-desktop">
            <ul className="nav-list">
              <li><NavLink to="/" end>Home</NavLink></li>
              <li><NavLink to="/mission">My story</NavLink></li>
              <li><NavLink to="/gallery">The details</NavLink></li>
              <li><NavLink to="/photos">Photos</NavLink></li>
              <li><NavLink to="/book">Plans</NavLink></li>
              <li><NavLink to="/support">Support</NavLink></li>
              <li><NavLink to="/nominate" className="nav-cta">Nominate a car</NavLink></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* key = pathname: each new page fades in */}
      <main id="main" key={pathname} className="page">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <img className="footer-mark" src="/images/logo/wordmark-line-reversed.svg" alt="Free Detail Guy" width="693" height="163" loading="lazy" />
            <p className="footer-closer">
              If you're in the Phoenix area and want to nominate yourself &mdash; or someone who really needs a detail &mdash;
              comment below! My goal is to spread as much joy and positivity as I can.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="footer-links">
              <li><a href={SOCIAL.tiktok} rel="noopener">TikTok</a></li>
              <li><a href={SOCIAL.youtube} rel="noopener">YouTube</a></li>
              <li><a href={SOCIAL.instagram} rel="noopener">Instagram</a></li>
              <li><Link to="/photos">Photos</Link></li>
              <li><Link to="/nominate">Nominate a car</Link></li>
              <li><Link to="/book">Maintenance plan</Link></li>
              <li><Link to="/support">Support the mission</Link></li>
              <li><Link to="/privacy">Privacy</Link></li>
            </ul>
          </nav>
          <p className="footer-small">Buckeye, Arizona &middot; Veteran-run &middot; &copy; 2026 Free Detail Guy</p>
        </div>
      </footer>

      {/* Phone tab bar: always in reach of a thumb. Nominate is the big button in the middle. */}
      <nav aria-label="Main" className="tabbar">
        <NavLink to="/" end><Icon name="home" /><span>Home</span></NavLink>
        <NavLink to="/mission"><Icon name="story" /><span>My story</span></NavLink>
        <NavLink to="/nominate" className="tab-cta">
          <span className="tab-cta-btn"><Icon name="nominate" /></span>
          <span>Nominate</span>
        </NavLink>
        <NavLink to="/gallery"><Icon name="details" /><span>Videos</span></NavLink>
        <NavLink to="/photos"><Icon name="photos" /><span>Photos</span></NavLink>
      </nav>

      {/* Back/forward keeps your place; new pages start at the top (or at #anchor) */}
      <ScrollRestoration />
    </>
  );
}
