// Episodes come from src/data/episodes.json. They are built into the site,
// so they show instantly (no loading). Edit the JSON, push, and the site updates.
//
// Fields per episode (all optional except number):
//   number, title, date ("2026-12-01"), location, summary,
//   youtube, tiktok          - normal video links
//   before, after            - photo paths, e.g. "/images/episodes/1-before.jpg" (plates blurred!)
//   alt_before, alt_after    - describe the photos
//   thumb                    - a tall thumbnail for the video card
//   featured: true           - show it as the big slider on the home page
import raw from "../data/episodes.json";

// Newest (highest number) first
export const episodes = [...raw].sort((a, b) => b.number - a.number);

// Pull the video ID out of any normal YouTube link. Only letters, numbers, - and _ are kept.
// Works for: youtube.com/shorts/ID, youtube.com/watch?v=ID, youtu.be/ID
export function youtubeId(url) {
  const m = String(url || "").match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,20})/);
  return m ? m[1] : "";
}

// Pull the numeric video ID out of a TikTok link: tiktok.com/@you/video/1234567890
export function tiktokId(url) {
  const m = String(url || "").match(/video\/(\d{8,25})/);
  return m ? m[1] : "";
}

// "2026-12-01" -> "Dec 1, 2026"
export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function metaLine(ep) {
  return [formatDate(ep.date), ep.location].filter(Boolean).join(" · ");
}
