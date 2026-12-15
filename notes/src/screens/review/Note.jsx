// Reading list note in its saved states:
//   R11 Saved with review (1 word to check) · R11e expanded, fix the word in place
//   R02 Saved note (corrected) · R09 Updated with Undo (4 s → R02) · R05b Copied
// The store decides what the note shows, so every route stays consistent. Opening a saved note never reruns recognition.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { BottomNav, DoneButton, EditFab, GlassBack, HomeIndicator, Keyboard, MoreButton, Portrait, StatusBar } from '../../components/chrome';
import { FormatToolbar } from '../../components/editor';
import { ReadingSheet, ScanHeader, UncertainMark } from '../../components/note';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

import { LONG, MEANINGS, NOTE, WORDS, copyLine } from '../../data/notes';

export { MEANINGS, copyLine };

const WARN_BG = 'radial-gradient(85% 67% at 100% 0%, #ffd3a7 0%, #fbe7cd 42%, #f2f2f2 100%)';

function WarningBanner() {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      style={{ position: 'absolute', left: 19, top: 686, width: 350, height: 50, borderRadius: 25, background: WARN_BG, zIndex: 5 }}>
      <Img hash={IMAGES.signWarning} x={30} y={8} w={34} h={34} />
      <T x={76} y={15} s="B15" c="var(--ink-strong)">Saved with 1 word to check</T>
    </motion.div>
  );
}

function Rows({ words, selected, onWord, onSelect, check }) {
  return words.map((w, i) => (
    <div key={i}>
      {selected === i && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ position: 'absolute', left: 19, top: 136 + i * 51, width: 352, height: 40, borderRadius: 8, background: 'rgba(117,192,224,0.35)' }} />}
      <Tap x={16} y={138 + i * 51} w={350} h={40} r={8} fx="none" label={`${w} — ${MEANINGS[i]}`} onTap={onWord && i === 0 ? onWord : onSelect ? () => onSelect(i) : undefined}
        onLongPress={onSelect ? () => onSelect(i) : undefined} style={{ cursor: onWord || onSelect ? 'pointer' : 'default' }}>
        <T x={8} y={6} s="B18" c="var(--ink-strong)">{w}</T>
        {check && i === 0 && (
          <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 12, delay: 0.25 }}
            style={{ position: 'absolute', left: 8 + w.length * 10.5 + 6, top: 2, width: 28, height: 28 }}>
            <Img hash={IMAGES.signCheck} x={0} y={0} w={28} h={28} />
          </motion.div>
        )}
        <T x={177} y={6} s="M18" c="var(--ink-strong)">{MEANINGS[i]}</T>
      </Tap>
      <Box x={24} y={184 + i * 51} w={342} h={1} bg="#e3e3e3" />
    </div>
  ));
}

/** R02c — tapping a row selects it and shows Copy · Copy with source · Original above it. */
function RowActions({ row, onClose, onCopy, onSource, onOriginal }) {
  const top = 280 + 138 + row * 51 - 53;
  return (
    <>
      <div aria-hidden onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 40 }} />
      <motion.div initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: 'spring', stiffness: 520, damping: 26 }}
        style={{ position: 'absolute', left: 55, top, width: 280, height: 37, borderRadius: 18, background: '#0a0a0a', boxShadow: '0 8px 20px rgba(0,0,0,0.22)', zIndex: 41, display: 'flex', alignItems: 'center', padding: '0 6px', transformOrigin: '50% 100%' }}>
        {[['Copy', onCopy, 58], ['Copy with source', onSource, 136], ['Original', onOriginal, 74]].map(([label, fn, w], k) => (
          <Tap key={label} x={k === 0 ? 6 : k === 1 ? 64 : 200} y={0} w={w} h={37} r={18} fx="darken" tone="dark" label={label} onTap={fn}>
            <T x={0} y={10} w={w} s="B13" al="center" c="#fff">{label}</T>
          </Tap>
        ))}
        <div style={{ position: 'absolute', left: 134, bottom: -5, width: 12, height: 12, background: '#0a0a0a', transform: 'rotate(45deg)', borderRadius: 2 }} />
      </motion.div>
    </>
  );
}

export default function Note({ variant = 'R11', params = {} }) {
  const { route, stack, go } = useNav();
  const { word, undoWord, resolveWord, toast, remember, recall, dismiss } = useStore();
  const needsReview = word.status === 'needs';
  const words = WORDS(word.value);
  const [actions, setActions] = useState(null);
  const from = needsReview ? 'R11' : variant === 'R09' || variant === 'R05b' ? variant : 'R02';
  const copyOpen = stack[stack.length - 1]?.id === 'R05';
  const selected = copyOpen ? (recall('note').selectedRow ?? 0) : null;
  const left = useRef(false);

  useEffect(() => {
    // Opened directly (deep link): R02, R09 and R05b show the corrected note
    if (variant !== 'R11' && word.status === 'needs') resolveWord(NOTE.suggestion);
    let timer;
    left.current = false;
    if (variant === 'R09' && !params.silent) {
      const id = toast(`Changed to “${word.status === 'needs' ? NOTE.suggestion : word.value}”`, { duration: 4000, action: { label: 'Undo', onAction: () => { left.current = true; undoWord(); route('R09', 'undo'); } } });
      timer = setTimeout(() => { if (!left.current) route('R09', 'timeout'); }, 4000);
      return () => { clearTimeout(timer); left.current = true; dismiss(id); };
    }
    if (variant === 'R05b') toast(params.unverified ? 'Copied text · unverified' : 'Copied with source', { duration: 3000 });
    return undefined;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (i) => { left.current = true; setActions(null); remember('note', { selectedRow: i }); route(from, 'selectRow'); };
  const copyPlain = (i) => { navigator.clipboard?.writeText(`${words[i]} — ${MEANINGS[i]}`).catch(() => {}); setActions(null); toast('Copied', { duration: 2000 }); };
  const back = () => route(variant === 'R05b' ? 'R05b' : from, 'back');

  return (
    <Screen>
      <ScanHeader hash={IMAGES.italianVerbs} />
      <ReadingSheet label="Notebook" title={NOTE.title} meta={NOTE.meta} layout={needsReview ? 'review' : 'preview'}
        action="Sources" onAction={() => route(from, 'sources')} onExpand={() => route(from, 'expand')}>
        <AnimatePresence>{needsReview && <UncertainMark key="u" x={19} y={141} w={50} waveW={40} />}</AnimatePresence>
        <Rows words={words} selected={selected ?? actions} check={variant === 'R09' && !needsReview}
          onWord={needsReview ? () => route('R11', 'uncertainWord') : undefined} onSelect={needsReview ? undefined : (i) => { left.current = true; setActions(i); }} />
        {needsReview && <T x={22} y={359} s="B14" c="var(--warning-count)">1 word to check</T>}
      </ReadingSheet>
      <AnimatePresence>{needsReview && <WarningBanner key="w" />}</AnimatePresence>
      <AnimatePresence>{actions !== null && <RowActions key="a" row={actions} onClose={() => setActions(null)} onCopy={() => copyPlain(actions)} onSource={() => select(actions)} onOriginal={() => { setActions(null); route(from, 'sources'); }} />}</AnimatePresence>
      <StatusBar />
      <Portrait />
      <GlassBack light onTap={back} />
      <MoreButton ctx="note" light />
      <BottomNav shifted={!(needsReview || variant === 'R09')} />
      <EditFab hidden={needsReview || variant === 'R09'} onTap={() => route(from === 'R05b' ? 'R05b' : 'R02', 'edit')} />
      <HomeIndicator />
    </Screen>
  );
}

export const R11 = (p) => <Note variant="R11" {...p} />;
export const R02 = (p) => <Note variant="R02" {...p} />;
export const R09 = (p) => <Note variant="R09" {...p} />;
export const R05b = (p) => <Note variant="R05b" {...p} />;

/** R11e — expanded R11. Edit fixes the flagged word in place: keyboard + format toolbar rise, Done saves → R02. */
export function R11e() {
  const { route } = useNav();
  const { word, resolveWord, log } = useStore();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(word.value);
  const input = useRef(null);
  const changed = value.trim() && value.trim() !== word.value;
  const flagged = word.status === 'needs' && !changed;
  useEffect(() => { if (editing && input.current) { input.current.focus(); input.current.select(); } }, [editing]);
  const done = () => { if (changed) { resolveWord(value.trim()); log(`Ivy changed “${word.value}” to “${value.trim()}” (manual)`); route('R11e', 'done'); } else { setEditing(false); } };
  const words = WORDS('').slice(1);
  // In edit mode every line of the note is editable in place (keyboard or typing)
  const ed = editing ? { contentEditable: true, suppressContentEditableWarning: true, spellCheck: false, onClick: (e) => e.stopPropagation(), style: { outline: 'none', minWidth: 20, caretColor: 'var(--ink-strong)', cursor: 'text' } } : {};
  return (
    <Screen>
      <ReadingSheet label="Notebook" title={NOTE.title} meta={NOTE.meta} top={47} height={797} layout="review"
        action="Sources" onAction={() => route('R11e', 'sources')} onExpand={editing ? false : () => route('R11e', 'collapse')} expandIcon="collapse">
        <AnimatePresence>{flagged && <UncertainMark key="u" x={19} y={141} w={50} waveW={40} />}</AnimatePresence>
        {editing
          ? <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && done()} aria-label="Word" spellCheck={false}
              style={{ position: 'absolute', left: 24, top: 141, width: 150, height: 29, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)', caretColor: 'var(--ink-strong)', padding: 0 }} />
          : <Tap x={16} y={138} w={160} h={40} r={8} fx="none" label={`${value} — ${MEANINGS[0]}`} onTap={() => (word.status === 'needs' ? route('R11e', 'uncertainWord') : undefined)}>
              <T x={8} y={6} s="B18" c="var(--ink-strong)">{value}</T>
            </Tap>}
        <T x={193} y={144} s="M18" c="var(--ink-strong)" {...ed}>{MEANINGS[0]}</T>
        <Box x={24} y={184} w={342} h={1} bg="#e3e3e3" />
        {words.map((w, i) => (
          <div key={w}>
            <T x={24} y={195 + i * 51} s="B18" c="var(--ink-strong)" {...ed}>{w}</T>
            <T x={193} y={195 + i * 51} s="M18" c="var(--ink-strong)" {...ed}>{MEANINGS[i + 1]}</T>
            <Box x={24} y={235 + i * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
        <AnimatePresence>{flagged && <motion.div key="c" exit={{ opacity: 0, transition: { duration: 0.2 } }}><T x={22} y={359} s="B14" c="var(--warning-count)">1 word to check</T></motion.div>}</AnimatePresence>
      </ReadingSheet>
      <AnimatePresence>
        {!editing && (
          <motion.div key="pencil" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} style={{ position: 'absolute', left: 267, top: 110, width: 32, height: 31, zIndex: 6 }}>
            <Tap x={0} y={0} w={32} h={31} r={15.5} fx="scale" label="Edit note" onTap={() => setEditing(true)} style={{ background: '#fff' }}>
              <Icon name="edit" x={8} y={7.5} size={16} color="var(--ink-strong)" />
            </Tap>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{!editing && word.status === 'needs' && <WarningBanner key="w" />}</AnimatePresence>
      <StatusBar />
      <Portrait />
      <GlassBack onTap={() => route('R11e', 'back')} />
      {editing && <DoneButton onTap={done} />}
      <MoreButton ctx="note" />
      <BottomNav hidden={editing} />
      {editing && <FormatToolbar y={496} from="R04" />}
      <AnimatePresence>{editing && <Keyboard key="k" />}</AnimatePresence>
      <HomeIndicator />
    </Screen>
  );
}

const RISK = [['Rischi MP', 'Raw-material risks'], ['Shelf-life', 'Ask suppliers'], ['Fornitori', 'Score by risk'], ['Categorie', 'Origin · product']];

/** R02b — Risk notes (two-page working-note spread). Key terms (IT) → meaning (EN). */
export function R02b() {
  const { route } = useNav();
  return (
    <Screen>
      <ScanHeader hash={IMAGES.workingNote} page={false} />
      <ReadingSheet label="Work notes" title="Risk notes" meta={'Oct 21   /   Work notes   ·   2 pages'} action="Sources" onAction={() => route('R02b', 'sources')} onExpand={() => route('R02b', 'expand')}>
        {RISK.map(([it, en], i) => (
          <div key={it}>
            <T x={24} y={144 + i * 51} s="B18" c="var(--ink-strong)">{it}</T>
            <T x={193} y={144 + i * 51} s="M18" c="var(--ink-strong)">{en}</T>
            <Box x={24} y={184 + i * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
      </ReadingSheet>
      <StatusBar />
      <Portrait />
      <GlassBack light />
      <MoreButton ctx="note" light />
      <BottomNav shifted />
      <EditFab onTap={() => route('R02b', 'edit')} />
      <HomeIndicator />
    </Screen>
  );
}

/** R09m — the Dec 14 scan after all three words were confirmed. Toast with Undo (4 s). */
export function R09m() {
  const { route } = useNav();
  const { long, setLong, toast, dismiss } = useStore();
  const fixed = long.map((v, k) => v || LONG.flags[k].fix);
  useEffect(() => {
    const id = toast(`${LONG.flags.length} words fixed`, { duration: 4000, action: { label: 'Undo', onAction: () => { setLong([null, null, null]); route('R09m', 'undo'); } } });
    return () => dismiss(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen>
      <ScanHeader hash={IMAGES.italianVerbs} />
      <ReadingSheet label="Notebook" title={NOTE.title} meta={LONG.savedMeta} action="Sources" onAction={() => route('R09m', 'sources')} onExpand={() => route('R09m', 'expand')}>
        {LONG.lines.map((ln, li) => (
          <div key={li}>
            <div style={{ position: 'absolute', left: 24, top: 141 + li * 51, height: 30, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)' }}>
              {ln.map((seg, k) => (typeof seg === 'string' ? <span key={k}>{seg}</span> : (
                <span key={k} style={{ display: 'inline-flex', alignItems: 'center' }}>
                  {fixed[seg]}
                  <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 12, delay: 0.2 + seg * 0.12 }}
                    style={{ display: 'inline-block', width: 28, height: 28, margin: '0 4px', position: 'relative' }}>
                    <Img hash={IMAGES.signCheck} x={0} y={0} w={28} h={28} />
                  </motion.span>
                </span>
              )))}
            </div>
            <Box x={24} y={184 + li * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
      </ReadingSheet>
      <StatusBar />
      <Portrait />
      <GlassBack light onTap={() => route('R09m', 'back')} />
      <MoreButton ctx="note" light />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}
