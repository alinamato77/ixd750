// Shared note layout: original scan on top, grid "reading sheet" below (R02, R09, R11, C06, C07, N01, R05).
import { motion } from 'framer-motion';
import { IMAGES } from '../assets';
import { Box, Icon, Img, T, Tap } from './primitives';

export const glassBtn = { background: 'rgba(240,240,240,0.2)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' };

/** Ruled grid paper (#0A0A0A @ 8 %, 20 px), as on the Figma grid sheet. */
export const GridPaper = ({ y = 46, h = 1200 }) => (
  <Box x={0} y={y} w={390} h={h} style={{
    backgroundImage: 'linear-gradient(rgba(10,10,10,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(10,10,10,0.08) 1px, transparent 1px)',
    backgroundSize: '20px 20px', backgroundPosition: '15px 0', pointerEvents: 'none',
  }} />
);

/** The scan at the top of a note (0, 0, 390 × 317). */
export function ScanHeader({ hash = IMAGES.italianVerbs, page = true }) {
  return (
    <Box x={0} y={0} w={390} h={317} bg="#eeeeee" clip>
      {page
        ? <Img hash={hash} x={0} y={-54} w={390} h={520} fit="cover" r={18} />
        : <Img hash={hash} x={0} y={0} w={390} h={317} fit="cover" />}
    </Box>
  );
}

/**
 * Reading sheet (0, 280, 390 × 564): grid paper, centred label, title, meta, Expand + action pill.
 * Double-tap anywhere outside the text → onExpand (gesture Figma cannot simulate).
 */
export function ReadingSheet({ label, title, meta, action, onAction, onExpand, onMore, top = 280, height = 564, layout = 'preview', expandIcon = 'expand', children }) {
  const review = layout === 'review'; // R11 / R11e: Expand + More in the sheet's label row, small Sources pill
  return (
    <Tap x={0} y={top} w={390} h={height} r={32} fx="none" onDoubleTap={onExpand || undefined} onTap={() => {}}
      style={{ background: 'var(--surface-grid)', borderRadius: 32, overflow: 'hidden', cursor: 'default' }}>
      <GridPaper />
      {label && <T x={0} y={12} w={390} s="K17" al="center" c="var(--ink-strong)">{label}</T>}
      <T x={22} y={58} s="K30" c="var(--ink-strong)">{title}</T>
      <T x={22} y={102} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{meta}</T>
      {onExpand !== false && onExpand !== undefined && (
        <Tap x={review ? 286 : 234} y={review ? 5 : 61} w={41} h={41} r={20.5} fx="scale" label={expandIcon === 'collapse' ? 'Collapse note' : 'Expand note'} onTap={onExpand} style={glassBtn}>
          <Icon name={expandIcon} x={10.5} y={10.5} size={20} />
        </Tap>
      )}
      {review && onMore && (
        <Tap x={334} y={5} w={41} h={41} r={20.5} fx="scale" label="More" onTap={onMore} style={glassBtn}>
          <Icon name="more" x={10.5} y={10.5} size={20} />
        </Tap>
      )}
      {action && (review
        ? <Tap x={305} y={62} w={71} h={33} r={16.5} fx="darken" label={action} onTap={onAction} style={{ background: '#fff' }}>
            <T x={0} y={8} w={71} s="B14" al="center" c="var(--ink-strong)">{action}</T>
          </Tap>
        : <Tap x={283} y={61} w={87} h={41} r={21} fx="darken" label={action} onTap={onAction} style={{ background: '#fff' }}>
            <T x={0} y={11} w={87} s="B14" al="center" c="var(--ink-strong)">{action}</T>
          </Tap>)}
      {children}
    </Tap>
  );
}

/** Butter highlight with a red wave under an uncertain reading. */
export function UncertainMark({ x, y, w = 77, h = 36, waveX = 4, waveW = 64 }) {
  const n = Math.round(waveW / 6);
  const d = `M0 1.2 ${Array.from({ length: n }, () => 'q1.5 -2.4 3 0 t3 0').join(' ')}`;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 8, background: 'var(--warning-surface)' }}>
      <svg width={waveW} height="3" style={{ position: 'absolute', left: waveX, top: 29 }} viewBox={`0 0 ${waveW} 3`} fill="none">
        <path d={d} stroke="var(--warning-wave)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Italian verbs rows (word / meaning) on the reading sheet. */
export const VERB_ROWS = [['to see'], ['leggere', 'to read'], ['scrivere', 'to write'], ['parlare', 'to speak']];
