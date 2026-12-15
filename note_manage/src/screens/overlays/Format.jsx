// Format · Text style and Format · Color — 300 px panels that replace the keyboard (Apple Notes "Aa" panel, trimmed).
import { motion } from 'framer-motion';
import { SWATCHES } from '../../assets';
import { Box, Icon, T, Tap } from '../../components/primitives';
import { selectable, Sheet } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const STYLES = [['Title', 'B18', 20, 80], ['Heading', 'B16', 108, 84], ['Subheading', 'B14', 200, 96], ['Body', 'M14', 304, 62]];
const MARKS = [['b', 'B', { fontWeight: 700 }], ['i', 'I', { fontStyle: 'italic' }], ['u', 'U', { textDecoration: 'underline' }], ['s', 'S', { textDecoration: 'line-through' }]];
export const TEXT_COLORS = ['#0a0a0a', '#c2541f', '#d93333', '#338c59', '#3373cc', '#8059bf'];

function Head({ title }) {
  const { back } = useNav();
  return (
    <>
      <T x={20} y={24} s="B17" c="var(--ink-strong)">{title}</T>
      <Tap x={340} y={16} w={36} h={36} r={18} fx="scale" label="Close" onTap={back}>
        <Icon name="close" x={6} y={6} size={24} color="var(--ink-strong)" />
      </Tap>
    </>
  );
}

export function FormatText() {
  const { format, setFormat } = useStore();
  return (
    <Sheet top={544} height={300} scrim={0} label="Format">
      <Head title="Format" />
      {STYLES.map(([k, s, x, w]) => (
        <Tap key={k} x={x} y={72} w={w} h={44} r={12} fx="none" label={k} onTap={() => setFormat({ style: k })} style={selectable(format.style === k)}>
          <T x={0} y={s === 'B18' ? 10 : 12} w={w} s={s} al="center" c="var(--ink-strong)">{k}</T>
        </Tap>
      ))}
      {MARKS.map(([k, ch, st], i) => (
        <Tap key={k} x={20 + i * 89} y={132} w={80} h={44} r={12} fx="none" label={ch} onTap={() => setFormat({ [k]: !format[k] })} style={selectable(format[k])}>
          <T x={0} y={11} w={80} s="M17" al="center" c="var(--ink-strong)" style={st}>{ch}</T>
        </Tap>
      ))}
      {[['bullet', 'Bullet list', 'bullet-list', 20], ['check', 'Checklist', 'checklist', 200]].map(([k, label, icon, x]) => (
        <Tap key={k} x={x} y={192} w={170} h={44} r={12} fx="none" label={label} onTap={() => setFormat({ list: format.list === k ? null : k })} style={selectable(format.list === k)}>
          <Icon name={icon} x={16} y={10} size={24} color="var(--ink-strong)" />
          <T x={50} y={12} s="M15" c="var(--ink-strong)">{label}</T>
        </Tap>
      ))}
    </Sheet>
  );
}

export function FormatColor() {
  const { format, setFormat } = useStore();
  const ti = TEXT_COLORS.indexOf(format.color);
  return (
    <Sheet top={544} height={300} scrim={0} label="Color">
      <Head title="Color" />
      <T x={20} y={70} s="B12" c="var(--ink-strong)">TEXT</T>
      <motion.div animate={{ left: 16 + ti * 56 }} transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        style={{ position: 'absolute', top: 88, width: 44, height: 44, borderRadius: 22, boxShadow: 'inset 0 0 0 2px #191919' }} />
      {TEXT_COLORS.map((c, i) => (
        <Tap key={c} x={20 + i * 56} y={92} w={36} h={36} r={18} fx="scale" label={`Text colour ${i + 1}`} onTap={() => setFormat({ color: c })} style={{ background: c }} />
      ))}
      <T x={20} y={150} s="B12" c="var(--ink-strong)">PAPER</T>
      {SWATCHES.map((c, i) => (
        <Tap key={c} x={20 + i * 52} y={172} w={40} h={40} r={20} fx="scale" label={`Paper colour ${i + 1}`} onTap={() => setFormat({ paper: i })}>
          <Box x={format.paper === i ? 4 : 0} y={format.paper === i ? 4 : 0} w={format.paper === i ? 32 : 40} h={format.paper === i ? 32 : 40} r={20} bg={c} style={{ boxShadow: 'inset 0 0 0 1px rgba(10,10,10,0.12)', transition: 'all .15s' }} />
          {format.paper === i && <Box x={0} y={0} w={40} h={40} r={20} style={{ boxShadow: 'inset 0 0 0 2px #191919' }} />}
        </Tap>
      ))}
    </Sheet>
  );
}
