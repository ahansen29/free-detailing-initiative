// Photos come from src/data/photos.json and show on the Photos page, newest first
// (the top of the file is shown first). The photo files go in public/images/photos/.
//
// One entry per photo:
//   { "src": "/images/photos/civic-wheels.jpg",
//     "alt": "Freshly cleaned wheel on a silver sedan",   <- describe it (required)
//     "caption": "Wheels on Free Detail #1",               <- optional, shows in the viewer
//     "episode": 1 }                                       <- optional, links to that episode
//
// Before you add a photo: blur license plates, keep addresses and house numbers out,
// and only show a face with that person's OK.
// Tip: resize photos to about 1600px on the long side so they load fast on phones.
import raw from "../data/photos.json";

export const photos = raw.filter((p) => p && p.src);
