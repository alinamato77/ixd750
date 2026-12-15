// S02 Ask AI (half sheet) · S03 Answer · S04 Follow-up · S05 No match (expanded 632 sheet).
// One conversation sheet: answers stream in word by word, then the source row fades in. Answers use saved notes only.
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { Button } from '../../components/ui';
import { REDUCED, SCRIM, SPRING } from '../../lib/motion';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const ANSWERS = {
  lunch: { q: 'How much was lunch?', a: 'You spent $16 on lunch.', next: 'total', chip: 'What was my total spending that day?' },
  total: { q: 'Total spending that day?', a: 'You spent $40 that day.', next: 'lunch', chip: 'How much was lunch?' },
  taxi: { q: 'Did I take a taxi?', a: 'I couldn’t find a reliable answer in your notes.', none: true },
};
const PROMPTS = [['lunch', 'How much was lunch?'], ['total', 'What was my total spending that day?']];

/** Only what the saved notes can answer; anything else is the honest "no match". */
const classify = (text) => {
  const t = text.toLowerCase();
  if (/lunch/.test(t)) return 'lunch';
  if (/total|spend|spent|day/.test(t)) return 'total';
  return 'taxi';
};

const HALF = { top: 564, h: 280 };
const FULL = { top: 212, h: 632 };

function Streamed({ text, onDone, reduce }) {
  const words = text.split(' ');
  const [n, setN] = useState(reduce ? words.length : 0);
  useEffect(() => {
    if (n >= words.length) { onDone(); return; }
    const t = setTimeout(() => setN((x) => x + 1), 70);
    return () => clearTimeout(t);
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{words.slice(0, n).join(' ')}</>;
}

function Turn({ kind, live, onSource, onRefine, onCopy, onExport, reduce }) {
  const a = ANSWERS[kind];
  const [done, setDone] = useState(!live);
  const [thinking, setThinking] = useState(live && !reduce);
  useEffect(() => { if (!thinking) return undefined; const t = setTimeout(() => setThinking(false), 1500); return () => clearTimeout(t); }, [thinking]);
  const h = a.none ? 224 : 248;
  const qw = Math.min(300, Math.max(120, a.q.length * 7.2 + 36));
  return (
    <div style={{ position: 'relative', height: 56 + h + 16 }}>
      <motion.div initial={live ? { opacity: 0, y: 10, scale: 0.96 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={SPRING.bouncy}
        style={{ position: 'absolute', left: 370 - qw, top: 0, width: qw, height: 40, borderRadius: 20, background: 'var(--ink)', transformOrigin: 'right center' }}>
        <T x={0} y={12} w={qw} s="B12" al="center" c="#fff">{a.q}</T>
      </motion.div>
      <motion.div initial={live ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0, transition: { delay: live ? 0.15 : 0 } }}
        style={{ position: 'absolute', left: 20, top: 56, width: 350, height: h, borderRadius: 22, background: '#fff', boxShadow: 'inset 0 0 0 1px #e3e3e3' }}>
        <motion.div animate={done ? { scale: 1, rotate: 0 } : { scale: [1, 1.25, 1], rotate: [0, 12, 0] }} transition={done ? { duration: 0.2 } : { duration: 0.8, repeat: Infinity }}
          style={{ position: 'absolute', left: 16, top: 16, width: 18, height: 18 }}>
          <Icon name="sparkle" x={0} y={0} size={18} color="var(--ink-strong)" />
        </motion.div>
        <T x={40} y={19} s="B11" ls="0.44px" c="#525252">FROM YOUR NOTES</T>
        <T x={16} y={46} w={318} s="B18" lh={23} c="var(--ink-strong)">
          {live ? (thinking ? null : <Streamed text={a.a} reduce={reduce} onDone={() => setDone(true)} />) : a.a}
        </T>
        <AnimatePresence>
          {thinking && (
            <motion.div key="sk" exit={{ opacity: 0, transition: { duration: 0.15 } }} style={{ position: 'absolute', left: 16, top: 50 }}>
              {[318, 240, 180].map((w, k) => (
                <motion.div key={k} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.1, repeat: Infinity, delay: k * 0.15 }}
                  style={{ width: w, height: 12, borderRadius: 6, background: '#f2f2f2', marginBottom: 8 }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {done && (
            <motion.div key="rest" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <div style={{ pointerEvents: 'auto' }}>
                {a.none ? (
                  <>
                    <T x={16} y={100} w={318} s="M13" lh={18} c="#393939">Nothing mentions “taxi” around Dec 11. Try other words, a date or a category.</T>
                    <Button x={16} y={160} w={318} kind="secondary" label="Refine search" onTap={onRefine} />
                  </>
                ) : (
                  <>
                    <Tap x={16} y={84} w={318} h={56} r={16} fx="darken" label="Expenses · Dec 11, view original entry" onTap={onSource} style={{ background: 'var(--surface-subtle)' }}>
                      <Img hash={IMAGES.docClay} x={14} y={12} w={32} h={32} />
                      <T x={58} y={9} s="B13" c="var(--ink-strong)">Expenses · Dec 11</T>
                      <T x={58} y={29} s="M12" c="var(--ink-strong)" style={{ textDecoration: 'underline', textUnderlineOffset: 2 }}>View original entry</T>
                      <Icon name="chevron-right" x={284} y={18} size={20} />
                    </Tap>
                    <T x={16} y={156} w={318} s="M12" lh={16} c="#525252">Answers use only your saved notes. Open the source to check.</T>
                    <Box x={16} y={200} w={318} h={1} bg="#e3e3e3" />
                    <Tap x={10} y={206} w={86} h={36} r={12} label="Copy" onTap={onCopy}>
                      <Icon name="copy" x={6} y={8} size={20} color="var(--ink-strong)" />
                      <T x={34} y={9} s="B13" c="var(--ink-strong)">Copy</T>
                    </Tap>
                    <Tap x={110} y={206} w={96} h={36} r={12} label="Export" onTap={onExport}>
                      <Icon name="export" x={6} y={8} size={20} color="var(--ink-strong)" />
                      <T x={34} y={9} s="B13" c="var(--ink-strong)">Export</T>
                    </Tap>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function AskAI({ start }) {
  const { back, route, go } = useNav();
  const { toast, reduceMotion } = useStore();
  const [turns, setTurns] = useState(start ? [].concat(start).map((kind, id) => ({ kind, id, live: false })) : []);
  const [full, setFull] = useState(!!start);
  const [scope, setScope] = useState('note');
  const [text, setText] = useState('');
  const scroller = useRef(null);
  const drag = useDragControls();
  const seq = useRef(10);
  const geo = full ? FULL : HALF;

  const ask = (kind) => {
    setTurns((t) => [...t, { kind, id: seq.current++, live: true }]);
    setFull(true);
    setText('');
  };
  useEffect(() => {
    const el = scroller.current;
    if (el) setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }), 60);
  }, [turns.length, full, reduceMotion]);

  const send = () => { if (text.trim()) ask(classify(text)); };
  const last = turns[turns.length - 1];
  const chip = last && !ANSWERS[last.kind].none ? ANSWERS[last.kind] : null;

  return (
    <>
      <motion.div aria-hidden onClick={back} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: SCRIM }} exit={{ opacity: 0, transition: SCRIM }}
        style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.3)', zIndex: 60 }} />
      <motion.div role="dialog" aria-label="Ask AI"
        initial={reduceMotion ? { opacity: 0, top: geo.top } : { top: 844 }}
        animate={{ top: geo.top, opacity: 1, transition: reduceMotion ? REDUCED : SPRING.bouncy }}
        exit={reduceMotion ? { opacity: 0, transition: REDUCED } : { top: 844, transition: { type: 'spring', stiffness: 380, damping: 36 } }}
        drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.05, bottom: 0.9 }}
        onDragEnd={(_, i) => {
          if (full && (i.offset.y > 260 || i.velocity.y > 1400)) back();
          else if (full && (i.offset.y > 80 || i.velocity.y > 500)) setFull(false);
          else if (!full && (i.offset.y > 80 || i.velocity.y > 500)) back();
        }}
        style={{ position: 'absolute', left: 0, width: 390, height: 844, background: '#fff', borderRadius: '32px 32px 0 0', boxShadow: 'var(--shadow-sheet)', zIndex: 61 }}>
        <div onPointerDown={(e) => drag.start(e)} style={{ position: 'absolute', left: 0, top: 0, width: 390, height: 24, cursor: 'grab', touchAction: 'none', zIndex: 3 }}>
          <Box x={177} y={8} w={36} h={5} r={3} bg="var(--surface-pressed)" />
        </div>
        <T x={20} y={30} s="B16" lh={22}>Ask AI</T>
        <Box x={106} y={22} w={220} h={40} r={20} bg="var(--surface-subtle)">
          <motion.div animate={{ left: scope === 'note' ? 4 : 110 }} transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            style={{ position: 'absolute', top: 4, width: 106, height: 32, borderRadius: 16, background: 'var(--ink)' }} />
          {[['note', 'This note', 4], ['all', 'All notes', 110]].map(([k, label, x]) => (
            <Tap key={k} x={x} y={4} w={106} h={32} r={16} fx="none" label={label} onTap={() => setScope(k)}>
              <T x={0} y={8} w={106} s="B12" lh={16} al="center" c={scope === k ? '#fff' : 'var(--ink)'} style={{ transition: 'color .2s' }}>{label}</T>
            </Tap>
          ))}
        </Box>
        <Tap x={326} y={20} w={44} h={44} r={22} fx="darken" label={full ? 'Collapse' : 'Expand'} style={{ background: 'var(--surface-subtle)' }}
          onTap={() => { if (full) setFull(false); else if (turns.length) setFull(true); else ask('lunch'); }}>
          <Icon name={full ? 'collapse' : 'chevron-up'} x={full ? 12 : 6} y={full ? 12 : 6} size={full ? 20 : 32} />
        </Tap>

        {/* Half: prompt chips */}
        <AnimatePresence initial={false}>
          {!full && (
            <motion.div key="half" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
              {PROMPTS.map(([k, p], i) => (
                <Tap key={k} x={20} y={82 + i * 54} w={350} h={44} r={22} fx="darken" label={p} onTap={() => ask(k)} style={{ background: 'var(--surface-subtle)' }}>
                  <T x={16} y={12} w={260} s="M14" lh={20}>{p}</T>
                  <Icon name="chevron-right" x={314} y={12} size={20} />
                </Tap>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expanded: the thread */}
        {full && (
          <div ref={scroller} className="no-scrollbar" style={{ position: 'absolute', left: 0, top: 70, width: 390, height: 478, overflowY: 'auto', overflowX: 'hidden' }}>
            <div style={{ paddingTop: 14 }}>
              {turns.map((t) => (
                <Turn key={t.id} kind={t.kind} live={t.live} reduce={reduceMotion}
                  onSource={() => route('AskAI', 'source')} onRefine={() => route('AskAI', 'refine')}
                  onCopy={() => { navigator.clipboard?.writeText(`${ANSWERS[t.kind].a} · Expenses · Dec 11`).catch(() => {}); toast('Copied', { duration: 2000 }); }}
                  onExport={() => go('R10', 'push')} />
              ))}
              {chip && (
                <motion.div key={`chip${last.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: last.live ? 0.9 : 0 } }} style={{ position: 'relative', height: 60 }}>
                  <Tap x={20} y={0} w={350} h={44} r={22} fx="darken" label={chip.chip} onTap={() => ask(chip.next)} style={{ background: 'var(--surface-subtle)' }}>
                    <T x={16} y={12} w={290} s="M14" lh={20}>{chip.chip}</T>
                    <Icon name="chevron-right" x={314} y={12} size={20} />
                  </Tap>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* Input */}
        <motion.div animate={{ top: full ? 560 : 208 }} transition={SPRING.gentle}
          style={{ position: 'absolute', left: 20, width: 350, height: 52, borderRadius: 26, background: '#fff', boxShadow: `inset 0 0 0 ${text ? 2 : 1.5}px ${text ? '#0a0a0a' : '#e3e3e3'}` }}>
          <Icon name="sparkle" x={14} y={10} size={32} />
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Ask about your notes…" aria-label="Ask about your notes"
            style={{ position: 'absolute', left: 52, top: 0, width: 246, height: 52, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 500, fontSize: 14, color: 'var(--ink-strong)' }} />
          <Tap x={306} y={8} w={36} h={36} r={18} fx="scale" label="Send" disabled={!text.trim()} onTap={send} style={{ background: text.trim() ? 'var(--ink)' : '#e6e6e6', transition: 'background .15s' }}>
            <Icon name="send" x={8} y={8} size={20} color={text.trim() ? '#fff' : '#8c8c8c'} />
          </Tap>
        </motion.div>
      </motion.div>
    </>
  );
}

export const S03 = () => <AskAI start="lunch" />;
export const S04 = () => <AskAI start={['lunch', 'total']} />;
export const S05 = () => <AskAI start="taxi" />;
