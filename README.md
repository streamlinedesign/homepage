# homepage

The Streamline homepage: one static page listing the projects, published at
https://streamlinedesign.github.io/homepage/ from `main` by GitHub Pages.

## Run

`make dev` serves the repo on http://localhost:4140 (port from `.env`, see
`.env.example`). There is no build step and no tests.

## Layout

- `index.html`: the page. Project cards and their version badges are edited here.
- `css/`: tokens, base styles, the suite layout, the Geist font face.
- `js/`: endless sheet (`canvas.js`), HR/EN texts (`lang.js`), theme toggle.
- `fonts/`: Geist woff2 files.
- `img/pieces/`: the Eat the king piece set, copied from `fow-chess` `web/src/pieces/`.

## Open

See `TODO.md`.
