# Luxury Invitation Studio V2

A browser-based invitation designer. The application is static and runs entirely in the visitor's browser.

## Project structure

```text
/
├── index.html
├── favicon.svg
├── robots.txt
├── _headers
├── css/
│   ├── fonts.css
│   └── styles.css
├── js/
│   └── app.js
└── fonts/
    ├── *.woff2
    └── licenses/
```

## Features

- 13 event types
- Live invitation preview and editable event details
- Typography, colours, visual themes, backgrounds and layout controls
- Device-local draft save/load
- PNG export and browser print/PDF
- Custom background image stays on the user's device

## Local preview

Open `index.html` in a modern browser. No build step or server-side service is required.

## GitHub Pages

The site should be published from the repository root on the `main` branch after all application files are committed. The Pages workflow is configured separately.

**Deployment status:** source upload is in progress; do not consider the site live until the complete `index.html`, CSS, JavaScript and font assets are present and the published URL is checked.
