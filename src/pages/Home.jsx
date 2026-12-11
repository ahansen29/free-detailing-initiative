import { Link } from "react-router";
import Journey from "../components/Journey.jsx";
import Pop from "../components/Pop.jsx";
import BeforeAfter from "../components/BeforeAfter.jsx";
import { StoryCard, VideoCard, VideoPlaceholder } from "../components/EpisodeCards.jsx";
import { episodes, youtubeId, tiktokId } from "../lib/episodes.js";
import { SOCIAL } from "../lib/site.js";
import { usePage } from "../lib/usePage.js";

export default function Home() {
  usePage("", "Hi, I'm Anthony. I detail cars for free for people around Phoenix and film it for TikTok and YouTube. Nominate a car.");

  const withPhotos = episodes.filter((ep) => ep.before && ep.after);
  const featured = withPhotos.find((ep) => ep.featured) || withPhotos[0];
  const withVideo = episodes.filter((ep) => youtubeId(ep.youtube) || tiktokId(ep.tiktok));

  return (
    <>
      {/* 1. Who I am */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">Buckeye, AZ &middot; Veteran-run</span>
            <h1>Hi, I'm Anthony. I detail cars <span className="swipe">for free.</span></h1>
            <p className="lead">
              {/* EDIT: one or two short sentences, in your words */}
              For people around Phoenix who could use a little help. No catch. I film every one for TikTok and YouTube.
            </p>
            <div className="btn-row">
              <Link className="btn" to="/nominate">Nominate a car</Link>
              <Link className="btn btn--secondary" to="/gallery">Watch the videos</Link>
            </div>
          </div>
          {/* EDIT: replace this box with a photo of you in the garage with a shiny car. Put the photo in
              public/images/hero.jpg, then swap the <p> below for:
              <img src="/images/hero.jpg" alt="Anthony in the garage next to a freshly detailed car" width="840" height="1050" /> */}
          <div className="hero-photo">
            <p className="label">Photo of you in the garage goes here</p>
          </div>
        </div>
      </section>

      {/* 2. What I do */}
      <section className="section section--sunk" aria-labelledby="what-heading">
        <div className="wrap">
          <h2 id="what-heading">What I do</h2>
          <p className="lead">I give free details to people around Phoenix and film the whole thing. Every car goes down the same five-stop road.</p>
          <Journey />
        </div>
      </section>

      {/* 3. Why I do it */}
      <section className="section tint-1" aria-labelledby="why-heading">
        <div className="wrap why-grid">
          <h2 id="why-heading" className="visually-hidden">Why I do it</h2>
          <p className="quote">&ldquo;My goal is to spread as much joy and positivity as I can.&rdquo;</p>
          <div>
            <p className="lead">After five years in the Air Force, I started a detailing business and burned out in a year. That's when I figured it out: I was never in it for the money. I was in it for the moment someone sees their car and lights up, and for the trust it takes to hand me the keys to the second-biggest thing they own.</p>
            <Link to="/mission">Read my story</Link>
          </div>
        </div>
      </section>

      {/* 4. Portfolio: one featured before/after, then a card per finished car */}
      <section className="section tint-4" aria-labelledby="portfolio-heading">
        <div className="wrap">
          <h2 id="portfolio-heading">The work</h2>
          <p className="lead">Every car here got a free detail.{featured && " Drag the slider to see the difference."}</p>
          {featured && (
            <div className="featured">
              <BeforeAfter
                ep={featured}
                big
                caption={`Free Detail #${featured.number}${featured.title ? ` · ${featured.title}` : ""}`}
              />
            </div>
          )}
          {episodes.length ? (
            <div className="grid grid--3">
              {episodes.slice(0, 6).map((ep) => <StoryCard key={ep.number} ep={ep} />)}
            </div>
          ) : (
            <p className="muted">The first free detail is coming soon.</p>
          )}
          {episodes.length > 0 && (
            <div className="btn-row">
              <Link className="btn btn--secondary" to="/gallery">See every car</Link>
            </div>
          )}
        </div>
      </section>

      {/* 5. Feel-good videos: scrolls sideways on phones, a grid on computers */}
      <section className="section tint-5" aria-labelledby="videos-heading">
        <div className="wrap">
          <h2 id="videos-heading">Feel-good videos</h2>
          <p className="lead">The reactions, the transformations, the people.</p>
        </div>
        <div className="video-row" tabIndex="0" aria-label="Videos, scroll sideways">
          {withVideo.length ? withVideo.map((ep) => <VideoCard key={ep.number} ep={ep} />) : <VideoPlaceholder />}
        </div>
        <div className="wrap">
          <div className="btn-row">
            <a className="btn" href={SOCIAL.tiktok} rel="noopener">Follow on TikTok</a>
            <a className="btn btn--secondary" href={SOCIAL.youtube} rel="noopener">Subscribe on YouTube</a>
          </div>
        </div>
      </section>

      {/* 6. Nominate */}
      <section className="section tint-3" aria-labelledby="nom-heading">
        <Pop className="wrap narrow">
          <h2 id="nom-heading">Know someone who could use a free detail?</h2>
          <p className="lead">Tell me about the car and the person who drives it. You can nominate yourself, too.</p>
          <div className="btn-row">
            <Link className="btn" to="/nominate">Nominate a car</Link>
          </div>
        </Pop>
      </section>
    </>
  );
}
