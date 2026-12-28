# nika mu

The website of nika mu, clothing from Baku. Vue 3, served by Node.

```
npm install
npm run dev      # work on it
npm run build    # typecheck and build to dist/
npm start        # serve dist/ on http://localhost:3000 (PORT to change)
```

`dist/` is plain files with relative paths, so any static host works too.

## Where things are

| | |
|---|---|
| `src/data/pieces.ts` | Names, texts and photographs of the pieces |
| `src/lib/contact.ts` | WhatsApp number and Instagram handle |
| `src/film/mark.ts` | Timing of the logo animation, shared by the site and the videos |
| `src/components/Intro.vue` | The opening: logo, oval window, film |
| `src/sections/` | The page, one file a section |
| `public/film/` | The hero film: `tall` for phones, `wide` (three panels) for the rest |
| `media/` | Videos to post: the logo animation, and the film ending on the Instagram board |
| `assets-src/` | Original pictures. `npm run images` resizes them into `public/` |
| `scripts/draw-logo.mjs` | The logo as vectors (`npm run logo`) |
| `scripts/clean-film.py` | How the Instagram logo and captions were taken off the film (one-off) |
| `film/` | Remotion project that renders the logo videos. The site does not use it |

The opening plays once per tab. Add `?nointro` to skip it, or open a new tab to see it again.

## To confirm with the house

- The names of the pieces (Champagne Drape, Petal Coat, Silver Wrap, Night Bloom Coat, Jacquard Set)
  are working names, and the fabrics are described from the photographs.
- The logo was redrawn from a small photograph. If an original vector exists, use it.
- The Instagram board is six posts from a screenshot, not a live feed.
