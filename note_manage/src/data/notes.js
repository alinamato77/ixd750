// Sample note content (hi-fi//v6.3): the "Reading list" page and its longer Dec 14 scan.
export const NOTE = {
  title: 'Reading list',
  date: 'Dec 12',
  category: 'Notebooks',
  meta: 'Dec 12   /   Notebooks   ·   Page 1',
  flagged: 'Iypo', // AI reading
  suggestion: 'Typo', // closest valid word
  box: { x: 276, y: 68, w: 75, h: 42 }, // where the flagged word sits on the photo (R06 / R07)
};
export const MEANINGS = ['Typographic Design', 'Names &', '→ Vox', 'Classification'];
export const WORDS = (first) => [first, 'Letter Fountain', 'Classification', 'Vox'];
export const copyLine = (word, meaning) => `${word} — ${meaning} · ${NOTE.title} · ${NOTE.date} · p. 1`;

/** Dec 14 scan: three uncertain words inside running lines (C06L → R06 2 of 3 … → R09m). */
export const LONG = {
  meta: 'Dec 14   /   Notebooks   ·   Change layout',
  savedMeta: 'Dec 14   /   Notebooks   ·   Page 1',
  lines: [
    ['• ', 0, ' Design (Typo)'],
    ['• Letter ', 1, ': Names &'],
    ['   ', 2, ' → Vox'],
    ['   Classification'],
  ],
  flags: [
    { read: 'Typogrephic', fix: 'Typographic', box: { x: 40, y: 64, w: 230, h: 52 } },
    { read: 'Founntain', fix: 'Fountain', box: { x: 116, y: 124, w: 157, h: 52 } },
    { read: 'Classificatim', fix: 'Classification', box: { x: 48, y: 182, w: 229, h: 56 } },
  ],
};
