// S01 — Search. Results filter live while typing; clear (×); empty state.
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { HomeIndicator, Keyboard, PageHeader, StatusBar } from '../../components/chrome';
import { Icon, Rule, T, Tap } from '../../components/primitives';
import { Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';

const RECENT = [
  { label: 'Typo', key: 'typo' },
  { label: 'Order sheet', key: 'orderSheet' },
  { label: 'receipts', key: 'receipts' },
];
const INDEX = [
  { label: 'Expenses', meta: 'Receipts · Lunch $16 · Train $24', key: 'expenses', words: 'expenses lunch train total receipts dec 11 $16 $24 $40' },
  { label: 'Reading list', meta: 'Notebooks · Typo, Letter Fountain, Vox', key: 'italian', words: 'reading list typo typographic design letter fountain names classification vox notebooks' },
  { label: 'Order sheet', meta: 'Work notes · Envelopes, Tape, Labels', key: 'orderSheet', words: 'order sheet envelopes tape labels deliver friday work notes quantity' },
  { label: 'Risk notes', meta: 'Work notes · Rischi MP, Fornitori', key: 'risk', words: 'risk notes rischi shelf-life fornitori categorie suppliers' },
  { label: 'Return packages', meta: 'Personal · Checklist', key: 'today', words: 'return packages checklist today personal grocery' },
];

export default function Search() {
  const { route } = useNav();
  const [q, setQ] = useState('lunch');
  const [touched, setTouched] = useState(false);
  const term = q.trim().toLowerCase();
  const results = term ? INDEX.filter((n) => term.split(/\s+/).every((w) => n.words.includes(w) || n.label.toLowerCase().includes(w))) : [];
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Search" more="collection" />
      <div style={{ position: 'absolute', left: 20, top: 112, width: 350, height: 46, borderRadius: 23, background: '#fff', boxShadow: 'inset 0 0 0 2px var(--ink)' }}>
        <Icon name="search" x={15} y={11} size={22} />
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setTouched(true); }} aria-label="Search handwritten notes" placeholder="Search handwritten notes" spellCheck={false}
          onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) route('S01', results[0].key); }}
          style={{ position: 'absolute', left: 46, top: 0, width: 260, height: 46, border: 0, outline: 'none', background: 'transparent', fontFamily: 'inherit', fontWeight: 500, fontSize: 14, color: 'var(--ink)', caretColor: 'var(--ink)', padding: 0 }} />
        {q && (
          <Tap x={312} y={9} w={28} h={28} r={14} fx="scale" label="Clear" onTap={() => { setQ(''); setTouched(true); }} style={{ background: 'var(--surface-subtle)' }}>
            <Icon name="close" x={6} y={6} size={16} />
          </Tap>
        )}
      </div>
      <AnimatePresence mode="wait">
        {!touched || !term ? (
          <motion.div key="recent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <T x={20} y={182} s="B12" c="var(--ink-label)">RECENT</T>
            {RECENT.map((r, i) => (
              <Tap key={r.key} x={8} y={207 + i * 52} w={374} h={44} r={12} label={r.label} onTap={() => route('S01', r.key)}>
                <T x={12} y={10} s="B18" c="var(--ink-strong)">{r.label}</T>
              </Tap>
            ))}
            <Rule y={254} />
            <Rule y={306} />
          </motion.div>
        ) : results.length ? (
          <motion.div key={`r${results.length}${term}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <T x={20} y={182} s="B12" c="var(--ink-label)">{`${results.length} NOTE${results.length > 1 ? 'S' : ''}`}</T>
            {results.map((r, i) => (
              <div key={r.key}>
                <Tap x={8} y={207 + i * 64} w={374} h={58} r={12} label={r.label} onTap={() => route('S01', r.key)}>
                  <T x={12} y={8} s="B18" c="var(--ink-strong)">{r.label}</T>
                  <T x={12} y={34} s="M14" c="var(--ink-meta)">{r.meta}</T>
                </Tap>
                <Rule y={268 + i * 64} />
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <T x={20} y={200} w={350} s="K19" al="center" c="var(--ink-strong)">No notes match</T>
            <T x={20} y={232} w={350} s="M15" al="center" c="#393939">Try other words, a date or a category.</T>
          </motion.div>
        )}
      </AnimatePresence>
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}
