// 02 Quick Note — Q01 Quick create (sheet) · Q02 editors (Text, Handwriting, Checklist, Canvas) · Q02 Discard ·
// Q03 Saved checklist · Q04 Choose template · Q05 Memo / Notebook editors.
// No title, folder, scan, AI or approval is required. Done saves locally into Personal.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES, PAPERS, SWATCHES, TEMPLATES } from '../../assets';
import { BottomNav, EditFab, HomeIndicator, Keyboard, MoreButton, PageHeader, Portrait, StatusBar, GlassBack } from '../../components/chrome';
import { DrawCanvas, DrawingTools, EditorHeader, FormatToolbar, useStrokes } from '../../components/editor';
import { GridPaper, glassBtn } from '../../components/note';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { Button, Screen, Sheet } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const SIZE = { Title: 26, Heading: 22, Subheading: 19, Body: 18 };
const paperOf = (i) => (i === 0 ? 'var(--surface-grid)' : SWATCHES[i]);
const textStyle = (f) => ({
  fontSize: SIZE[f.style], fontWeight: f.b ? 900 : 700, fontStyle: f.i ? 'italic' : undefined,
  textDecoration: [f.u && 'underline', f.s && 'line-through'].filter(Boolean).join(' ') || undefined, color: f.color === '#0a0a0a' ? 'var(--ink-strong)' : f.color,
});

/** Save once into Personal, refresh Home. */
function useSaveQuick() {
  const { setQuickNotes } = useStore();
  const saved = useRef(false);
  return (note) => {
    if (saved.current) return; saved.current = true;
    setQuickNotes((n) => [{ ...note, title: (note.title || '').trim().split('\n')[0] || 'Note · Dec 13', id: Date.now() }, ...n.filter((x) => x.kind !== note.kind)]);
  };
}

/* ── Q01 Quick create ─────────────────────────────── */
const TILES = [
  ['text', 'Text', '#75c0e0', IMAGES.docClay, 32, 20, 96],
  ['handwriting', 'Handwriting', '#ffbc99', IMAGES.pencil, 48, 201, 96],
  ['checklist', 'Checklist', '#a5d05a', IMAGES.tableClay, 32, 20, 228],
  ['canvas', 'Canvas', '#fff5ae', IMAGES.drawClay, 48, 201, 228],
];

export function QuickCreate() {
  const { route, back } = useNav();
  return (
    <Sheet top={380} height={464} label="New note">
      <T x={20} y={36} s="B24" lh={29}>New note</T>
      <Tap x={326} y={30} w={44} h={44} r={22} fx="darken" label="Close" onTap={back} style={{ background: 'var(--surface-subtle)' }}>
        <Icon name="close" x={6} y={6} size={32} />
      </Tap>
      {TILES.map(([k, label, bg, clay, s, x, y], i) => (
        <motion.div key={k} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.08 + i * 0.05, type: 'spring', stiffness: 420, damping: 24 } }}
          style={{ position: 'absolute', left: x, top: y, width: 169, height: 120 }}>
          <Tap x={0} y={0} w={169} h={120} r={22} fx="scale" label={label} onTap={() => route('Q01', k)} style={{ background: bg }}>
            <Img hash={clay} x={14} y={14} w={s} h={s} />
            <T x={16} y={86} s="B16" lh={22}>{label}</T>
          </Tap>
        </motion.div>
      ))}
      <Box x={20} y={364} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <Tap x={20} y={372} w={350} h={76} r={16} label="Templates & notebooks" onTap={() => route('Q01', 'templates')}>
        {['4ef6a350', 'cbcdbbb1', '273f4387'].map((h, i) => (
          <Img key={h} hash={h} x={i * 26} y={10} w={44} h={56} fit="cover" r={10} style={{ boxShadow: '0 0 0 2px #fff, 0 2px 6px rgba(0,0,0,0.12)' }} />
        ))}
        <T x={112} y={16} s="B16" lh={21}>Templates & notebooks</T>
        <T x={112} y={40} s="R13" c="rgba(10,10,10,0.5)">7 memo pads · 3 papers</T>
        <Icon name="chevron-right" x={326} y={26} size={24} />
      </Tap>
    </Sheet>
  );
}

/* ── Editors ──────────────────────────────────────── */
function NoteSheet({ label, bg, children, grid = true }) {
  return (
    <Box x={0} y={52} w={390} h={792} r={32} bg={bg || 'var(--surface-grid)'} clip style={{ transition: 'background .25s' }}>
      {grid && <GridPaper />}
      {label && <T x={0} y={12} w={390} s="K17" al="center" c="var(--ink-strong)">{label}</T>}
      {children}
    </Box>
  );
}

function Editable({ x, y, w, value, onChange, style, autoFocus, multiline = true, label }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!autoFocus || !ref.current) return;
    ref.current.focus();
    const r = document.createRange(); r.selectNodeContents(ref.current); r.collapse(false);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} role="textbox" aria-label={label} contentEditable suppressContentEditableWarning spellCheck={false}
      onInput={(e) => onChange(e.currentTarget.innerText)}
      onKeyDown={(e) => { if (!multiline && e.key === 'Enter') e.preventDefault(); }}
      style={{ position: 'absolute', left: x, top: y, width: w, outline: 'none', caretColor: 'var(--ink-strong)', whiteSpace: 'pre-wrap', lineHeight: 1.3, fontWeight: 700, fontSize: 18, ...style }}>
      {value}
    </div>
  );
}

const ListMarks = ({ list, lines, top, x = 24, lh = 23 }) => (list ? lines.map((_, i) => (
  list === 'bullet'
    ? <Box key={i} x={x} y={top + i * lh + 9} w={6} h={6} r={3} bg="var(--ink-strong)" />
    : <Box key={i} x={x - 2} y={top + i * lh + 1} w={20} h={20} r={6} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }} />
)) : null);

export function TextEditor() {
  const { route, reset } = useNav();
  const { format } = useStore();
  const save = useSaveQuick();
  const [text, setText] = useState('Call the landlord about the heater');
  const [initial] = useState(text);
  const lines = text.split('\n');
  const indent = format.list ? 26 : 0;
  return (
    <Screen>
      <NoteSheet label="Text" bg={paperOf(format.paper)}>
        <ListMarks list={format.list} lines={lines} top={58} lh={SIZE[format.style] * 1.3} />
        <Editable x={24 + indent} y={58} w={330 - indent} value={initial} onChange={setText} autoFocus label="Note text" style={textStyle(format)} />
      </NoteSheet>
      <StatusBar />
      <EditorHeader onBack={() => (text.trim() ? route('Q02', 'discard') : reset('H01', 'fade'))} onDone={() => { save({ kind: 'text', title: text }); reset('H01', 'fade'); }} />
      <FormatToolbar y={496} />
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}

export function Discard() {
  const { route, back } = useNav();
  return (
    <Sheet top={594} height={250} label="Leave this note?">
      <T x={20} y={34} s="B19" lh={25} c="var(--ink-strong)">Leave this note?</T>
      <T x={20} y={66} s="M15" c="#393939">Your changes are not saved yet.</T>
      <Button x={20} y={109} w={171} kind="secondary" label="Discard" onTap={() => route('Q02D', 'discard')} />
      <Button x={199} y={108} w={171} label="Keep writing" onTap={back} />
    </Sheet>
  );
}

function DrawEditor({ kind, label, bg, children, grid = true, title }) {
  const { reset } = useNav();
  const save = useSaveQuick();
  const s = useStrokes();
  const [tool, setTool] = useState('pencil');
  const { format } = useStore();
  const ink = format.color === '#0a0a0a' ? '#1c2a6b' : format.color;
  return (
    <Screen>
      <NoteSheet label={label} bg={bg} grid={grid}>
        {children}
        <DrawCanvas x={0} y={0} w={390} h={632} tool={tool} s={s} color={ink} />
      </NoteSheet>
      {title && <T x={0} y={60} w={390} s="K17" al="center" c="var(--ink-strong)" style={{ zIndex: 30, pointerEvents: 'none' }}>{title}</T>}
      <StatusBar />
      <EditorHeader onBack={() => reset('H01', 'fade')} onDone={() => { save({ kind, title: label === 'Handwriting' ? 'buy stamps' : 'Canvas', strokes: s.strokes.length }); reset('H01', 'fade'); }} />
      <FormatToolbar y={684} />
      <DrawingTools tool={tool} setTool={setTool} canUndo={s.canUndo} canRedo={s.canRedo} onUndo={s.undo} onRedo={s.redo} />
      <HomeIndicator />
    </Screen>
  );
}

const HAND = { fontFamily: 'Caveat, cursive', fontWeight: 400, fontSize: 40, color: '#1c2a6b', lineHeight: '50px' };

export function HandwritingEditor() {
  const { format } = useStore();
  return (
    <DrawEditor kind="handwriting" label="Handwriting" bg={paperOf(format.paper)}>
      <p style={{ ...HAND, position: 'absolute', left: 30, top: 60, margin: 0, pointerEvents: 'none' }}>buy stamps</p>
      <p style={{ ...HAND, position: 'absolute', left: 30, top: 118, margin: 0, pointerEvents: 'none' }}>call Mom — Sunday</p>
    </DrawEditor>
  );
}

export function CanvasEditor() {
  return (
    <DrawEditor kind="canvas" bg="#efefef" grid={false} title="Personal">
      <Img hash={IMAGES.doodle} x={24} y={260} w={342} h={157} crop={[1, 0, 0.46, 0.25]} style={{ pointerEvents: 'none' }} />
    </DrawEditor>
  );
}

/** Checklist: tick strikes the item and moves it down; "+ Add item" adds a row and focuses it. */
function ChecklistRows({ y0, editable, focusLast, setFocusLast }) {
  const { checklist, setChecklist } = useStore();
  const order = [...checklist.map((it, i) => ({ ...it, i }))].sort((a, b) => a.done - b.done);
  const toggle = (i) => setChecklist((c) => c.map((it, j) => (j === i ? { ...it, done: !it.done } : it)));
  return (
    <>
      {order.map((it, k) => (
        <motion.div key={it.i} layout transition={{ type: 'spring', stiffness: 420, damping: 32 }} style={{ position: 'absolute', left: 0, top: y0 + k * 46, width: 390, height: 40 }}>
          <Tap x={20} y={-2} w={30} h={30} r={8} fx="scale" label={it.done ? 'Untick' : 'Tick'} onTap={() => toggle(it.i)}>
            <Box x={4} y={4} w={22} h={22} r={6} bg={it.done ? '#191919' : '#fff'} style={{ boxShadow: 'inset 0 0 0 2px #191919', transition: 'background .15s' }} />
            <AnimatePresence>{it.done && (
              <motion.svg key="c" initial={{ pathLength: 0, opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} width="22" height="22" viewBox="0 0 22 22" style={{ position: 'absolute', left: 4, top: 4 }}>
                <motion.path d="M6 11.5l3.2 3.2L16 8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
              </motion.svg>
            )}</AnimatePresence>
          </Tap>
          {editable
            ? <input value={it.text} autoFocus={focusLast && it.i === checklist.length - 1} onFocus={() => setFocusLast?.(false)} aria-label={`Item ${k + 1}`}
                onChange={(e) => setChecklist((c) => c.map((x, j) => (j === it.i ? { ...x, text: e.target.value } : x)))}
                style={{ position: 'absolute', left: 58, top: -2, width: 300, height: 27, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 700, fontSize: 18, color: it.done ? '#9a9a9a' : 'var(--ink-strong)', textDecoration: it.done ? 'line-through' : undefined, caretColor: 'var(--ink-strong)' }} />
            : <T x={58} y={0} s="B18" c={it.done ? '#9a9a9a' : 'var(--ink-strong)'} style={{ textDecoration: it.done ? 'line-through' : undefined, transition: 'color .2s' }}>{it.text}</T>}
          {!editable && <Box x={24} y={38} w={342} h={1} bg="#e3e3e3" />}
        </motion.div>
      ))}
    </>
  );
}

export function ChecklistEditor() {
  const { route } = useNav();
  const { checklist, setChecklist, format } = useStore();
  const save = useSaveQuick();
  const [focusLast, setFocusLast] = useState(false);
  const finish = () => { save({ kind: 'checklist', title: checklist[0]?.text }); route('Q02', 'toQ03'); };
  return (
    <Screen>
      <NoteSheet label="Checklist" bg={paperOf(format.paper)}>
        <ChecklistRows y0={60} editable focusLast={focusLast} setFocusLast={setFocusLast} />
        <Tap x={50} y={60 + checklist.length * 46 - 4} w={140} h={32} r={10} label="Add item" onTap={() => { setChecklist((c) => [...c, { text: '', done: false }]); setFocusLast(true); }}>
          <T x={8} y={4} s="M18" c="#9a9a9a">+  Add item</T>
        </Tap>
      </NoteSheet>
      <StatusBar />
      <EditorHeader onBack={finish} onDone={finish} />
      <FormatToolbar y={496} />
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}

export function SavedChecklist() {
  const { route } = useNav();
  const { checklist } = useStore();
  return (
    <Screen>
      <Box x={0} y={100} w={390} h={744} r={32} bg="var(--surface-grid)" clip>
        <GridPaper />
        <T x={0} y={12} w={390} s="K17" al="center" c="var(--ink-strong)">Checklist</T>
        <T x={22} y={58} s="K30" c="var(--ink-strong)">{checklist[0]?.text || 'Note · Dec 13'}</T>
        <T x={22} y={102} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{'Dec 13   /   Personal'}</T>
        <Tap x={329} y={61} w={41} h={41} r={20.5} fx="scale" label="Expand note" onTap={() => route('Q03', 'expand')} style={glassBtn}>
          <Icon name="expand" x={10.5} y={10.5} size={20} />
        </Tap>
        <ChecklistRows y0={148} />
      </Box>
      <StatusBar />
      <Portrait />
      <GlassBack />
      <T x={110} y={60} w={170} s="K17" al="center" c="var(--ink-strong)">Personal</T>
      <MoreButton ctx="note" />
      <BottomNav />
      <EditFab onTap={() => route('Q03', 'edit')} />
      <HomeIndicator />
    </Screen>
  );
}

/* ── Q04 Choose template ──────────────────────────── */
function Tile({ x, y, hash, label, selected, onTap }) {
  return (
    <Tap x={x} y={y} w={80} h={100} r={14} fx={selected ? 'none' : 'scale'} label={label} onTap={onTap}
      style={{ overflow: 'hidden' }}>
      <Img hash={hash} x={0} y={0} w={80} h={100} fit="cover" />
      <Box x={0} y={0} w={80} h={100} r={14} style={{ boxShadow: selected ? 'inset 0 0 0 3px #191919' : 'inset 0 0 0 1px rgba(10,10,10,0.12)', transition: 'box-shadow .15s' }} />
      <AnimatePresence>{selected && (
        <motion.div key="s" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 20 }}
          style={{ position: 'absolute', left: 52, top: 4, width: 24, height: 24, borderRadius: 12, background: '#191919' }}>
          <T x={0} y={3} w={24} s="B14" al="center" c="#fff">✓</T>
        </motion.div>
      )}</AnimatePresence>
    </Tap>
  );
}

export function ChooseTemplate() {
  const { route } = useNav();
  const [sel, setSel] = useState({ type: 'memo', key: 'bear' });
  const label = sel.type === 'memo' ? `Use ${TEMPLATES.find((t) => t.key === sel.key).label} memo` : `Use ${PAPERS.find((t) => t.key === sel.key).label} paper`;
  const go = () => route('Q04', sel.type === 'memo' ? 'memo' : 'notebook', { key: sel.key });
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="New note" pageTitle="Pick a page" subtitle="Memo pads and notebook paper" more="collection" />
      <T x={20} y={192} s="B12" c="rgba(10,10,10,0.5)">MEMO PADS</T>
      {TEMPLATES.map((t, i) => (
        <Tile key={t.key} x={20 + (i % 4) * 90} y={214 + Math.floor(i / 4) * 112} hash={t.hash} label={`${t.label} memo`}
          selected={sel.type === 'memo' && sel.key === t.key} onTap={() => setSel({ type: 'memo', key: t.key })} />
      ))}
      <Box x={20} y={446} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <T x={20} y={462} s="B12" c="rgba(10,10,10,0.5)">NOTEBOOK PAPER</T>
      {PAPERS.map((t, i) => (
        <Tile key={t.key} x={20 + i * 90} y={484} hash={t.hash} label={`${t.label} paper`}
          selected={sel.type === 'paper' && sel.key === t.key} onTap={() => setSel({ type: 'paper', key: t.key })} />
      ))}
      <Button y={747} label={label} clay={IMAGES.clayNewNote} onTap={go} />
      <HomeIndicator />
    </Screen>
  );
}

/* ── Q05 Memo / Notebook ──────────────────────────── */
export function MemoEditor({ params = {} }) {
  const { reset } = useNav();
  const { format } = useStore();
  const save = useSaveQuick();
  const tpl = TEMPLATES.find((t) => t.key === params.key) || TEMPLATES[3];
  const [text, setText] = useState('Thanks for the cake!\nSee you Sunday at 4');
  const [initial] = useState(text);
  return (
    <Screen>
      <NoteSheet bg="#fff" grid={false}>
        <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          style={{ position: 'absolute', left: 24, top: 56, width: 342, height: 386 }}>
          <Img hash={tpl.hash} x={0} y={0} w={342} h={386} fit="cover" r={18} />
        </motion.div>
        <Editable x={75} y={148} w={240} value={initial} onChange={setText} autoFocus label="Memo text" style={{ ...textStyle(format), textAlign: 'center' }} />
      </NoteSheet>
      <StatusBar />
      <EditorHeader onBack={() => reset('H01', 'fade')} onDone={() => { save({ kind: 'memo', title: text, key: tpl.key }); reset('H01', 'fade'); }} />
      <FormatToolbar y={496} />
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}

export function NotebookEditor({ params = {} }) {
  const paper = PAPERS.find((t) => t.key === params.key) || PAPERS[2];
  return (
    <DrawEditor kind="notebook" grid={false} bg="#fff">
      <Img hash={paper.hash} x={0} y={0} w={390} h={792} fit="cover" style={{ pointerEvents: 'none' }} />
      <p style={{ ...HAND, position: 'absolute', left: 30, top: 100, margin: 0, pointerEvents: 'none' }}>buy stamps</p>
      <p style={{ ...HAND, position: 'absolute', left: 30, top: 158, margin: 0, pointerEvents: 'none' }}>call Mom — Sunday</p>
    </DrawEditor>
  );
}
