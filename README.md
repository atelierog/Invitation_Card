# Luxury Invitation Studio

A no-backend, browser-based invitation designer. No login, database, tracking or paid API. All fonts are self-hosted, so it works offline and makes **zero third-party requests**.

## Run locally
- Quickest: open `index.html` in a modern browser (works from `file://`).
- Or serve the folder: `python3 -m http.server 8000` then visit http://localhost:8000

## Deploy free (Cloudflare Pages)
1. Push this folder to a GitHub repository.
2. Cloudflare Pages → *Create project* → connect the repo.
3. Framework preset: **None**. Build command: *(empty)*. Output directory: `/` (project root).
4. The included `_headers` file automatically applies a strict Content-Security-Policy, caching and security headers.
Works equally on Netlify (`_headers` is supported), GitHub Pages (headers are ignored, app still works) or any static host.

## Features
- 13 occasion presets with editable copy (only unedited fields are replaced when you switch occasion)
- Heading/body fonts, sizes, text & accent colours, alignment, border style
- 6 luxury style presets, custom background colour, or your own background image with overlay
- Portrait (5:7), square and landscape (7:5) formats; text auto-shrinks if it would overflow
- PNG export at 2× or 3× (canvas-based, matches the preview), copy text, print / save as PDF
- Save/load a draft in the same browser (background images are not saved)
- **V3 bulk personalisation:** enter one recipient per line or import a CSV/TXT names file; generate up to 100 personalised high-quality PNGs in the browser; download each named PNG or all files in one ZIP. Duplicate names receive numbered suffixes. ZIP creation uses a built-in, offline ZIP writer (no paid service or third-party request).

## Project layout
```
index.html        page markup
css/styles.css    app + invitation styles
css/fonts.css     self-hosted @font-face rules
js/app.js         all logic (state → preview → PNG)
fonts/            WOFF2 files + OFL licences (Playfair Display, Cormorant Garamond, Montserrat, DM Sans, Great Vibes)
_headers          Cloudflare Pages / Netlify security headers (CSP etc.)
favicon.svg, robots.txt
```

## Notes
- Fonts cover Latin and Latin-Extended. Other scripts (e.g. Devanagari) display and export using the device's system font.
- The Content-Security-Policy forbids inline scripts/styles; keep new code in `js/` and `css/`.


## Invitation hierarchy and typography

- Heading controls include weight (regular through bold), upright/italic style, uppercase/title-case lettering, and letter spacing.
- Date, time, venue, dress code, and RSVP are rendered as clearly labelled event-detail rows. ISO dates entered as YYYY-MM-DD are formatted as a readable full date; other date text is preserved.
- The same DOM layout and typography are used by the preview and the existing Canvas PNG renderer.
