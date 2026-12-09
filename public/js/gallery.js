/* =========================================================
   gallery.js — builds everything episode-related from
   /data/episodes.json:
   - Home page:    #portfolio-featured (one big before/after),
                   #portfolio-grid (a card per finished car, max 6),
                   #video-row (tall video cards that link out).
   - Gallery page: #episode-list (every episode, newest first,
                   with the embedded video).
   Everything is built with textContent (never innerHTML) so
   nothing in the JSON can inject code into the page.

   Fields per episode (all optional except number):
     number, title, date, location, summary,
     youtube, tiktok          - normal video links
     before, after            - photo paths (plates blurred!)
     alt_before, alt_after    - describe the photos
     thumb                    - a tall thumbnail for the video card
     featured: true           - show it as the big slider on the home page
   ========================================================= */

(function () {
  "use strict";

  var listEl = document.getElementById("episode-list");
  var featuredEl = document.getElementById("portfolio-featured");
  var gridEl = document.getElementById("portfolio-grid");
  var moreEl = document.getElementById("portfolio-more");
  var videoRowEl = document.getElementById("video-row");
  if (!listEl && !featuredEl && !gridEl && !videoRowEl) return; // nothing to fill on this page

  var SOON = "The first free detail is coming soon.";

  fetch("/data/episodes.json", { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("Could not load episodes");
      return res.json();
    })
    .then(function (episodes) {
      // Newest (highest number) first
      episodes.sort(function (a, b) { return b.number - a.number; });
      var withPhotos = episodes.filter(function (ep) { return ep.before && ep.after; });

      if (listEl) {
        fill(listEl, episodes.length ? episodes.map(buildEpisode) : [message(SOON)]);
      }

      // Home: featured slider = the episode marked "featured", else the newest with photos
      if (featuredEl) {
        var featured = withPhotos.filter(function (ep) { return ep.featured; })[0] || withPhotos[0];
        if (featured) {
          var ba = beforeAfter(featured);
          ba.append(el("figcaption", "caption", "Free Detail #" + featured.number + (featured.title ? " · " + featured.title : "")));
          fill(featuredEl, [ba]);
        } else {
          featuredEl.hidden = true;
        }
      }

      // Home: up to 6 story cards
      if (gridEl) {
        fill(gridEl, episodes.length ? episodes.slice(0, 6).map(storyCard) : [message(SOON)]);
        if (moreEl) moreEl.hidden = !episodes.length;  // the gallery has the full videos
      }

      // Home: video cards for episodes that have a video link
      if (videoRowEl) {
        var withVideo = episodes.filter(function (ep) { return youtubeId(ep.youtube) || tiktokId(ep.tiktok); });
        fill(videoRowEl, withVideo.length ? withVideo.map(videoCard) : [videoPlaceholder()]);
      }
    })
    .catch(function () {
      var msg = "Episodes couldn't load right now. Please try again later.";
      [listEl, gridEl].forEach(function (node) { if (node) fill(node, [message(msg)]); });
      if (featuredEl) featuredEl.hidden = true;
      if (videoRowEl) videoRowEl.hidden = true;
    });

  function fill(node, children) {
    node.replaceChildren.apply(node, children);
  }

  /* ---------- Story card (home portfolio grid) ---------- */
  function storyCard(ep) {
    var card = el("article", "story-card s5 pop");
    if (ep.after) {
      var photo = img(ep.after, ep.alt_after || "The car after its free detail");
      photo.className = "story-photo";
      card.append(photo);
    }
    var body = el("div", "story-body");
    body.append(stageBadge(5, "Free Detail #" + ep.number), el("h3", "title", ep.title || ""));
    if (ep.date || ep.location) {
      body.append(el("p", "caption", [formatDate(ep.date), ep.location].filter(Boolean).join(" · ")));
    }
    if (ep.summary) body.append(el("p", "", ep.summary));
    var link = el("a", "", "Watch the reveal");
    link.href = "/gallery#ep-" + ep.number;
    body.append(link);
    card.append(body);
    return card;
  }

  /* ---------- Video card (home video row): links out to TikTok / YouTube ---------- */
  function videoCard(ep) {
    var yt = youtubeId(ep.youtube);
    var href = yt ? "https://www.youtube.com/shorts/" + yt : ep.tiktok;
    var a = el("a", "video-card pop");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    var thumb = el("div", "video-thumb");
    if (ep.thumb) {
      var t = img(ep.thumb, "");
      thumb.append(t);
    }
    var play = el("span", "video-play", "\u25B6");
    play.setAttribute("aria-hidden", "true");
    thumb.append(play, el("span", "video-platform", yt ? "Shorts" : "TikTok"));
    var body = el("div", "video-body");
    body.append(el("h3", "", ep.title || "Free Detail #" + ep.number),
      el("p", "caption", "Free Detail #" + ep.number + " · opens " + (yt ? "YouTube" : "TikTok")));
    a.append(thumb, body);
    return a;
  }

  function videoPlaceholder() {
    var card = el("div", "video-card video-card--empty");
    var thumb = el("div", "video-thumb");
    thumb.append(el("span", "video-platform", "Soon"));
    var body = el("div", "video-body");
    body.append(el("h3", "", "Videos are on the way"), el("p", "caption", "Follow along on TikTok and YouTube."));
    card.append(thumb, body);
    return card;
  }

  function stageBadge(n, text) {
    var b = el("span", "badge s" + n);
    b.append(el("span", "badge-num", "0" + n), document.createTextNode(text));
    return b;
  }

  /* ---------- Build one episode card ---------- */
  function buildEpisode(ep) {
    var card = el("article", "episode pop");
    card.id = "ep-" + ep.number;   // so story cards can link straight to it

    // Top: "05 · Free Detail #N" badge, title, meta line, summary
    var body = el("div", "episode-body");
    var badge = el("span", "badge s5");
    badge.append(el("span", "badge-num", "#" + ep.number), document.createTextNode("Free Detail"));
    body.append(badge, el("h3", "title", ep.title || ""));
    if (ep.date || ep.location) {
      body.append(el("p", "caption", [formatDate(ep.date), ep.location].filter(Boolean).join(" · ")));
    }
    if (ep.summary) body.append(el("p", "", ep.summary));
    card.append(body);

    // Bottom: before/after slider (only if both photos are set) + the video
    var media = el("div", "episode-media");
    if (ep.before && ep.after) media.append(beforeAfter(ep));
    media.append(buildVideo(ep));
    card.append(media);
    return card;
  }

  /* ---------- Before/after slider ----------
     A range input sits invisibly on top of the photos. Dragging it (or using the
     arrow keys) moves --pos, which the CSS uses to reveal more or less "before". */
  function beforeAfter(ep) {
    var fig = el("figure", "ba");
    var frame = el("div", "ba-frame");

    var after = el("div", "ba-layer ba-after");
    after.append(img(ep.after, ep.alt_after || "After the detail"));
    var before = el("div", "ba-layer ba-before");
    before.append(img(ep.before, ep.alt_before || "Before the detail"));

    var range = document.createElement("input");
    range.type = "range";
    range.className = "ba-range";
    range.min = "0";
    range.max = "100";
    range.value = "50";
    range.setAttribute("aria-label", "Slide to compare before and after");
    range.addEventListener("input", function () {
      frame.style.setProperty("--pos", range.value + "%");
    });

    var handle = el("span", "ba-handle");
    handle.setAttribute("aria-hidden", "true");

    frame.append(after, before, el("span", "ba-tag ba-tag--before", "Before"),
      el("span", "ba-tag ba-tag--after", "After"), handle, range);
    fig.append(frame);
    return fig;
  }

  /* ---------- Video embed: YouTube Shorts first, then TikTok ---------- */
  function buildVideo(ep) {
    var yt = youtubeId(ep.youtube);
    var tt = tiktokId(ep.tiktok);
    var frame = el("div", "video-frame");
    var label = "Video: Free Detail #" + ep.number + (ep.title ? ", " + ep.title : "");

    if (yt) {
      // youtube-nocookie = fewer cookies until the viewer presses play
      frame.append(iframe("https://www.youtube-nocookie.com/embed/" + yt, label));
    } else if (tt) {
      frame.classList.add("video-frame--tiktok");
      frame.append(iframe("https://www.tiktok.com/embed/v2/" + tt, label));
    } else {
      frame.classList.add("video-frame--empty");
      frame.append(el("div", "video-placeholder", "Video coming soon"));  // shows until you add a link
    }
    return frame;
  }

  function iframe(src, title) {
    var f = document.createElement("iframe");
    f.src = src;
    f.title = title;            // screen readers announce this
    f.loading = "lazy";         // don't load until scrolled near
    f.allow = "encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    return f;
  }

  // Pull the video ID out of any normal YouTube link. Only letters, numbers, - and _ are kept.
  // Works for: youtube.com/shorts/ID, youtube.com/watch?v=ID, youtu.be/ID
  function youtubeId(url) {
    if (!url) return "";
    var m = String(url).match(/(?:shorts\/|v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,20})/);
    return m ? m[1] : "";
  }

  // Pull the numeric video ID out of a TikTok link: tiktok.com/@you/video/1234567890
  function tiktokId(url) {
    if (!url) return "";
    var m = String(url).match(/video\/(\d{8,25})/);
    return m ? m[1] : "";
  }

  function img(src, alt) {
    var i = document.createElement("img");
    i.src = src;
    i.alt = alt;
    i.loading = "lazy";
    i.decoding = "async";
    return i;
  }

  /* ---------- Small helpers ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function message(text) {
    return el("p", "muted", text);
  }

  // "2026-12-01" -> "Dec 1, 2026"
  function formatDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
})();
