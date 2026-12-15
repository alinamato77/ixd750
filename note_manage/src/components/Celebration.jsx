// Big-win celebration (brief §6d) for C10, C10b and the R10 export.
// 1 · character springs in (0.6 → 1, slight overshoot) with a small squash on landing
// 2 · one confetti burst from behind the character at ~250 ms (40–60 pieces, ±60°, ~1.4 s, never loops)
// 3 · text line by line from ~400 ms (fade + rise 12 px, 250 ms, 100 ms apart; CTA last)
// Tap anywhere skips to the final state. Reduce Motion: no confetti, 150 ms cross-fades.
import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../assets';
import { useStore } from '../state/store';
import { Img } from './primitives';

const PALETTE = ['#fff5ae', '#ffbc99', '#a8e6b8', '#75c0e0', '#cdb8f0', '#191919'];

function Confetti({ x, y, run }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!run) return;
    const c = ref.current; const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1; c.width = 390 * dpr; c.height = 844 * dpr; ctx.scale(dpr, dpr);
    const n = 40 + Math.floor(Math.random() * 20);
    const parts = Array.from({ length: n }, () => {
      const a = (-90 + (Math.random() * 120 - 60)) * (Math.PI / 180);
      const v = 5 + Math.random() * 6;
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 6 + Math.random() * 4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: PALETTE[Math.floor(Math.random() * PALETTE.length)], circle: Math.random() < 0.4, ph: Math.random() * 6 };
    });
    const total = 1400; const t0 = performance.now(); let raf;
    const tick = (now) => {
      const t = now - t0; ctx.clearRect(0, 0, 390, 844);
      const alpha = t > total - 300 ? Math.max(0, (total - t) / 300) : 1;
      for (const p of parts) {
        p.vy += 0.28; p.vx *= 0.985; p.x += p.vx + Math.sin(t / 120 + p.ph) * 0.6; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.circle) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        ctx.restore();
      }
      if (t < total) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, 390, 844);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, x, y]);
  return <canvas ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, width: 390, height: 844, pointerEvents: 'none', zIndex: 1 }} />;
}

/**
 * lines: [{ node, y }] rendered in order (title → message → detail → CTA last).
 * The character sits in a 240 × 240 box at (75, 150), as in Figma "Character/Status".
 */
export function Celebration({ sign = IMAGES.signCheck, lines, quiet }) {
  const { reduceMotion } = useStore();
  const [skipped, setSkipped] = useState(false);
  const [burst, setBurst] = useState(false);
  const char = useAnimationControls();

  useEffect(() => {
    if (reduceMotion) { char.set({ opacity: 0 }); char.start({ opacity: 1, transition: { duration: 0.15 } }); return; }
    let alive = true;
    char.set({ scale: 0.6, y: 16, opacity: 0 });
    char.start({ scale: 1, y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 14 } })
      .then(() => { try { return alive && char.start({ scaleY: [0.94, 1], transition: { duration: 0.18 } }); } catch { return null; } })
      .then(() => { try { return alive && char.start({ y: [0, -4, 0], transition: { duration: 2, ease: 'easeInOut' } }); } catch { return null; } });
    const t = setTimeout(() => setBurst(true), 250);
    return () => { alive = false; clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => { if (skipped) return; setSkipped(true); char.stop(); char.set({ scale: 1, y: 0, opacity: 1, scaleY: 1 }); };

  return (
    <div onPointerDown={skip} style={{ position: 'absolute', inset: 0 }}>
      {!quiet && !reduceMotion && !skipped && <Confetti x={195} y={270} run={burst} />}
      <motion.div animate={char} style={{ position: 'absolute', left: 75, top: 150, width: 240, height: 240, transformOrigin: '50% 100%', zIndex: 2 }}>
        <Img hash={IMAGES.character} x={0} y={40} w={200} h={200} fit="cover" blend="multiply" />
        <Img hash={sign} x={121.2} y={7.3} w={110} h={110} style={{ transform: 'rotate(8deg)' }} />
      </motion.div>
      {lines.map((l, i) => (
        <motion.div key={i}
          initial={skipped ? false : { opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0, transition: skipped ? { duration: 0 } : { delay: reduceMotion ? i * 0.05 : 0.4 + i * 0.1, duration: reduceMotion ? 0.15 : 0.25, ease: 'easeOut' } }}
          style={{ position: 'absolute', left: 0, top: l.y, width: 390, zIndex: 3 }}>
          {l.node}
        </motion.div>
      ))}
    </div>
  );
}
