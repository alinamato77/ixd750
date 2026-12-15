// O01 Mode · O02 Language · O03 AI consent — first run, before Home.
import { motion } from 'framer-motion';
import { useState } from 'react';
import { GlassBack, HomeIndicator, StatusBar } from '../../components/chrome';
import { Box, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';
import { P03Body } from './Profile';

const Head = ({ title, back = true }) => (
  <>
    <StatusBar />
    {back && <GlassBack />}
    <T x={110} y={60} w={170} s="K17" al="center" c="var(--ink-strong)">{title}</T>
  </>
);

export function O01() {
  const { route } = useNav();
  const [mode, setMode] = useState('daily');
  const opts = [['daily', 'Daily notes', 'Lists, study notes and ideas', 200], ['work', 'Work tables & forms', 'Order sheets, receipts and forms', 312]];
  return (
    <Screen>
      <Head title="Welcome" back={false} />
      <T x={20} y={112} s="K22" c="var(--ink-strong)">How do you use paper?</T>
      <T x={21} y={155} s="M14" c="var(--ink-secondary)">We’ll set up your first notebook.</T>
      {opts.map(([k, title, sub, y], i) => (
        <motion.div key={k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08 } }} style={{ position: 'absolute', left: 20, top: y, width: 350, height: 96 }}>
          <Tap x={0} y={0} w={350} h={96} r={20} fx="none" label={title} onTap={() => setMode(k)} style={{ background: '#fff', boxShadow: `inset 0 0 0 2px ${mode === k ? '#0a0a0a' : '#d6d6d6'}`, transition: 'box-shadow .15s' }}>
            <T x={20} y={24} s="B18" c="var(--ink-strong)">{title}</T>
            <T x={20} y={52} s="M14" c="var(--ink-meta)">{sub}</T>
            <Box x={306} y={36} w={24} h={24} r={12} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }}>
              {mode === k && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ position: 'absolute', left: 6, top: 6, width: 12, height: 12, borderRadius: 6, background: '#191919' }} />}
            </Box>
          </Tap>
        </motion.div>
      ))}
      <Button y={747} label="Continue" onTap={() => route('O01', 'continue')} />
      <HomeIndicator />
    </Screen>
  );
}

const LANGS = ['Italian', 'English', 'Chinese (Simplified)', 'French', 'Spanish'];

export function O02() {
  const { route } = useNav();
  const { language, setLanguage } = useStore();
  return (
    <Screen>
      <Head title="Set up" />
      <T x={20} y={112} s="K22" c="var(--ink-strong)">Recognition language</T>
      <T x={21} y={155} s="M14" c="var(--ink-secondary)">Used for future scans.</T>
      {LANGS.map((l, i) => (
        <div key={l}>
          <Tap x={8} y={196 + i * 56} w={374} h={48} r={12} label={l} onTap={() => setLanguage(l)}>
            <T x={12} y={12} s="B18" c="var(--ink-strong)">{l}</T>
            <Box x={338} y={12} w={24} h={24} r={12} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }}>
              {language === l && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ position: 'absolute', left: 6, top: 6, width: 12, height: 12, borderRadius: 6, background: '#191919' }} />}
            </Box>
          </Tap>
          <Box x={20} y={248 + i * 56} w={350} h={1} bg="rgba(10,10,10,0.08)" />
        </div>
      ))}
      <Button y={747} label="Continue" onTap={() => route('O02', 'continue')} />
      <HomeIndicator />
    </Screen>
  );
}

export function O03() {
  const { route } = useNav();
  return (
    <Screen>
      <Head title="Set up" />
      <P03Body />
      <Button y={747} label="Start" onTap={() => route('O03', 'start')} />
      <HomeIndicator />
    </Screen>
  );
}
