// System chrome shared by every screen: status bar, headers, bell, bottom nav, home indicator, keyboard.
import { motion } from 'framer-motion';
import { useState } from 'react';
import { IMAGES, LETTERS } from '../assets';
import { REDUCED, SPRING } from '../lib/motion';
import { useNav } from '../lib/nav';
import { useStore } from '../state/store';
import { Box, Icon, Img, T, Tap } from './primitives';

export function StatusBar({ dark }) {
  const c = dark ? '#fff' : 'var(--ink)';
  return (
    <Box x={0} y={0} w={390} h={47} style={{ zIndex: 30, pointerEvents: 'none' }}>
      <T x={32} y={13} s="B14" c={c}>9:41</T>
      {[4, 6, 8, 10].map((h, i) => <Box key={i} x={284 + i * 4} y={29 - h} w={3} h={h} r={1} bg={c} />)}
      <svg style={{ position: 'absolute', left: 305, top: 17 }} width="18" height="14" viewBox="0 0 18 14" fill="none">
        <path d="M2 5.2a10 10 0 0 1 14 0M4.6 7.9a6.3 6.3 0 0 1 8.8 0M7.2 10.5a2.6 2.6 0 0 1 3.6 0" stroke={c} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <Box x={329} y={17} w={23} h={12} r={3} style={{ border: `1px solid ${c}` }} />
      <Box x={331} y={19} w={19} h={8} r={2} bg={c} />
      <Box x={353} y={21} w={2} h={4} r={1} bg={c} />
    </Box>
  );
}

export const HomeIndicator = ({ dark }) => (
  <Box x={128} y={830} w={134} h={5} r={3} bg={dark ? '#fff' : 'var(--ink)'} style={{ zIndex: 40, pointerEvents: 'none' }} />
);

const glass = { background: 'rgba(242,242,242,0.2)', backdropFilter: 'blur(6px) saturate(1.3)', WebkitBackdropFilter: 'blur(6px) saturate(1.3)' };

/** Bell with the unresolved-review count (hidden when nothing is pending). */
export function Bell({ x = 326, y = 47, from = 'global' }) {
  const { route } = useNav();
  const { unresolved } = useStore();
  return (
    <Tap x={x} y={y} w={48} h={46} r={22} fx="scale" label={`Notifications, ${unresolved} to review`} onTap={() => route(from, 'bell')} style={{ zIndex: 31 }}>
      <Box x={3} y={2} w={42} h={42} r={21} style={glass} />
      <Img hash={IMAGES.bell} x={6} y={5} w={35} h={35} fit="cover" />
      {unresolved > 0 && (
        <Box x={28} y={-3} w={20} h={20} r={10} bg="var(--state-selected)">
          <T x={0} y={2} w={20} s="B12" c="#fff" al="center">{unresolved}</T>
        </Box>
      )}
    </Tap>
  );
}

export function Portrait({ x = 14, y = 52, size = 44, onTap }) {
  const { route } = useNav();
  const { avatar } = useStore();
  return (
    <Tap x={x} y={y} w={size} h={size} r={size / 2} fx="scale" label="Open menu" onTap={onTap || (() => route('global', 'portrait'))} style={{ zIndex: 31 }}>
      <Avatar size={size} />
    </Tap>
  );
}

/** Avatar: portrait photo by default; after P05 a colour disc + clay letter. */
export function Avatar({ size = 44, x = 0, y = 0, preview }) {
  const { avatar } = useStore();
  const a = preview || avatar;
  if (!a.custom && !preview) return <Img hash={IMAGES.portrait} x={x} y={y} w={size} h={size} fit="cover" r={size / 2} />;
  return (
    <Box x={x} y={y} w={size} h={size} r={size / 2} bg={a.color} style={{ transition: 'background .2s' }}>
      <Img hash={LETTERS[a.letter]} x={size * 0.14} y={size * 0.14} w={size * 0.72} h={size * 0.72} />
    </Box>
  );
}

export function GlassBack({ x = 66, y = 52, onTap, light }) {
  const { back } = useNav();
  return (
    <Tap x={x} y={y} w={44} h={44} r={22} fx="scale" label="Back" onTap={onTap || back} style={{ ...glass, background: 'rgba(240,240,240,0.2)', zIndex: 31 }}>
      <T x={0} y={-2} w={44} s="B36" al="center" c={light ? '#fff' : 'var(--ink-strong)'}>‹</T>
    </Tap>
  );
}

/** More (⋯) — opens the right drawer for the screen's context (note · collection · scan · workspace · profile). */
export function MoreButton({ ctx = 'note', x = 335, y = 52, light, from }) {
  const { go } = useNav();
  return (
    <Tap x={x} y={y} w={41} h={41} r={20.5} fx="scale" label="More" onTap={() => go('More', 'drawerR', { ctx, from })} style={{ ...glass, background: 'rgba(240,240,240,0.2)', zIndex: 31 }}>
      <Icon name="more" x={10.5} y={10.5} size={20} color={light ? '#fff' : 'var(--ink-strong)'} />
    </Tap>
  );
}

/** Glass pill "Done" (full-screen editors), left of More. */
export function DoneButton({ onTap, x = 267, y = 52 }) {
  return (
    <Tap x={x} y={y} w={60} h={41} r={20.5} fx="scale" label="Done" onTap={onTap} style={{ ...glass, background: 'rgba(240,240,240,0.2)', zIndex: 31 }}>
      <T x={0} y={10} w={60} s="B15" al="center" c="var(--ink-strong)">Done</T>
    </Tap>
  );
}

/** Home header: portrait · NOTES · bell. */
export function HomeHeader() {
  return (
    <>
      <Box x={0} y={44} w={390} h={56} bg="#fff" />
      <T x={152} y={53} s="MS24" ls="-0.48px">NOTES</T>
      <Portrait x={20} y={50} />
      <Bell x={324} y={44} />
    </>
  );
}

/** Page header: portrait · glass back · centred title · bell or More. Optional page title + subtitle below. */
export function PageHeader({ title, pageTitle, subtitle, onBack, dark, bell, more = 'note', backdrop, onPortrait, light }) {
  return (
    <>
      {backdrop && <Box x={0} y={0} w={390} h={100} bg="#fff" style={{ zIndex: 29 }} />}
      <Portrait onTap={onPortrait} />
      <GlassBack onTap={onBack} light={light} />
      {title && <T x={110} y={60} w={170} s="K17" al="center" c={dark ? '#fff' : 'var(--ink-strong)'} style={{ zIndex: 30 }}>{title}</T>}
      {bell ? <Bell /> : more && <MoreButton ctx={more} light={light} />}
      {pageTitle && <T x={20} y={112} s="K22" c="var(--ink-strong)">{pageTitle}</T>}
      {subtitle && <T x={21} y={155} s="M14" c="var(--ink-secondary)">{subtitle}</T>}
    </>
  );
}

const NAV_TABS = [
  { key: 'camera', route: 'navCamera', label: 'Camera', x: 18, y: 11, s: 40, pill: 7.5, hash: 'clayCamera' },
  { key: 'home', route: 'navHome', label: 'Home', x: 79, y: 11, s: 40, pill: 69, hash: 'home' },
  { key: 'new', route: 'navNew', label: 'New note', x: 135, y: 12, s: 38, pill: 123, hash: 'clayNewNote' },
];

/**
 * Bottom navigation V4: white pill (Camera · Home · New note) + glass Ask AI bubble.
 * hidden = slides down out of view (keyboard up / scrolling down), comes back with a spring.
 */
export function BottomNav({ active = 'none', from = 'global', hidden = false, safe, shifted }) {
  const { route } = useNav();
  const { reduceMotion } = useStore();
  return (
    <>
      {safe && <Box x={0} y={741} w={390} h={103} bg="#fff" />}
      <motion.div initial={false} animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }} transition={reduceMotion ? REDUCED : SPRING.gentle}
        style={{ position: 'absolute', left: shifted ? 54 : 84, top: 754, width: 268, height: 62, zIndex: 20, pointerEvents: hidden ? 'none' : undefined }}>
        <Box x={0} y={0} w={189} h={62} r={31} bg="#fff" style={{ boxShadow: 'var(--shadow-nav)' }}>
          {NAV_TABS.map((t) => (
            <div key={t.key}>
              {active === t.key && <motion.div initial={false} style={{ position: 'absolute', left: t.pill, top: 7, width: 61, height: 48, borderRadius: 24, background: 'var(--surface-subtle)' }} />}
              <Tap x={t.pill} y={7} w={61} h={48} r={24} fx="scale" label={t.label} onTap={active === t.key ? undefined : () => route(from, t.route)}>
                <Img hash={IMAGES[t.hash]} x={t.x - t.pill} y={t.y - 7} w={t.s} h={t.s} />
              </Tap>
            </div>
          ))}
        </Box>
        <Tap x={199} y={3} w={59} h={56} r={36} fx="scale" label="Ask AI" onTap={active === 'ask' ? undefined : () => route(from, 'navAsk')}
          style={{ ...glass, background: active === 'ask' ? 'var(--surface-subtle)' : 'rgba(255,255,255,0.55)', boxShadow: '0 6px 18px rgba(10,10,10,0.12), inset 0 0 0 1px rgba(255,255,255,0.7)' }}>
          <Img hash={IMAGES.askAIClay} x={6} y={2} w={47} h={50} />
        </Tap>
      </motion.div>
    </>
  );
}

/** Floating Edit pencil (previews), right of the Ask AI bubble. */
export function EditFab({ onTap, hidden }) {
  if (hidden) return null;
  return (
    <Tap x={322} y={761} w={48} h={48} r={24} fx="scale" label="Edit note" onTap={onTap} style={{ background: '#fff', boxShadow: 'var(--shadow-nav)', zIndex: 21 }}>
      <Icon name="edit" x={13} y={13} size={22} color="var(--ink-strong)" />
    </Tap>
  );
}

/** Last focused text field in the phone, so the on-screen keyboard knows where to type. */
let lastField = null;
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el.closest?.('[data-phone]') && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) lastField = el;
  });
}
const fieldTarget = () => {
  const phone = document.querySelector('[data-phone]');
  const a = document.activeElement;
  if (a && phone?.contains(a) && (a.tagName === 'INPUT' || a.isContentEditable)) return a;
  if (lastField && document.contains(lastField)) return lastField;
  return phone?.querySelector('input:not([type=checkbox]), [contenteditable=true]') || null;
};
function typeKey(k, shift) {
  const el = fieldTarget();
  if (!el) return;
  if (document.activeElement !== el) {
    el.focus();
    if (el.isContentEditable) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  }
  if (k === 'delete') document.execCommand('delete');
  else if (k === 'return') {
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    if (el.dispatchEvent(ev) && el.isContentEditable) document.execCommand('insertLineBreak');
  } else document.execCommand('insertText', false, shift ? k.toUpperCase() : k);
}

/** iOS keyboard — tap a key to type into the focused field (or the note's text). */
export function Keyboard({ y = 544 }) {
  const [shift, setShift] = useState(false);
  const [pressed, setPressed] = useState(null);
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const key = { position: 'absolute', height: 44, borderRadius: 6, background: '#fff', boxShadow: '0 1px 0 rgba(0,0,0,0.25)', cursor: 'pointer', userSelect: 'none', touchAction: 'manipulation' };
  const gray = { ...key, background: '#adb3bc' };
  const hit = (k) => (e) => {
    e.preventDefault(); // keep the caret in the field
    setPressed(k);
    if (k === 'shift') { setShift((v) => !v); return; }
    typeKey(k, shift);
    if (shift && k.length === 1) setShift(false);
  };
  const up = () => setPressed(null);
  const down = (k) => ({ onMouseDown: hit(k), onTouchStart: hit(k), onMouseUp: up, onTouchEnd: up, onMouseLeave: up });
  const lit = (k, base) => ({ ...base, background: pressed === k ? (base === gray ? '#fff' : '#adb3bc') : base.background });
  return (
    <motion.div initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}
      style={{ position: 'absolute', left: 0, top: y, width: 390, height: 300, background: '#d1d4da', zIndex: 25 }}>
      {rows.map((row, r) => [...row].map((ch, i) => {
        const left = r === 0 ? 3 + i * 39 : r === 1 ? 22.5 + i * 39 : 61.5 + i * 39;
        return (
          <div key={ch} role="button" aria-label={ch} {...down(ch)} style={{ ...lit(ch, key), left, top: 10 + r * 54, width: 33 }}>
            {pressed === ch && <div style={{ position: 'absolute', left: -6, top: -52, width: 45, height: 54, borderRadius: 8, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}><T x={0} y={8} w={45} s="M26" al="center">{shift ? ch.toUpperCase() : ch}</T></div>}
            <T x={0} y={11} w={33} s="M16" lh={24} al="center">{shift ? ch.toUpperCase() : ch}</T>
          </div>
        );
      }))}
      <div role="button" aria-label="shift" {...down('shift')} style={{ ...gray, background: shift ? '#fff' : gray.background, left: 3, top: 118, width: 45 }}><T x={0} y={11} w={45} s="B16" al="center">⇧</T></div>
      <div role="button" aria-label="delete" {...down('delete')} style={{ ...lit('delete', gray), left: 342, top: 118, width: 45 }}><T x={0} y={11} w={45} s="B16" al="center">⌫</T></div>
      <div style={{ ...gray, left: 3, top: 172, width: 90, cursor: 'default' }}><T x={0} y={14} w={90} s="M13" lh={18} al="center">123</T></div>
      <div role="button" aria-label="space" {...down(' ')} style={{ ...lit(' ', key), left: 99, top: 172, width: 192 }}><T x={0} y={14} w={192} s="M13" lh={18} al="center">space</T></div>
      <div role="button" aria-label="return" {...down('return')} style={{ ...lit('return', gray), left: 297, top: 172, width: 90 }}><T x={0} y={14} w={90} s="M13" lh={18} al="center">return</T></div>
    </motion.div>
  );
}
