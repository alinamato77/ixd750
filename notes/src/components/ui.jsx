// Shared UI: buttons, toast host, bottom sheet, drawer overlay.
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { IMAGES } from '../assets';
import { useNav } from '../lib/nav';
import { REDUCED, SCRIM, SPRING } from '../lib/motion';
import { useStore } from '../state/store';
import { Box, Img, T, Tap } from './primitives';

export const AI_OUTLINE = 'linear-gradient(#fff, #fff) padding-box, linear-gradient(100deg, #ffd3a7 0%, #c2541e 100%) border-box';

/**
 * Buttons (§4c). primary: #0A0A0A filled · secondary: #F2F2F2 filled (white on grey sheets) ·
 * ai: white with the peach → rust gradient outline (actions on an AI reading or flag).
 */
export function Button({ x = 20, y, w = 350, h, kind = 'primary', label, clay, icon, onTap, disabled, onGrey }) {
  const H = h ?? (kind === 'primary' ? 50 : 48);
  const primary = kind === 'primary';
  const ai = kind === 'ai';
  const bg = primary ? 'var(--action-primary)' : ai ? AI_OUTLINE : onGrey ? '#fff' : 'var(--surface-subtle)';
  return (
    <Tap x={x} y={y} w={w} h={H} r={H / 2} fx="darken" tone={primary ? 'dark' : 'light'} onTap={onTap} disabled={disabled} label={label}
      style={{ background: disabled && ai ? '#fff' : bg, border: ai ? `2px solid ${disabled ? '#d6d6d6' : 'transparent'}` : undefined, boxSizing: 'border-box', opacity: disabled && !ai ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'opacity .15s' }}>
      {clay && <Img hash={clay} style={{ position: 'relative', width: 32, height: 32 }} />}
      <span className="t-button" style={{ color: primary ? '#fff' : disabled && ai ? '#9a9a9a' : 'var(--ink-strong)', position: 'relative' }}>{label}</span>
      {icon}
    </Tap>
  );
}

/** Selectable option (choice, option card, input): grey #D6D6D6 outline → black when active. */
export const selectable = (active) => ({ background: '#fff', boxShadow: `inset 0 0 0 2px ${active ? '#0a0a0a' : '#d6d6d6'}`, transition: 'box-shadow .15s' });

/** Toast: #191919 pill 350 × 50 at (20, 686). Rises 24 px + fades in (bouncy), auto-dismisses. */
export function ToastHost() {
  const { toasts, dismiss, reduceMotion } = useStore();
  return (
    <AnimatePresence>
      {toasts.map((t) => (
        <motion.div
          key={t.id}
          role="status"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0, transition: reduceMotion ? REDUCED : SPRING.toast }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          style={{ position: 'absolute', left: 20, top: 686, width: 350, height: 50, borderRadius: 25, background: 'var(--action-primary)', zIndex: 90, display: 'flex', alignItems: 'center', padding: '0 20px 0 12px', gap: 10 }}
        >
          <Img hash={IMAGES.signCheck} style={{ position: 'relative', width: 30, height: 30 }} />
          <span className="t-button" style={{ color: '#fff', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.text}</span>
          {t.action && (
            <button className="t-button" style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}
              onClick={() => { dismiss(t.id); t.action.onAction(); }}>{t.action.label}</button>
          )}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

/**
 * Bottom sheet overlay. Sheet slides up from +height with a bouncy spring (~4 px overshoot),
 * scrim fades 0 → 30 %. Drag down or tap the scrim to dismiss.
 */
export function Sheet({ top, height, onClose, children, label = 'Sheet', scrim = 0.3, grabber = true, z = 60 }) {
  const { back } = useNav();
  const { reduceMotion } = useStore();
  const close = onClose || back;
  const drag = useDragControls();
  const h = height ?? 844 - top;
  return (
    <>
      <motion.div aria-hidden onClick={close}
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: reduceMotion ? REDUCED : SCRIM }} exit={{ opacity: 0, transition: reduceMotion ? REDUCED : SCRIM }}
        style={{ position: 'absolute', inset: 0, background: `rgba(10,10,10,${scrim})`, zIndex: z }} />
      <motion.div role="dialog" aria-label={label}
        initial={reduceMotion ? { opacity: 0 } : { y: h }}
        animate={reduceMotion ? { opacity: 1, transition: REDUCED } : { y: 0, transition: SPRING.bouncy }}
        exit={reduceMotion ? { opacity: 0, transition: REDUCED } : { y: h, transition: { type: 'spring', stiffness: 380, damping: 36 } }}
        drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.05, bottom: 0.9 }}
        onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 600) close(); }}
        style={{ position: 'absolute', left: 0, top, width: 390, height: h, background: '#fff', borderRadius: '32px 32px 0 0', boxShadow: 'var(--shadow-sheet)', zIndex: z + 1 }}>
        <div onPointerDown={(e) => drag.start(e)} style={{ position: 'absolute', left: 0, top: 0, width: 390, height: 28, cursor: 'grab', touchAction: 'none', zIndex: 2 }}>
          {grabber && <Box x={177} y={8} w={36} h={5} r={3} bg="var(--surface-pressed)" />}
        </div>
        {children}
      </motion.div>
    </>
  );
}

/** Drawer from the left with a 30 % scrim. Swipe left or tap outside to close. */
export function DrawerPanel({ width = 316, children }) {
  const { back } = useNav();
  const { reduceMotion } = useStore();
  return (
    <>
      <motion.div aria-hidden onClick={back}
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: SCRIM }} exit={{ opacity: 0, transition: SCRIM }}
        style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.3)', zIndex: 60 }} />
      <motion.nav aria-label="Menu"
        initial={reduceMotion ? { opacity: 0 } : { x: -width }}
        animate={reduceMotion ? { opacity: 1, transition: REDUCED } : { x: 0, transition: SPRING.gentle }}
        exit={reduceMotion ? { opacity: 0, transition: REDUCED } : { x: -width, transition: SPRING.gentle }}
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.9, right: 0 }}
        onDragEnd={(_, i) => { if (i.offset.x < -80 || i.velocity.x < -500) back(); }}
        className="no-scrollbar"
        style={{ position: 'absolute', left: 0, top: 0, width, height: 844, background: '#fff', borderRadius: '0 32px 32px 0', zIndex: 61, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ position: 'relative', height: 1078 }}>{children}</div>
      </motion.nav>
    </>
  );
}

/** A full 390 × 844 screen surface. */
export function Screen({ bg = '#fff', children, scroll, height = 844, onScroll, scrollRef }) {
  if (scroll) {
    return (
      <div ref={scrollRef} onScroll={onScroll} className="no-scrollbar" style={{ position: 'absolute', inset: 0, overflowY: 'auto', overflowX: 'hidden', background: bg }}>
        <div style={{ position: 'relative', width: 390, height }}>{children}</div>
      </div>
    );
  }
  return <div style={{ position: 'absolute', inset: 0, background: bg, overflow: 'hidden' }}>{children}</div>;
}

export const Hotspot = (props) => <Tap fx="none" {...props} />;
export { Box, T };

/** Right drawer (More ⋯): mirror of the left drawer — 316 wide, left corners 32, slides in from the right, 30 % scrim. */
export function RightDrawer({ width = 316, children, label = 'More' }) {
  const { back } = useNav();
  const { reduceMotion } = useStore();
  return (
    <>
      <motion.div aria-hidden onClick={back}
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: SCRIM }} exit={{ opacity: 0, transition: SCRIM }}
        style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.3)', zIndex: 60 }} />
      <motion.nav aria-label={label}
        initial={reduceMotion ? { opacity: 0 } : { x: width }}
        animate={reduceMotion ? { opacity: 1, transition: REDUCED } : { x: 0, transition: { duration: 0.3, ease: [0.2, 0.8, 0.2, 1] } }}
        exit={reduceMotion ? { opacity: 0, transition: REDUCED } : { x: width, transition: { duration: 0.25, ease: 'easeIn' } }}
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.9 }}
        onDragEnd={(_, i) => { if (i.offset.x > 80 || i.velocity.x > 500) back(); }}
        style={{ position: 'absolute', left: 390 - width, top: 0, width, height: 844, background: '#fff', borderRadius: '32px 0 0 32px', zIndex: 61, overflow: 'hidden', boxShadow: '-10px 0 40px rgba(0,0,0,0.08)' }}>
        {children}
      </motion.nav>
    </>
  );
}
