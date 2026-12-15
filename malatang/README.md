# Lucky Malatang

A cozy malatang mini-game. Build a bowl, put your name on the order, eat it with tea and fruit, then tear open a fortune cookie written for you.

Static site, no build step. Open `index.html` directly or serve the folder (`python3 -m http.server`).

## Files
- `index.html` — three scenes (shop, builder, table) plus the order, cooking and cookie dialogs
- `css/style.css` — palette, components, responsive rules (portrait phones get their own scene layouts)
- `js/data.js` — generated from the asset pack's `menu.json` + `fortunes.json`; each item has a `status`
  (`menu-reference`, `verified`, `custom`, `needs-confirmation`) for checking against the live MalaTown menus
- `js/app.js` — state, bowl layering, drag, undo, meal, cookie, fortune export
- `assets/` — PNGs from the Lucky Malatang pack (scenes converted to JPEG)

## Fonts (to do)
Create an Adobe Fonts Web Project containing **Petala** (`petala-pro`) and **Minute** (`minute`) and paste its
stylesheet `<link>` into the comment at the top of `index.html`. Until then the site uses system fallbacks, and the
saved fortune image tells the user it was drawn with a backup font.
