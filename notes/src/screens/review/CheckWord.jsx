// R06 Check word (AI suggestion) · R07 same card with the field focused · R06m multi-flag (i OF n, card slides
// to the next flag after each confirm, R09m after the last) · R06L low confidence (no suggestion, type it).
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { BottomNav, HomeIndicator, Keyboard, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { LONG, NOTE } from '../../data/notes';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

/** After a correction: back to the draft when it came from capture (C06), otherwise show R09. */
function useApplyCorrection() {
  const { stack, backTo, replaceFrom } = useNav();
  const { resolveWord, undoWord, toast } = useStore();
  return (value) => {
    resolveWord(value);
    const fromDraft = stack.some((e) => e.id === 'C06');
    if (fromDraft) {
      backTo('C06');
      toast(`Changed to “${value}”`, { duration: 5000, action: { label: 'Undo', onAction: undoWord } });
    } else {
      const from = [...stack].reverse().find((e) => ['R06', 'R07', 'R06L'].includes(e.id))?.id || 'R06';
      replaceFrom(from, 'R09', 'fade');
    }
  };
}

const card = { background: 'radial-gradient(85% 67% at 100% 0%, #ffd3a7 0%, #fbe7cd 42%, #f2f2f2 100%)' };

function Photo({ box, pulse = true }) {
  return (
    <Box x={0} y={0} w={390} h={317} bg="#ededed" clip>
      <Img hash={IMAGES.italianVerbs} x={0} y={-54} w={390} h={520} fit="cover" />
      <motion.div animate={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: pulse ? [1, 0.55, 1] : 1 }}
        transition={{ left: { type: 'spring', stiffness: 260, damping: 26 }, top: { type: 'spring', stiffness: 260, damping: 26 }, width: { type: 'spring', stiffness: 260, damping: 26 }, height: { type: 'spring', stiffness: 260, damping: 26 }, opacity: { duration: 1.6, repeat: Infinity } }}
        style={{ position: 'absolute', borderRadius: 8, background: 'rgba(255,188,153,0.18)', border: '2px solid #c2541e' }}>
        <div style={{ position: 'absolute', left: -8, top: -8, width: 16, height: 16, borderRadius: 8, background: '#c2541e' }} />
      </motion.div>
    </Box>
  );
}

function Dots({ n, i }) {
  return (
    <div style={{ position: 'absolute', left: 183, top: 29, display: 'flex', gap: 6 }}>
      {Array.from({ length: n }, (_, k) => (
        <motion.div key={k} animate={{ backgroundColor: k < i ? '#0a0a0a' : k === i ? '#c2541e' : '#d6d6d6', scale: k === i ? 1.15 : 1 }}
          style={{ width: 12, height: 12, borderRadius: 6, position: 'relative' }}>
          {k < i && <svg width="8" height="8" viewBox="0 0 8 8" style={{ position: 'absolute', left: 2, top: 2 }}><path d="M1.5 4.2l1.6 1.6L6.5 2.4" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}
        </motion.div>
      ))}
    </div>
  );
}

export function CheckWord({ focus = false, params = {} }) {
  const { route, replace } = useNav();
  const { log, long, setLong, toast } = useStore();
  const apply = useApplyCorrection();
  const multi = params.index !== undefined;
  const [idx, setIdx] = useState(params.index ?? 0);
  const flag = multi ? LONG.flags[idx] : { read: NOTE.flagged, fix: NOTE.suggestion, box: NOTE.box };
  const [value, setValue] = useState(flag.fix);
  const [focused, setFocused] = useState(focus);
  const ref = useRef(null);
  useEffect(() => { if (focus && ref.current) { ref.current.focus(); ref.current.select(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const v = value.trim();
  const edit = () => { ref.current.focus(); ref.current.select(); };
  const confirm = (manual) => {
    if (!v) return;
    log(`Ivy changed “${flag.read}” to “${v}” (${manual || v !== flag.fix ? 'manual' : 'AI suggestion'})`);
    if (!multi) { apply(v); return; }
    const next = long.map((x, k) => (k === idx ? v : x));
    setLong(next);
    const n = next.findIndex((x) => x === null);
    if (n < 0) { replace('R09m', 'fade'); return; }
    ref.current?.blur();
    setIdx(n); setValue(LONG.flags[n].fix);
  };
  const total = multi ? LONG.flags.length : 1;
  return (
    <Screen bg="var(--surface-subtle)">
      <Photo box={flag.box} />
      <Box x={0} y={280} w={390} h={289} style={{ ...card, borderRadius: '32px 32px 0 0' }}>
        <T x={20} y={28} s="B11" lh={14} ls="0.44px" c="#c2541e">{`CHECK THIS WORD · ${idx + 1} OF ${total}`}</T>
        {multi && <Dots n={total} i={idx} />}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={idx} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            style={{ position: 'absolute', left: 20, top: 52, width: 350 }}>
            <T x={0} y={0} w={350} s="B16" lh={22}>{`Did you mean “${flag.fix}”?`}</T>
          </motion.div>
        </AnimatePresence>
        <Tap x={20} y={84} w={350} h={48} r={24} fx="darken" tone="dark" label={`Confirm “${v}”`} disabled={!v} onTap={() => confirm(false)}
          style={{ background: 'var(--ink)', opacity: v ? 1 : 0.4 }}>
          <T x={40} y={14} w={270} s="B15" lh={20} al="center" c="#fff">{`Confirm “${v}”`}</T>
          <Icon name="sparkle" x={302} y={8} size={32} color="#fff" />
        </Tap>
        <Box x={20} y={146} w={350} h={56} r={16} bg="#fff" style={{ boxShadow: `inset 0 0 0 ${focused ? 2 : 1.5}px #0a0a0a` }}>
          <input ref={ref} value={value} onChange={(e) => setValue(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            onKeyDown={(e) => e.key === 'Enter' && confirm(true)} aria-label="Word" spellCheck={false}
            style={{ position: 'absolute', left: 16, top: 0, width: 280, height: 56, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)', caretColor: 'var(--ink-strong)', padding: 0 }} />
          <AnimatePresence mode="wait" initial={false}>
            {focused
              ? <motion.div key="send" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} style={{ position: 'absolute', left: 302, top: 10, width: 36, height: 36 }}>
                  <Tap x={0} y={0} w={36} h={36} r={18} fx="scale" label="Send" disabled={!v} onTap={() => confirm(true)} style={{ background: v ? 'var(--ink)' : '#d6d6d6' }}>
                    <div onMouseDown={(e) => e.preventDefault()} style={{ position: 'absolute', inset: 0 }}><Icon name="send" x={8} y={8} size={20} color="#fff" /></div>
                  </Tap>
                </motion.div>
              : <motion.div key="pen" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} style={{ position: 'absolute', left: 303, top: 12, width: 32, height: 32 }}>
                  <Tap x={0} y={0} w={32} h={32} r={16} fx="scale" label="Edit" onTap={edit}><Icon name="edit" x={7} y={7} size={18} color="var(--ink-strong)" /></Tap>
                </motion.div>}
          </AnimatePresence>
        </Box>
        <Button x={20} y={220} w={171} kind="secondary" onGrey label="Edit manually" onTap={edit} />
        <Button x={199} y={220} w={171} kind="secondary" onGrey label="Review later" onTap={() => { if (multi) { route('R06m', 'reviewLater'); toast(`${long.filter((x) => x === null).length} words left to check`, { duration: 3000 }); } else route('R06', 'reviewLater'); }} />
      </Box>
      <Tap x={116} y={576} w={158} h={36} r={18} label="Ask a teammate" onTap={() => route('R06', 'askTeammate')}>
        <T x={0} y={8} w={158} s="B15" al="center" c="var(--ink-strong)" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Ask a teammate</T>
      </Tap>
      <StatusBar />
      <PageHeader light more="note" />
      <BottomNav hidden={focused} />
      <AnimatePresence>{focused && <Keyboard key="k" />}</AnimatePresence>
      <HomeIndicator />
    </Screen>
  );
}

export const CorrectWord = (p) => <CheckWord focus {...p} />;

const Initial = ({ word, color }) => (
  <span><span style={{ color }}>{word[0]}</span>{word.slice(1)}</span>
);

/** R06 — Review AI suggestion: saved text → AI suggestion, the first letter marked, and why the AI suggests it. */
export function ReviewSuggestion() {
  const { route } = useNav();
  const { log, word } = useStore();
  const apply = useApplyCorrection();
  const saved = word.status === 'needs' ? word.value : NOTE.flagged;
  const use = () => { log(`Ivy changed “${saved}” to “${NOTE.suggestion}” (AI suggestion)`); apply(NOTE.suggestion); };
  return (
    <Screen bg="var(--surface-subtle)">
      <Box x={0} y={0} w={390} h={317} bg="#ededed" clip>
        <Img hash={IMAGES.italianVerbs} x={0} y={-4} w={390} h={520} fit="cover" />
        <motion.div animate={{ opacity: [1, 0.55, 1] }} transition={{ duration: 1.6, repeat: Infinity }}
          style={{ position: 'absolute', left: 276, top: 118, width: 75, height: 42, borderRadius: 8, background: 'rgba(255,188,153,0.18)', border: '2px solid #c2541e' }}>
          <div style={{ position: 'absolute', left: -8, top: -8, width: 16, height: 16, borderRadius: 8, background: '#c2541e' }} />
        </motion.div>
      </Box>
      <Box x={0} y={280} w={390} h={460} style={{ ...card, borderRadius: '32px 32px 0 0' }}>
        <T x={20} y={23} s="B11" lh={14} ls="0.44px" c="#c2541e">AI SUGGESTION  ·  1 OF 1</T>
        <T x={20} y={47} w={350} s="B23" lh={32} c="#0a0a0a">Check the first letter</T>
        <Box x={20} y={95} w={350} h={90} r={19} bg="#fff">
          <T x={0} y={14} w={154} s="R13" al="center" c="#191919">Saved text</T>
          <T x={196} y={14} w={154} s="R13" al="center" c="#191919">AI suggestion</T>
          <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ position: 'absolute', left: 0, top: 36, width: 154, margin: 0, textAlign: 'center', fontWeight: 700, fontSize: 27, lineHeight: '35px', color: '#191919' }}><Initial word={saved} color="#cf352a" /></motion.p>
          <motion.p initial={{ x: -8, opacity: 0 }} animate={{ x: [0, 4, 0], opacity: 1 }} transition={{ x: { duration: 1.4, repeat: Infinity, delay: 0.6 }, opacity: { delay: 0.2 } }} style={{ position: 'absolute', left: 153, top: 31, width: 44, margin: 0, textAlign: 'center', fontSize: 22, lineHeight: '29px', color: '#191919' }}>→</motion.p>
          <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 16, delay: 0.35 }} style={{ position: 'absolute', left: 196, top: 36, width: 154, margin: 0, textAlign: 'center', fontWeight: 700, fontSize: 27, lineHeight: '35px', color: '#191919' }}><Initial word={NOTE.suggestion} color="#c2541e" /></motion.p>
        </Box>
        <Icon name="sparkle" x={15} y={203} size={26} color="#191919" />
        <T x={44} y={204} w={290} s="B15" c="#191919">Why this suggestion?</T>
        <Img hash={IMAGES.mascot} x={339} y={198} w={30} h={30} />
        <T x={20} y={228} w={350} s="R15" c="#191919">“Typo” matches the start of “Typographic.”</T>
        <Button x={20} y={288} w={350} h={48} label="Use suggestion" onTap={use} />
        <Button x={20} y={346} w={171} kind="secondary" onGrey label="Edit manually" onTap={() => route('R06', 'editManually')} />
        <Button x={199} y={346} w={171} kind="secondary" onGrey label="Review later" onTap={() => route('R06', 'reviewLater')} />
      </Box>
      <Tap x={116} y={682} w={158} h={36} r={18} label="Ask a teammate" onTap={() => route('R06', 'askTeammate')}>
        <T x={0} y={8} w={158} s="B15" al="center" c="var(--ink-strong)" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Ask a teammate</T>
      </Tap>
      <StatusBar />
      <PageHeader light more="note" />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}
export function CheckWordMulti({ params = {} }) {
  const index = params.index ?? 1;
  const { long, setLong } = useStore();
  // Opened as "2 OF 3" / "3 OF 3": the earlier words count as confirmed
  const [ready] = useState(() => { if (long.slice(0, index).some((v) => v === null)) setTimeout(() => setLong((l) => l.map((v, k) => (k < index && v === null ? LONG.flags[k].fix : v))), 0); return true; });
  return ready && <CheckWord params={{ index }} />;
}

/** R06L — the AI can't read the word: no suggestion, only the source crop and an empty field. */
export function LowConfidence() {
  const { route } = useNav();
  const { log } = useStore();
  const apply = useApplyCorrection();
  const [value, setValue] = useState('');
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const v = value.trim();
  const send = () => { if (!v) return; log(`Ivy typed “${v}” for an unreadable word (manual)`); apply(v); };
  return (
    <Screen>
      <Box x={0} y={104} w={390} h={440} style={{ background: 'radial-gradient(85% 67% at 100% 0%, #fde2d3 0%, #f8ece6 42%, #f2f2f2 100%)', borderRadius: '32px 32px 0 0' }}>
        <T x={20} y={24} s="B11" lh={14} ls="0.44px" c="#cf352a">CAN’T READ THIS WORD · 1 OF 1</T>
        <T x={20} y={46} s="B16" lh={21}>Type what it says</T>
        <Box x={20} y={80} w={350} h={140} r={16} clip bg="#eee">
          <Img hash={IMAGES.italianVerbs} x={-80} y={-150} w={520} h={693} fit="cover" />
        </Box>
        <Box x={20} y={236} w={350} h={56} r={16} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #0a0a0a' }}>
          <input ref={ref} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} aria-label="Word" spellCheck={false}
            style={{ position: 'absolute', left: 18, top: 0, width: 280, height: 56, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)', caretColor: 'var(--ink-strong)', padding: 0 }} />
          <Tap x={306} y={10} w={36} h={36} r={18} fx="scale" label="Send" disabled={!v} onTap={send} style={{ background: v ? '#0a0a0a' : '#d6d6d6', transition: 'background .15s' }}>
            <div onMouseDown={(e) => e.preventDefault()} style={{ position: 'absolute', inset: 0 }}><Icon name="send" x={8} y={8} size={20} color="#fff" /></div>
          </Tap>
        </Box>
        <Button x={20} y={308} w={171} kind="secondary" onGrey label="Review later" onTap={() => route('R06', 'reviewLater')} />
        <Button x={199} y={308} w={171} kind="secondary" onGrey label="Ask a teammate" onTap={() => route('R06', 'askTeammate')} />
      </Box>
      <StatusBar />
      <PageHeader more="note" />
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}
