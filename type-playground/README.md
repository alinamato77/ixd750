# Type Playground — One-Off Build 5 (Sensor Play)

Tilt and shake the phone. Gravity, inertia and collisions act on the black creature **and** every background character: tilt and everything rolls and piles up; shake and everything is thrown along the shake, bounces off the edges, spins and collides. When the creature touches a character it becomes a white character on a solid palette disc (no outline); discs keep colliding and can stack. The creature grows smoothly to at most 2× its original diameter, and its eyes turn `> <` whenever it hits an edge.

When 51 % of the characters are converted, the 3-second ending runs: 0–1 s trembling with `> <` while every character is pulled toward the creature, 1–2 s `× ×`, 2–3 s the creature bursts and the characters fly into four stacks. The four stacks then burst and the discs settle only on the black parts of the poster's four sections (facial expression, title, history, recommended applications), tracing their shapes, while the outermost characters of each stack line up along the poster's outline. The disc colour then fades away so the characters turn black, and the static A4 poster replaces them. Only positions and rotations animate; character size never changes.

Live: https://alinamato77.github.io/ixd750/type-playground/

## Stack
Static HTML + ES modules, Canvas 2D for the game, CSS Grid (12 × 12, A4, container-query units) for the poster. No build step, no libraries.

- `game.js`: font verification, state machine `READY → FEEDING → STRAIN → OVERLOAD → EXPLOSION → POSTER`, device motion, fallback input, collision, timeline, explosion.
- `poster.js`: fills the fixed template and steps sizes down within the spec ranges if text would overflow.
- `content.js`: palette, typeface catalog, reviewed history/application copy.

## Typefaces (Adobe Fonts web kit `yqv5mhk`, all weight 400)
| Course classification | Face |
|---|---|
| Humanist | Adobe Jenson Pro |
| Garalde | Adobe Garamond Pro |
| Transitional | Adobe Caslon Pro (listed as "Adobe Caslon" under Transitional in the course list) |
| Didone | Filosofia |
| Slab-serif | Chaparral Pro |
| Lineale Humanist | Myriad Pro |
| Lineale Grotesque | News Gothic Std (its 400 weight is named "Medium") |
| Lineale Neo-grotesque | Neue Haas Unica |
| Lineale Geometric | Futura PT (Book = 400) |

Fonts are served by Adobe Fonts under the kit's domain list (`alinamato77.github.io`, localhost). No font files are in this repo. At start the game calls `document.fonts.load()` for each face and only picks among faces that actually loaded; if none load, it stops rather than substituting.

## Input
- Tilt (`deviceorientation`) sets the direction of gravity. The angle the phone is held at when the round starts counts as level.
- Shake (`devicemotion`): the creature follows the phone's acceleration continuously (thrown the opposite way, like a ball in a box) and is lighter and livelier than the characters, which only react to shake peaks and more weakly. Short buzz on edge hits (Android).
- Add `?debug` to the URL to see live sensor readings (event count, shake, tilt) on screen.
- iOS shows an **Enable motion** button for the permission prompt.
- Fallback (denied/unsupported/desktop): the **Shake** button (three alternating left–right shakes), dragging the creature, or holding arrow keys to tilt.
- `prefers-reduced-motion`: no trembling or particle flight; a short cross-fade to the poster.

## Poster
A4 portrait, white, 12 × 12 grid (12 mm margins, 2 mm gutters), regular weight, black only, the round's typeface throughout. Four vertical sections: facial expression made of punctuation (cols 3–10, rows 1–6), classification 48 pt + typeface name 30 pt (rows 7–8), history 9–10 pt (cols 3–10, rows 9–10), recommended applications 7–8 pt (cols 3–10, rows 11–12). Sizes step down within those ranges only if text would overflow.

## AI disclosure
No runtime AI. The history and applications text is a reviewed local paragraph per face (designer, foundry, year, model), not generated at runtime. AI (Claude) was used as a development assistant to write the code and draft that copy; verify the copy against the linked Adobe Fonts pages before submitting.

## Tested (2026-12-01)
- Desktop Chrome, localhost, simulated sensor events: tilt makes the creature and ~700 characters roll and pile against the edge; the Shake button throws everything; physics step ≈ 1–9 ms and drawing ≈ 2 ms per frame for ~700 characters.
- Ending order verified: STRAIN → OVERLOAD → EXPLOSION (four stacks) → RECOMPOSE → POSTER; creature radius ends at exactly 2× the start radius. Replay resets everything.
- All 9 posters fit at full sizes (title 48, name 30, history 10, applications 8 pt).
- **Not yet tested:** real-phone tilt/shake over HTTPS (iOS permission flow, Android). Test on a device before submitting.
