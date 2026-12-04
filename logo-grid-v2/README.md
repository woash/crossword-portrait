# Logo grid — version 2

Local preview: http://127.0.0.1:8766/logo-grid-v2/

Published separately at https://woash.github.io/crossword-portrait/logo-grid-v2/. Version 1 remains in `logo-hover/`.

Paste `webflow-embed.html` into a Webflow Code Embed element and publish your Webflow page.

The transparent section uses an invisible 52 × 36 square grid, a centered stacked SVG logo, and the three project images from version 1. A fresh random layout is generated on every load. Colored tiles move and gently merge into vacant cells. At intervals one tile expands into a project image, closes, and another opens. Expansion checks keep tiles clear of one another and the logo. Hover or keyboard focus holds an open preview; clicking opens the work page. A pause control appears on hover or focus. Reduced-motion preferences disable the automatic sequence.

Edit the square arrangement and timing in `app.js`, project URLs in `projects.json`, and colors/layout in `style.css`. The supplied PNG is preserved as `assets/logo-reference.png`; `assets/logo.svg` uses the original vector letterforms stacked to match the storyboard.

Preview from the portfolio workspace with:

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```
