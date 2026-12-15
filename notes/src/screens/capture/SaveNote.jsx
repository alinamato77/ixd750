// C08 — Save note. Title is editable (AI suggestion marked); category is the user's choice.
import { useState } from 'react';
import { CATEGORY_SPRITE, IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Img, Sprite, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';

const CATS = ['Notebooks', 'Work notes', 'Contracts', 'Reminders', 'Calendars', 'Shopping lists', 'Receipts'];
const warm = 'radial-gradient(85% 67% at 100% 0%, #ffd3a7 0%, #fbe7cd 42%, #f2f2f2 100%)';

export default function SaveNote({ params = {} }) {
  const { route } = useNav();
  const order = params.doc === 'order';
  const [title, setTitle] = useState(order ? 'Order sheet' : 'Reading list');
  const [cat, setCat] = useState(order ? 'Work notes' : 'Notebooks');
  const suggested = title === (order ? 'Order sheet' : 'Reading list');
  return (
    <Screen>
      <StatusBar />
      <PageHeader more="scan" title="Scan" pageTitle="Save note" subtitle="Change anything before saving." />
      <T x={20} y={196} s="B12" c="var(--ink-label)">TITLE</T>
      <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Title" spellCheck={false}
        style={{ position: 'absolute', left: 20, top: 216, width: 350, height: 56, borderRadius: 16, border: '2px solid var(--ink-strong)', padding: '0 110px 0 16px', fontFamily: 'inherit', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)', outline: 'none', background: '#fff' }} />
      {suggested && <Box x={266} y={230} w={90} h={28} r={14} style={{ background: warm, pointerEvents: 'none' }}><T x={0} y={6} w={90} s="B12" al="center" c="var(--ink-strong)">Suggested</T></Box>}
      <T x={20} y={300} s="B12" c="var(--ink-label)">CATEGORY</T>
      {CATS.map((c, i) => {
        const x = 20 + (i % 4) * 88, y = 322 + Math.floor(i / 4) * 100;
        const sel = cat === c;
        return (
          <Tap key={c} x={x} y={y} w={86} h={92} r={18} fx={sel ? 'none' : 'overlay'} label={c} onTap={() => setCat(c)}
            style={{ background: sel ? 'var(--surface-subtle)' : 'transparent', boxShadow: sel ? 'inset 0 0 0 2px var(--action-primary)' : 'none', transition: 'background .15s, box-shadow .15s' }}>
            {c === 'Notebooks' ? <Img hash={IMAGES.clayNotebook} x={19} y={10} w={48} h={48} /> : <Sprite hash={IMAGES.categorySprite} x={19} y={10} sx={CATEGORY_SPRITE[c][0]} sy={CATEGORY_SPRITE[c][1]} />}
            <T x={0} y={66} w={86} s="B12" al="center" c="var(--ink-strong)">{c}</T>
          </Tap>
        );
      })}
      <Button y={747} label="Save" disabled={!title.trim()} onTap={() => route('C08', 'save', { title: title.trim(), category: cat, doc: params.doc })} />
      <HomeIndicator />
    </Screen>
  );
}
