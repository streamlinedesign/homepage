# homepage

The Streamline homepage: one static page with the slogan and an overview of
what Streamline is building, published at
https://streamlinedesign.github.io/homepage/ from `main` by GitHub Pages.

## Run

`make dev` serves the repo on http://localhost:4140 (port from `.env`, see
`.env.example`). There is no build step and no tests.

## Layout

- `index.html`: the page: the intro, then one section per project (Eat the
  king, Blueprint CSS, Hermes, Triton), each with its logo and a thin rule.
- `css/`: tokens, base styles, the Geist font face, and `home.css` with the
  layout and each project's line colour (at the top of the file).
- `js/`: every text in EN and HR (`lang.js`), theme toggle, and `reveal.js`,
  which lets things drift in as they scroll into view. The language switch is
  `hidden` in `index.html` for now.
- `js/hero3d.js`, `js/vendor/`: the title's 3D object and three.js 0.170 (MIT,
  licence beside it), loaded last and only where motion is welcome.
- `fonts/`: Geist woff2 files.
- `img/logos/`: the Hermes and Triton logos, from the Daedalus design system (Logos).
- `img/pieces/`: the Eat the king piece set, copied from `fow-chess` `web/src/pieces/`.
- `archive/2026-11/`: the homepage as it was before the rework, self-contained.

## Open

See `TODO.md`.
