// R08 — Check quantity (Order sheet). A disputed number stays excluded from confirmed totals.
import { motion } from 'framer-motion';
import { useState } from 'react';
import { IMAGES } from '../../assets';
import { BottomNav, HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Img, T, Tap } from '../../components/primitives';
import { Button, Screen, selectable } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const ROWS = [['Envelopes', '12'], ['Tape', null], ['Labels', '30']];

export default function CheckQuantity() {
  const { route } = useNav();
  const { quantity, resolveQuantity, keepQuantityUnresolved, toast, log } = useStore();
  const [choice, setChoice] = useState(quantity.status === 'resolved' ? quantity.value : null);
  const confirm = () => { resolveQuantity(choice); log(`Ivy confirmed ${choice}`); route('R08', 'confirm'); };
  const keep = () => { keepQuantityUnresolved(); route('R08', 'keepUnresolved'); toast('Kept unresolved · excluded from totals', { duration: 3000 }); };
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Review" pageTitle="Check quantity" subtitle="Order sheet  ·  Page 1" more="note" />
      <Box x={20} y={188} w={350} h={128}>
        <T x={0} y={4} s="B12" c="var(--ink-label)">ITEM</T>
        <T x={300} y={4} s="B12" c="var(--ink-label)">QTY</T>
        {ROWS.map(([item, qty], i) => (
          <div key={item}>
            <Box x={0} y={26 + i * 34} w={350} h={1} bg="var(--hairline)" />
            {qty === null && <Box x={284} y={30 + i * 34} w={66} h={28} r={8} bg="var(--warning-surface)" />}
            <T x={0} y={34 + i * 34} s="M15" c="var(--ink-strong)">{item}</T>
            <T x={284} y={34 + i * 34} w={50} s="B15" al="right" c={qty === null && !choice ? 'var(--warning-count)' : 'var(--ink-strong)'}>{qty ?? (choice || '7')}</T>
          </div>
        ))}
      </Box>
      <Box x={20} y={330} w={350} h={150} r={18} clip>
        <Img hash={IMAGES.orderSheet} x={0} y={0} w={350} h={150} crop={[0.522, 0.283, 0.275, 0.432]} />
        <Box x={230} y={22} w={80} h={106} r={12} style={{ border: '2px dashed var(--warning-wave)' }} />
      </Box>
      {['1', '7'].map((v, i) => (
        <Tap key={v} x={20 + i * 179} y={494} w={171} h={52} r={22} fx="none" label={`Quantity ${v}`} onTap={() => setChoice(v)} style={selectable(choice === v)}>
          <motion.p animate={{ scale: choice === v ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }} style={{ margin: 0, position: 'absolute', left: 0, top: 14, width: 171, textAlign: 'center', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)' }}>{v}</motion.p>
        </Tap>
      ))}
      <Button y={566} label={choice ? `Confirm ${choice}` : 'Confirm quantity'} disabled={!choice} onTap={confirm} />
      <Button y={627} kind="secondary" label="Keep unresolved" onTap={keep} />
      <Tap x={125} y={686} w={140} h={32} r={16} label="Ask a teammate" onTap={() => route('R08', 'askTeammate')}>
        <T x={0} y={6} w={140} s="B15" al="center" c="var(--ink-strong)" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Ask a teammate</T>
      </Tap>
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}
