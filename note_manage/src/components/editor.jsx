// Full-screen editor parts (R04, Q02 ×4, Q05 ×2): header, Toolbar/Format, Drawing tools, stroke canvas.
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useRef, useState } from 'react';
import { IMAGES } from '../assets';
import { useNav } from '../lib/nav';
import { useStore } from '../state/store';
import { DoneButton, GlassBack, MoreButton, Portrait } from './chrome';
import { glassBtn } from './note';
import { Box, Icon, Img, T, Tap } from './primitives';

export function EditorHeader({ label, onBack, collapse, onDone, more = 'note', labelY = 64 }) {
  return (
    <>
      <Portrait />
      {collapse
        ? <Tap x={66} y={52} w={41} h={41} r={20.5} fx="scale" label="Collapse" onTap={onBack} style={{ ...glassBtn, zIndex: 31 }}><Icon name="collapse" x={10.5} y={10.5} size={20} /></Tap>
        : <GlassBack onTap={onBack} />}
      {label && <T x={110} y={labelY} w={150} s="K17" al="center" c="var(--ink-strong)" style={{ zIndex: 30 }}>{label}</T>}
      {onDone && <DoneButton onTap={onDone} />}
      {more && <MoreButton ctx={more} />}
    </>
  );
}

const FORMAT_ITEMS = [['textStyle', 'Text style', 'text-style', 0], ['bullet', 'Bullet list', 'bullet-list', 76.5], ['check', 'Checklist', 'checklist', 153], ['color', 'Color', 'color', 229.5], ['template', 'Template', 'template', 306]];

/** Toolbar/Format: Text style → panel · Bullet / Checklist toggle in place · Color → panel · Template → Q04. */
export function FormatToolbar({ y = 496, from = 'Q02' }) {
  const { route } = useNav();
  const { format, setFormat } = useStore();
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      style={{ position: 'absolute', left: 20, top: y, width: 350, height: 44, zIndex: 24 }}>
      {FORMAT_ITEMS.map(([k, label, icon, x]) => {
        const toggle = k === 'bullet' || k === 'check';
        const active = toggle && format.list === k;
        return (
          <Tap key={k} x={x} y={0} w={44} h={44} r={12} fx="scale" label={label}
            onTap={() => (toggle ? setFormat({ list: active ? null : k }) : route(from, k === 'textStyle' ? 'textStyle' : k))}
            style={{ background: active ? 'var(--surface-subtle)' : 'transparent', boxShadow: active ? 'inset 0 0 0 2px #0a0a0a' : undefined, transition: 'background .15s' }}>
            <Icon name={icon} x={10} y={10} size={24} color="var(--ink-strong)" />
          </Tap>
        );
      })}
    </motion.div>
  );
}

const TOOLS = [['pencil', IMAGES.pencil, 20], ['brush', IMAGES.brush, 84], ['eraser', IMAGES.eraser, 148]];

export function DrawingTools({ y = 736, tool, setTool, canUndo, canRedo, onUndo, onRedo }) {
  const ti = TOOLS.findIndex((t) => t[0] === tool);
  return (
    <Box x={20} y={y} w={350} h={64} r={32} bg="#fff" style={{ boxShadow: 'var(--shadow-nav)', zIndex: 24 }}>
      <motion.div animate={{ left: 12 + ti * 64 }} transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        style={{ position: 'absolute', top: 8, width: 56, height: 48, borderRadius: 24, background: 'var(--surface-subtle)' }} />
      {TOOLS.map(([k, hash, x]) => (
        <Tap key={k} x={x} y={10} w={44} h={44} r={22} fx="scale" label={k} onTap={() => setTool(k)}>
          <motion.div animate={{ y: tool === k ? -4 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }} style={{ position: 'absolute', inset: 0 }}>
            <Img hash={hash} x={0} y={0} w={44} h={44} />
          </motion.div>
        </Tap>
      ))}
      <Box x={214} y={16} w={1} h={32} bg="rgba(10,10,10,0.1)" />
      <Tap x={262} y={14} w={36} h={36} r={18} fx="scale" label="Undo" disabled={!canUndo} onTap={onUndo} style={{ opacity: canUndo ? 1 : 0.3 }}>
        <Icon name="undo" x={6} y={6} size={24} color="var(--ink-strong)" />
      </Tap>
      <Tap x={294} y={14} w={36} h={36} r={18} fx="scale" label="Redo" disabled={!canRedo} onTap={onRedo} style={{ opacity: canRedo ? 1 : 0.3 }}>
        <Icon name="redo" x={6} y={6} size={24} color="var(--ink-strong)" />
      </Tap>
    </Box>
  );
}

/** Strokes with an undo / redo stack. Original strokes are kept: erasing is itself an undoable step. */
export function useStrokes() {
  const [past, setPast] = useState([]);
  const [strokes, setStrokes] = useState([]);
  const [future, setFuture] = useState([]);
  const commit = useCallback((next) => { setPast((p) => [...p, strokes]); setStrokes(next); setFuture([]); }, [strokes]);
  const undo = () => { if (!past.length) return; setFuture((f) => [strokes, ...f]); setStrokes(past[past.length - 1]); setPast((p) => p.slice(0, -1)); };
  const redo = () => { if (!future.length) return; setPast((p) => [...p, strokes]); setStrokes(future[0]); setFuture((f) => f.slice(1)); };
  return { strokes, commit, undo, redo, canUndo: past.length > 0, canRedo: future.length > 0, dirty: past.length > 0 };
}

const path = (pts) => pts.length ? `M${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map(([x, y]) => `L${x} ${y}`).join(' ') : '';

export function DrawCanvas({ x = 0, y = 0, w = 390, h = 600, tool, s, color = '#1c2a6b', z = 2 }) {
  const live = useRef(null);
  const [draft, setDraft] = useState(null);
  const pt = (e) => { const r = e.currentTarget.getBoundingClientRect(); const k = r.width / w; return [Math.round((e.clientX - r.left) / k), Math.round((e.clientY - r.top) / k)]; };
  const down = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const p = pt(e);
    if (tool === 'eraser') { live.current = { erase: true, next: s.strokes }; eraseAt(p); return; }
    live.current = { tool, pts: [p] }; setDraft({ tool, pts: [p] });
  };
  const eraseAt = (p) => {
    const keep = live.current.next.filter((st) => !st.pts.some(([a, b]) => Math.hypot(a - p[0], b - p[1]) < 14));
    if (keep.length !== live.current.next.length) { live.current.next = keep; setDraft({ erase: keep }); }
  };
  const move = (e) => {
    if (!live.current) return;
    const p = pt(e);
    if (live.current.erase) return eraseAt(p);
    live.current.pts.push(p); setDraft({ tool: live.current.tool, pts: [...live.current.pts] });
  };
  const up = () => {
    const l = live.current; live.current = null; setDraft(null);
    if (!l) return;
    if (l.erase) { if (l.next.length !== s.strokes.length) s.commit(l.next); return; }
    if (l.pts.length > 1 || l.tool) s.commit([...s.strokes, { tool: l.tool, pts: l.pts.length > 1 ? l.pts : [l.pts[0], [l.pts[0][0] + 0.5, l.pts[0][1] + 0.5]], color }]);
  };
  const shown = draft?.erase || s.strokes;
  const stroke = (st, i) => (
    <path key={i} d={path(st.pts)} fill="none" stroke={st.color || color} strokeWidth={st.tool === 'brush' ? 9 : 3} strokeOpacity={st.tool === 'brush' ? 0.55 : 1} strokeLinecap="round" strokeLinejoin="round" />
  );
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      style={{ position: 'absolute', left: x, top: y, touchAction: 'none', cursor: tool === 'eraser' ? 'cell' : 'crosshair', zIndex: z }}>
      {shown.map(stroke)}
      {draft && !draft.erase && stroke({ ...draft, color }, 'd')}
    </svg>
  );
}

export { AnimatePresence };
