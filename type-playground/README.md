# Type Playground — One-Off Build 5 (Sensor Play)

Shake the phone to move a small black creature. Every character it touches turns into a white glyph on a flat palette disc, and the creature grows. When its diameter reaches the short viewport side minus 48 px, it strains (`> <`, 1.5 s), overloads (`× ×`, 1.5 s), then bursts. The glyph particles scatter and regroup (positions only), and the page switches to a fixed A4 specimen poster for the round's typeface.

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
- Phone: `devicemotion` (gravity-free acceleration when available, otherwise high-passed). iOS shows an **Enable motion** button for the permission prompt.
- Fallback (denied/unsupported/desktop): drag the creature, the **Shake** button, or arrow keys.
- `prefers-reduced-motion`: no tremble, no scatter; a short cross-fade to the poster.

## AI disclosure
No runtime AI. The history and applications text is a reviewed local paragraph per face (designer, foundry, year, model), not generated at runtime. AI (Claude) was used as a development assistant to write the code and draft that copy; verify the copy against the linked Adobe Fonts pages before submitting.

## Tested (2026-11-30)
- Desktop Chrome on localhost: all 9 faces load; drag-feeding runs the full timeline (STRAIN at 0 s, OVERLOAD at 1.5 s, explosion at 3 s); poster renders.
- All 9 posters checked programmatically: specimen, title (48 pt), subtitle (30 pt), history (10 pt) and applications (8 pt) fit their slots without clipping.
- **Not yet tested:** real-phone shake over HTTPS (iOS permission flow, Android motion). Test on a device before submitting.
