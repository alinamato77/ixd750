// C06 — Draft text preview (Reading list) · C06L — long draft, 3 words to check · C07 — Draft table preview (Order sheet)
import { AnimatePresence, motion } from 'framer-motion';
import { IMAGES } from '../../assets';
import { BottomNav, GlassBack, HomeIndicator, MoreButton, Portrait, StatusBar } from '../../components/chrome';
import { ReadingSheet, ScanHeader, UncertainMark } from '../../components/note';
import { Box, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';
import { LONG, MEANINGS, NOTE, WORDS } from '../../data/notes';

function Chrome({ from }) {
  const { route } = useNav();
  return (<><StatusBar /><Portrait /><GlassBack light onTap={() => route(from, 'back')} /><MoreButton ctx="note" light /><BottomNav /><HomeIndicator /></>);
}

export function DraftText() {
  const { route } = useNav();
  const { word } = useStore();
  const needs = word.status === 'needs';
  const words = WORDS(word.value);
  return (
    <Screen>
      <ScanHeader hash={IMAGES.italianVerbs} />
      <ReadingSheet label="Preview" title={NOTE.title} meta={'Dec 12   /   Notebooks   ·   Change layout'} action="Original" onAction={() => route('C06', 'original')} onExpand={false}>
        <AnimatePresence>{needs && <UncertainMark key="u" x={19} y={141} w={50} waveW={40} />}</AnimatePresence>
        {words.map((w, i) => (
          <div key={i}>
            <T x={24} y={144 + i * 51} s="B18" c="var(--ink-strong)">{w}</T>
            <T x={193} y={144 + i * 51} s="M18" c="var(--ink-strong)">{MEANINGS[i]}</T>
            <Box x={24} y={184 + i * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
        {needs && <T x={22} y={359} s="B14" c="var(--warning-count)">1 word to check</T>}
        {needs && <Tap x={16} y={138} w={350} h={40} r={8} fx="overlay" label={`${NOTE.flagged} — check word`} onTap={() => route('C06', 'checkWord')} />}
        {needs && <Tap x={16} y={352} w={140} h={32} r={8} fx="overlay" label="1 word to check" onTap={() => route('C06', 'checkWord')} />}
      </ReadingSheet>
      {needs
        ? <><Button x={20} y={686} w={171} kind="ai" label="Check 1 word" onTap={() => route('C06', 'checkWord')} />
            <Button x={199} y={686} w={171} label="Continue" onTap={() => route('C06', 'continue', { doc: 'reading' })} /></>
        : <Button x={20} y={686} w={350} label="Continue" onTap={() => route('C06', 'continue', { doc: 'reading' })} />}
      <Chrome from="C06" />
    </Screen>
  );
}

/** C06L — Dec 14 scan of the reading list: three uncertain words inside running lines. */
export function DraftLong() {
  const { route } = useNav();
  const { long } = useStore();
  const open = long.filter((v) => v === null).length;
  const first = long.findIndex((v) => v === null);
  const check = (i) => route('C06L', 'check', { index: i });
  return (
    <Screen>
      <ReadingSheet title={NOTE.title} meta={LONG.meta} top={47} height={797} action="Original" onAction={() => route('C06L', 'original')} onExpand={() => {}}>
        {LONG.lines.map((ln, li) => (
          <div key={li}>
            <div style={{ position: 'absolute', left: 24, top: 144 + li * 51, height: 26, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)' }}>
              {ln.map((seg, k) => {
                if (typeof seg === 'string') return <span key={k}>{seg}</span>;
                const fixed = long[seg];
                const f = LONG.flags[seg];
                return fixed
                  ? <motion.span key={k} initial={{ backgroundColor: 'rgba(165,208,90,0.5)' }} animate={{ backgroundColor: 'rgba(165,208,90,0)' }} transition={{ duration: 1.2 }} style={{ borderRadius: 6, padding: '0 2px' }}>{fixed}</motion.span>
                  : <span key={k} role="button" aria-label={`${f.read} — check word`} onClick={() => check(seg)}
                      style={{ background: '#fff5ae', borderRadius: 8, padding: '3px 4px', textDecoration: 'underline wavy #cf352a 1.5px', textUnderlineOffset: 5, cursor: 'pointer' }}>{f.read}</span>;
              })}
            </div>
            <Box x={24} y={184 + li * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
        {open > 0 && <Tap x={16} y={356} w={170} h={32} r={8} fx="overlay" label={`${open} words to check`} onTap={() => check(first)}><T x={6} y={7} s="B14" c="var(--warning-count)">{`${open} word${open > 1 ? 's' : ''} to check`}</T></Tap>}
      </ReadingSheet>
      {open > 0
        ? <><Button x={20} y={686} w={171} kind="ai" label={`Check ${open} word${open > 1 ? 's' : ''}`} onTap={() => check(first)} />
            <Button x={199} y={686} w={171} label="Continue" onTap={() => route('C06L', 'continue', { doc: 'reading' })} /></>
        : <Button x={20} y={686} w={350} label="Continue" onTap={() => route('C06L', 'continue', { doc: 'reading' })} />}
      <StatusBar /><Portrait /><GlassBack onTap={() => route('C06L', 'back')} /><MoreButton ctx="note" /><BottomNav /><HomeIndicator />
    </Screen>
  );
}

const ROWS = [['Envelopes', '12'], ['Tape', '7'], ['Labels', '30']];

export function DraftTable() {
  const { route } = useNav();
  const { quantity } = useStore();
  const needs = quantity.status === 'needs';
  return (
    <Screen>
      <ScanHeader hash={IMAGES.orderSheet} page={false} />
      <ReadingSheet label="Preview" title="Order sheet" meta={'Dec 11   /   Work notes   ·   Change layout'} onExpand={false}>
        <T x={24} y={140} s="M18" c="var(--ink-strong)">Deliver Friday</T>
        <T x={24} y={178} s="B12" c="var(--ink-label)">ITEM</T>
        <T x={341} y={178} s="B12" c="var(--ink-label)">QTY</T>
        <Box x={24} y={198} w={342} h={1} bg="#e3e3e3" />
        <AnimatePresence>{needs && <UncertainMark key="u" x={326} y={252} w={44} waveX={7} waveW={30} />}</AnimatePresence>
        {ROWS.map(([item, q], i) => (
          <div key={item}>
            <T x={24} y={210 + i * 48} s="B18" c="var(--ink-strong)">{item}</T>
            <T x={316} y={210 + i * 48} w={50} s="B18" al="right" c="var(--ink-strong)">{item === 'Tape' && !needs ? quantity.value : q}</T>
            <Box x={24} y={246 + i * 48} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
        {needs && <T x={22} y={356} s="B14" c="var(--warning-count)">1 quantity to check</T>}
        {needs && <Tap x={16} y={252} w={358} h={40} r={8} fx="overlay" label="Tape 7 — compare quantity" onTap={() => route('C07', 'compareQuantity')} />}
        {needs && <Tap x={16} y={349} w={160} h={32} r={8} fx="overlay" label="1 quantity to check" onTap={() => route('C07', 'compareQuantity')} />}
      </ReadingSheet>
      {needs
        ? <><Button x={20} y={686} w={171} kind="ai" label="Compare quantity" onTap={() => route('C07', 'compareQuantity')} />
            <Button x={199} y={686} w={171} label="Continue" onTap={() => route('C07', 'continue', { doc: 'order' })} /></>
        : <Button x={20} y={686} w={350} label="Continue" onTap={() => route('C07', 'continue', { doc: 'order' })} />}
      <Chrome from="C07" />
    </Screen>
  );
}
