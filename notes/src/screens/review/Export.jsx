// R10 — Export (Order sheet). Unresolved fields are listed and exported as "not confirmed".
// After Export, the big-win celebration plays once, then Back to Home.
import { useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Celebration } from '../../components/Celebration';
import { Box, Img, Rule, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const FORMATS = ['Plain text', 'CSV table', 'PDF'];

export default function Export() {
  const { route, stack } = useNav();
  const { quantity } = useStore();
  const prev = [...stack].reverse().find((e) => e.id !== 'R10' && e.id !== 'More')?.id || '';
  const isOrder = /^(R08|W|C07)/.test(prev);
  const noteTitle = isOrder ? 'Order sheet' : 'Reading list';
  const [format, setFormat] = useState('Plain text');
  const [withScan, setWithScan] = useState(false);
  const [done, setDone] = useState(false);
  const unresolved = quantity.status === 'needs';

  if (done) {
    return (
      <Screen>
        <StatusBar />
        <Celebration lines={[
          { y: 430, node: <T w={390} s="K22" al="center" c="var(--ink-strong)">Exported</T> },
          { y: 468, node: <T w={390} s="M15" al="center" c="#393939">{`${noteTitle}  ·  ${format}`}</T> },
          { y: 494, node: <T w={390} s="M14" al="center" c="var(--ink-meta)">{isOrder && unresolved ? '1 field marked “not confirmed”' : 'All fields confirmed'}</T> },
          { y: 747, node: <Button x={20} y={0} label="Done" onTap={() => route('R10', 'export')} /> },
        ]} />
        <HomeIndicator />
      </Screen>
    );
  }

  return (
    <Screen>
      <StatusBar />
      <PageHeader title={noteTitle} pageTitle="Export" subtitle={isOrder ? (unresolved ? '1 field is still unresolved.' : 'All fields are confirmed.') : 'All words are checked.'} />
      <T x={20} y={196} s="B12" c="var(--ink-label)">FORMAT</T>
      {FORMATS.map((f, i) => (
        <div key={f}>
          <Tap x={8} y={218 + i * 52} w={374} h={48} r={12} label={f} onTap={() => setFormat(f)}>
            <T x={12} y={13} s="B18" c="var(--ink-strong)">{f}</T>
            <Box x={338} y={12} w={24} h={24} r={12} bg="#fff" style={{ border: '2px solid var(--ink-strong)' }}>
              {format === f && <Box x={4} y={4} w={12} h={12} r={6} bg="var(--ink-strong)" />}
            </Box>
          </Tap>
          {i < 2 && <Rule y={268 + i * 52} />}
        </div>
      ))}
      <T x={20} y={388} s="B12" c="var(--ink-label)">INCLUDE</T>
      <Img hash={IMAGES.imageClay} x={20} y={420} w={32} h={32} />
      <T x={60} y={427} s="M15">Include original scan</T>
      <Box x={60} y={451} w={310} h={1} bg="#e3e3e3" />
      <Tap x={326} y={421} w={44} h={26} r={13} fx="none" label="Include original scan" onTap={() => setWithScan((v) => !v)}
        style={{ background: withScan ? 'var(--ink-strong)' : '#e3e3e3', transition: 'background .2s' }}>
        <Box x={withScan ? 21 : 3} y={3} w={20} h={20} r={10} bg="#fff" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'left .2s cubic-bezier(.2,.8,.2,1)' }} />
      </Tap>
      <T x={58} y={458} s="M14" c="var(--ink-meta)">{withScan ? 'On: text and the original scan.' : 'Off: only text is exported.'}</T>
      {isOrder && unresolved && (
        <>
          <T x={20} y={508} s="B12" c="var(--ink-label)">UNRESOLVED</T>
          <Img hash={IMAGES.signWarning} x={20} y={530} w={28} h={28} />
          <T x={58} y={534} s="B15" c="var(--ink-strong)" style={{ whiteSpace: 'pre' }}>{'Row 2  ·  Qty  ·  7'}</T>
          <T x={274} y={535} w={96} s="M14" al="right" c="var(--warning-count)">Not confirmed</T>
          <Rule y={572} />
        </>
      )}
      <Button y={747} label="Export" onTap={() => setDone(true)} />
      <HomeIndicator />
    </Screen>
  );
}
