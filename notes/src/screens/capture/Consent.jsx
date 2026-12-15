// C04a — Processing consent. AI reads the page only after the user chooses; "Save scan only" bypasses recognition.
import { useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Img, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const warm = 'radial-gradient(85% 67% at 100% 0%, #ffd3a7 0%, #fbe7cd 42%, #f2f2f2 100%)';

export default function Consent() {
  const { route } = useNav();
  const [sel, setSel] = useState('convert');
  const { photo, scanKind } = useStore();
  const look = (k) => ({ background: sel === k ? warm : '#fff', boxShadow: `inset 0 0 0 2px ${sel === k ? '#0a0a0a' : '#d6d6d6'}`, transition: 'box-shadow .15s, background .2s' });
  return (
    <Screen>
      <StatusBar />
      <PageHeader more="scan" title="Scan" pageTitle="Convert to text?" subtitle="You choose before AI reads this page." />
      <Img hash={scanKind === 'table' ? IMAGES.orderSheet : photo || IMAGES.italianVerbs} x={20} y={192} w={96} h={128} fit="cover" r={14} />
      <T x={132} y={214} s="B18" c="var(--ink-strong)">Page 1</T>
      <T x={132} y={244} s="M14" c="var(--ink-meta)">1 page  ·  cropped</T>
      <Tap x={20} y={344} w={350} h={112} r={22} label="Convert with AI" onTap={() => setSel('convert')} onDoubleTap={() => route('C04a', 'convert')} style={look('convert')}>
        <Img hash={IMAGES.askAIClay} x={18} y={18} w={40} h={40} />
        <T x={70} y={22} s="K19" c="var(--ink-strong)">Convert with AI</T>
        <T x={70} y={54} s="M15" c="#393939">Editable text, flags words to check.</T>
        <T x={70} y={78} s="M14" c="var(--ink-meta)">You review before saving.</T>
      </Tap>
      <Tap x={20} y={472} w={350} h={96} r={22} label="Save scan only" onTap={() => setSel('scan')} onDoubleTap={() => route('C04a', 'saveScanOnly')} style={look('scan')}>
        <Img hash={IMAGES.scanClay} x={18} y={18} w={40} h={40} />
        <T x={70} y={22} s="K19" c="var(--ink-strong)">Save scan only</T>
        <T x={70} y={54} s="M15" c="#393939">Keeps the image. No AI.</T>
      </Tap>
      <Button y={747} label={sel === 'convert' ? 'Continue' : 'Save scan'} onTap={() => route('C04a', sel === 'convert' ? 'convert' : 'saveScanOnly')} />
      <HomeIndicator />
    </Screen>
  );
}
