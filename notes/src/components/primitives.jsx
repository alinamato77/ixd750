// Low-level building blocks. Coordinates are Figma coordinates (390 × 844 frame),
// so a value in code can be checked against the same layer in Figma.
import { motion } from 'framer-motion';
import { useRef } from 'react';
import { img, icon } from '../assets';

const WEIGHT = { R: 400, M: 500, B: 700, K: 900 };

/** Text. s = weight letter + size: "M12" Medium 12, "B18" Bold 18, "K17" Black 17, "MS24" Montserrat Black 24. */
export function T({ x, y, w, s = 'M14', c, lh, ls, al, children, style, className, ...rest }) {
  const ms = s.startsWith('MS');
  const weight = ms ? 900 : WEIGHT[s[0]];
  const size = Number(s.slice(ms ? 2 : 1));
  return (
    <p
      className={className}
      style={{
        position: x === undefined ? 'relative' : 'absolute',
        left: x,
        top: y,
        width: w,
        fontFamily: ms ? 'var(--font-display)' : undefined,
        fontWeight: weight,
        fontSize: size,
        lineHeight: lh ? `${lh}px` : 'normal',
        letterSpacing: ls,
        color: c || 'var(--ink)',
        textAlign: al,
        whiteSpace: w ? 'normal' : 'nowrap',
        ...style,
      }}
      {...rest}
    >
      {children}
    </p>
  );
}

/** Absolutely positioned box. */
export function Box({ x = 0, y = 0, w, h, bg, r, clip, style, children, ...rest }) {
  return (
    <div
      style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, borderRadius: r, overflow: clip ? 'hidden' : undefined, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Image by Figma image hash (first 8 chars). fit: contain | cover. crop: Figma CROP transform [a, c, e, f]. */
export function Img({ hash, x = 0, y = 0, w, h, fit = 'contain', crop, r, blend, style, alt = '' }) {
  const src = img(hash);
  const base = { position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, mixBlendMode: blend, ...style };
  if (!src) return <div aria-hidden style={{ ...base, background: '#ececec' }} />;
  if (crop) {
    const [a, c, e, f] = crop; // visible width share, x offset, visible height share, y offset
    const iw = w / a, ih = h / e;
    return (
      <div style={{ ...base, overflow: 'hidden' }}>
        <img alt={alt} src={src} draggable={false} style={{ position: 'absolute', width: iw, height: ih, left: -c * iw, top: -f * ih, maxWidth: 'none' }} />
      </div>
    );
  }
  return <img alt={alt} src={src} draggable={false} style={{ ...base, objectFit: fit, maxWidth: 'none' }} />;
}

/** One cell of a clay sprite sheet, shown through a clipped window. */
export function Sprite({ hash, x, y, size = 48, sx, sy, sw = 144, sh = 96, blend = 'multiply' }) {
  return (
    <Box x={x} y={y} w={size} h={size} clip style={{ mixBlendMode: blend }}>
      <Img hash={hash} x={sx} y={sy} w={sw} h={sh} fit="cover" />
    </Box>
  );
}

/** Line icon (SVG exported from Figma, stroke follows `color`). */
export function Icon({ name, x, y, size = 24, color = 'var(--ink)', style }) {
  const svg = icon(name);
  return (
    <span
      aria-hidden
      style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: size, height: size, display: 'block', color, ...style }}
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}

const PRESS = {
  light: 'rgba(10,10,10,0.065)', // #F2F2F2 → #E3E3E3
  dark: 'rgba(255,255,255,0.19)', // #0A0A0A → #3A3A3A
  overlay: 'rgba(10,10,10,0.08)', // cards / rows
};

/**
 * Anything tappable. fx = 'darken' (filled buttons), 'overlay' (cards, rows), 'scale' (icons, clay renders), 'none'.
 * Supports long-press and double-tap for the gestures Figma cannot simulate.
 */
export function Tap({ x, y, w, h, r = 0, fx = 'overlay', tone = 'light', onTap, onLongPress, onDoubleTap, label, style, className, children, disabled }) {
  const lp = useRef(null);
  const last = useRef(0);
  const single = useRef(null);
  const longFired = useRef(false);
  const start = () => {
    longFired.current = false;
    if (onLongPress) lp.current = setTimeout(() => { longFired.current = true; onLongPress(); }, 480);
  };
  const cancel = () => clearTimeout(lp.current);
  const click = (e) => {
    e.stopPropagation();
    cancel();
    if (disabled || longFired.current) return;
    if (onDoubleTap) {
      const now = Date.now();
      if (now - last.current < 280) { clearTimeout(single.current); last.current = 0; onDoubleTap(); return; }
      last.current = now;
      single.current = setTimeout(() => onTap && onTap(e), 280);
      return;
    }
    onTap && onTap(e);
  };
  const overlay = fx === 'darken' ? PRESS[tone] : fx === 'overlay' ? PRESS.overlay : null;
  return (
    <motion.div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={className}
      inherit={false}
      initial="rest"
      animate="rest"
      whileTap={disabled ? undefined : 'pressed'}
      variants={fx === 'scale' ? { rest: { scale: 1 }, pressed: { scale: 0.92 } } : undefined}
      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onClick={click}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap && onTap(e); } }}
      style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, cursor: disabled ? 'default' : 'pointer', outline: 'none', ...style }}
    >
      {children}
      {overlay && (
        <motion.span
          aria-hidden
          variants={{ rest: { opacity: 0 }, pressed: { opacity: 1 } }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          style={{ position: 'absolute', inset: 0, borderRadius: r, background: overlay, pointerEvents: 'none' }}
        />
      )}
    </motion.div>
  );
}

/** Hairline divider (#0A0A0A @ 8 %). */
export const Rule = ({ x = 20, y, w = 350, c = 'var(--hairline)' }) => <Box x={x} y={y} w={w} h={1} bg={c} />;
