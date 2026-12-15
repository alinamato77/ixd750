// Motion system (brief §6). Springs over easing; Reduce Motion → 150 ms cross-fades.
export const SPRING = {
  gentle: { type: 'spring', stiffness: 260, damping: 26 }, // drill-in, card → note (~350 ms)
  bouncy: { type: 'spring', stiffness: 420, damping: 24 }, // sheets (~450 ms, ~4 px overshoot)
  toast: { type: 'spring', stiffness: 520, damping: 26 }, // small wins (~350 ms)
  character: { type: 'spring', stiffness: 300, damping: 14 }, // big-win character (~450 ms)
  press: { type: 'spring', stiffness: 500, damping: 22 },
};
export const FADE = { duration: 0.2, ease: 'easeOut' }; // close / to Home
export const SCRIM = { duration: 0.25, ease: 'easeOut' };
export const REDUCED = { duration: 0.15, ease: 'linear' };
