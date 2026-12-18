# Changelog

All notable changes, newest first. `make release` turns Unreleased into a version.

## [Unreleased]

- The Blueprint CSS card opens its page: the link no longer ends in a slash
  (`/blueprint-paper/homepage`, which is where GitHub Pages serves
  `docs/homepage.html`).
- The 3D object: pointing at another project while it is changing shape no
  longer flashes the outline of the shape before; the edges still showing
  fade from where they are.
- The 3D object's long thin triangles (the king's body, Triton's shelf) are cut
  into compact pieces, so they no longer fly as needles when it changes shape.
- Eat the king links to https://eat-the-king.org; Blueprint CSS links to its new
  page, https://streamlinedesign.github.io/blueprint-paper/homepage/.
- The 3D object's change of shape is smoother: every shape is cut into the same
  shards, each is paired with a near one of the next shape, and a wave runs
  across it. The edges let go, the shards fly a short arc in their own
  outline and settle, and the new edges are drawn in behind them.
- The 3D object morphs from one shape to the next (faces, edges and colours
  slide into place) instead of shrinking away and growing back.
- Phone: no "Our projects" button, and the 3D object is bigger.
- Hermes is "A Rust GUI library".
- Eat the king's chess pieces are hidden (`hidden` on `.pieces` in `index.html`;
  take it off to bring them back).
- Wide screens: the projects sit at the foot of the screen with room above them,
  have no line under them, and the 3D object stands a little lower.
- The intro line is now "A catalogue of software created by our team".
- The project lines have no full stop at the end.
- Every project has the same thin straight rule as Eat the king (the ticked and
  wavy rules are gone).
- On a phone the footer has no line above it.
- The footer reads "※ © 2026 Streamline".
- The projects sit higher: the intro no longer stretches to fill the screen, so
  on a phone the first project is on the first screen.
- The projects no longer slide in as they scroll into view; they are there at
  once (`js/reveal.js` is gone).
- The "In development" stamp is paper-coloured (the text colour, so ink in the
  light theme) and takes the place of the arrow on Hermes and Triton.
- The 3D object turns like a normal 3D viewer: a finger or mouse turns it both
  ways (a finger used to turn it sideways only), a bit faster, from a larger
  area, and it keeps its shape for longer after being turned. Scroll the page
  from outside that circle.
- The light behind the 3D object is paper-coloured instead of violet.
- The slogan is now "Crafting games & interfaces": two rows on every screen
  ("Crafting games", "& interfaces"), and on a wide screen the type is sized so
  the first row ends where the left pair of projects ends.
- 3D object: Hermes is now a book (the logo's two page bands) with the wings on
  its right, and the object is centred on the book, as if the wings were on both
  sides. Triton is three of the same books, one violet, on the shelf.
- Eat the king gets a thin straight line under the chess pieces, level with
  the other projects' rules.
- Wide screens: the page uses nearly the whole window instead of stopping at
  1440px, and the title follows the projects' grid: the slogan fills the
  left pair of columns and the 3D object is centred over the right pair.
- The Blueprint switch in the 3D object flips on every click or tap (or
  Enter) instead of on a timer.
- One 3D object beside the title (three.js in `js/vendor/`, `js/hero3d.js`):
  a faceted solid with drawn edges that changes between a king, a switch, a
  winged pillar and books, one per project. Pointing at a project shows its
  object, and dragging turns it all the way round. On a wide screen the
  slogan moves to the left and the object stands on the right; on tablets
  and phones it sits above the slogan. Not loaded with reduced motion.
- Phones: the title block sits lower on the first screen, and the slogan
  always runs in three rows.
- The slogan is now "Crafting tools, games and interfaces".
- Wide screens: the slogan runs in two centred rows and the "Our projects"
  button is hidden, since the projects are already on screen.
- Hermes and Triton carry an "In development" stamp: a single frame in
  the violet of their logos.
- The "Our projects" button jumps to the group of projects, not to the Eat
  the king link, so that link no longer shows its focus ring as a frame.
- Fix the page showing no text for returning visitors: their browser paired
  the new page with its cached copy of the old `js/lang.js`, which blanked
  every text it did not know. Styles and scripts now carry the version in
  their address, and an unknown text key leaves the page's own text alone.
- Texts: the button says "Our projects"; Eat the king uses the game's tagline;
  Hermes no longer mentions Daedalus OS; Triton says it is built with Hermes.
  No line under the Eat the king pieces.
- The homepage is now an overview of Streamline, one page that scrolls instead
  of the endless sheet: a centred slogan ("Building opinionated tools, games
  and interfaces") with a button, then Eat the king, Blueprint CSS, Hermes
  and Triton (side by side on a wide screen, two by two on a tablet), each with its logo, a line and a thin rule under it.
  One plain ground, dark unless the visitor switches it. Each section is
  one big link; Hermes and Triton have stand-in links for now. The Hermes and Triton logos are from the
  Daedalus design system.
- The zoom and lock controls are gone with the sheet (`js/canvas.js`,
  `css/suite.css`); `css/home.css` and `js/reveal.js` replace them.
- The HR/EN switch is hidden while the page is English only; the texts and the
  switch stay in `js/lang.js` and `index.html`.
- The page as it was is kept in `archive/2026-11/`, complete with its own
  styles, scripts, fonts and pictures.
- The fog of war chess card is now "Eat the king": its line, the game's piece
  set (SVGs from `fow-chess`), its version tag, and a link to the repo until
  the game has a public page.
- English is the default everywhere: project names now have English and
  Croatian versions, and an unknown language falls back to English.
- House conventions: `CLAUDE.md`, `Makefile`, `VERSION`, `TODO.md`, `README.md`,
  `.env.example`, CI and auto-PR workflows. `make dev` serves on port 4140.

## [0.1.0] - 2026-11-01

- Everything so far: the endless-sheet homepage with Projects and Blueprint
  sections, HR/EN switch, light and dark theme, zoom and lock controls,
  published on GitHub Pages.
