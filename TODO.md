# Todo

## Now

- Write the final texts in `js/lang.js` (slogan, intro, the line under each project); the current ones are drafts
- Replace the stand-in links on Hermes and Triton (`#hermes`, `#triton`) with real ones
- Run make configure-repo once
- Delete the merged remote branches (blocked from the Claude proxy, do it from
  a laptop): `blueprint-board`, `blueprint-live`, `card-texts`,
  `content-and-motion`, `phone-cards-fit`, `phone-free-roam`,
  `restore-and-blueprint`. Keep or close `blueprint-section` and
  `remove-versions-phone-spacing`, which are not merged and have no open PR.

## Next

- Adopt the Streamline design system (design-system@v0.2.0) in place of the blueprint-paper CDN link
- Link the Eat the king section to the game once its page is live
- Croatian texts for the new sections, then show the language switch again
- Keep `img/pieces/` in step with `fow-chess` `web/src/pieces/` when the set changes

## Later

- three.js is 690 KB for one object; a smaller build or hand-written WebGL would cut that
- A smoke test (HTML validity, links resolve) so `make test` does something

## Done

- 0.4.0: the title's 3D object; phones get the title lower and in three rows
- 0.3.0: overview homepage (slogan, a section per project), old page in `archive/2026-11/`
- 0.1.0: the homepage as it stands
