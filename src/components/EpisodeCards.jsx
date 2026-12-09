// The three ways an episode shows up: story card (home), video card (home row),
// and the full episode card (gallery page).
import { Link } from "react-router";
import Pop from "./Pop.jsx";
import Badge from "./Badge.jsx";
import BeforeAfter from "./BeforeAfter.jsx";
import VideoEmbed from "./VideoEmbed.jsx";
import { metaLine, youtubeId } from "../lib/episodes.js";

export function StoryCard({ ep }) {
  return (
    <Pop as="article" className="story-card s5">
      {ep.after && (
        <img className="story-photo" src={ep.after} alt={ep.alt_after || "The car after its free detail"} loading="lazy" decoding="async" />
      )}
      <div className="story-body">
        <Badge stage={5}>Free Detail #{ep.number}</Badge>
        {ep.title && <h3 className="title">{ep.title}</h3>}
        {metaLine(ep) && <p className="caption">{metaLine(ep)}</p>}
        {ep.summary && <p>{ep.summary}</p>}
        <Link to={`/gallery#ep-${ep.number}`}>Watch the reveal</Link>
      </div>
    </Pop>
  );
}

// Links out to TikTok / YouTube, where the video plays full screen
export function VideoCard({ ep }) {
  const yt = youtubeId(ep.youtube);
  const href = yt ? `https://www.youtube.com/shorts/${yt}` : ep.tiktok;
  const thumb = ep.thumb || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : "");
  return (
    <Pop as="a" className="video-card" href={href} target="_blank" rel="noopener">
      <div className="video-thumb">
        {thumb && <img src={thumb} alt="" loading="lazy" decoding="async" />}
        <span className="video-play" aria-hidden="true">{"▶"}</span>
        <span className="video-platform">{yt ? "Shorts" : "TikTok"}</span>
      </div>
      <div className="video-body">
        <h3>{ep.title || `Free Detail #${ep.number}`}</h3>
        <p className="caption">Free Detail #{ep.number} &middot; opens {yt ? "YouTube" : "TikTok"}</p>
      </div>
    </Pop>
  );
}

export function VideoPlaceholder() {
  return (
    <div className="video-card video-card--empty">
      <div className="video-thumb"><span className="video-platform">Soon</span></div>
      <div className="video-body">
        <h3>Videos are on the way</h3>
        <p className="caption">Follow along on TikTok and YouTube.</p>
      </div>
    </div>
  );
}

export function EpisodeCard({ ep }) {
  return (
    <Pop as="article" className="episode" id={`ep-${ep.number}`}>
      <div className="episode-body">
        <Badge stage={5} num={`#${ep.number}`}>Free Detail</Badge>
        {ep.title && <h3 className="title">{ep.title}</h3>}
        {metaLine(ep) && <p className="caption">{metaLine(ep)}</p>}
        {ep.summary && <p>{ep.summary}</p>}
      </div>
      <div className="episode-media">
        {ep.before && ep.after && <BeforeAfter ep={ep} />}
        <VideoEmbed ep={ep} />
      </div>
    </Pop>
  );
}
