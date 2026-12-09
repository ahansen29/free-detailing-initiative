import { useState } from "react";
import { youtubeId, tiktokId } from "../lib/episodes.js";

// A video that only loads when tapped. Until then it's a light picture with a
// play button, so pages stay fast on phones (a YouTube or TikTok player is heavy).
export default function VideoEmbed({ ep }) {
  const [playing, setPlaying] = useState(false);
  const yt = youtubeId(ep.youtube);
  const tt = tiktokId(ep.tiktok);
  const label = `Free Detail #${ep.number}${ep.title ? `, ${ep.title}` : ""}`;

  if (!yt && !tt) {
    return (
      <div className="video-frame video-frame--empty">
        <div className="video-placeholder">Video coming soon</div>
      </div>
    );
  }

  const src = yt
    ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0`
    : `https://www.tiktok.com/embed/v2/${tt}?autoplay=1`;
  const thumb = ep.thumb || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : "");

  return (
    <div className={`video-frame ${tt && !yt ? "video-frame--tiktok" : ""}`}>
      {playing ? (
        <iframe
          src={src}
          title={`Video: ${label}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="video-facade" onClick={() => setPlaying(true)}>
          {thumb && <img src={thumb} alt="" loading="lazy" decoding="async" />}
          <span className="video-play" aria-hidden="true">{"▶"}</span>
          <span className="visually-hidden">Play video: {label}</span>
          <span className="video-platform">{yt ? "Shorts" : "TikTok"}</span>
        </button>
      )}
    </div>
  );
}
