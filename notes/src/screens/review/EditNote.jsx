// R04 — Edit note (full screen, every editing function). Collapse / Done → R02 (the corrected preview).
import { IMAGES } from '../../assets';
import { HomeIndicator, Keyboard, StatusBar } from '../../components/chrome';
import { EditorHeader, FormatToolbar } from '../../components/editor';
import { GridPaper } from '../../components/note';
import { Box, Img, T, Tap } from '../../components/primitives';
import { Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';
import { TEXT_COLORS } from '../overlays/Format';
import { MEANINGS, NOTE, WORDS } from '../../data/notes';

const TOOLS = [['askAI', 'Ask AI', IMAGES.askAIClay], ['scan', 'Scan', IMAGES.scanClay], ['image', 'Image', IMAGES.imageClay], ['draw', 'Draw', IMAGES.drawClay]];
const PAPER = ['var(--surface-grid)', '#fde2d3', '#ddf3e4', '#dcebfa', '#ede3fa', '#f2f2f2'];
const SIZE = { Title: 24, Heading: 21, Subheading: 19, Body: 18 };

export default function EditNote() {
  const { route } = useNav();
  const { word, format, resolveWord } = useStore();
  const value = word.status === 'needs' ? NOTE.suggestion : word.value;
  if (word.status === 'needs') setTimeout(() => resolveWord(NOTE.suggestion), 0); // R04 always holds the corrected note
  const words = WORDS(value);
  const st = { fontSize: SIZE[format.style], fontStyle: format.i ? 'italic' : undefined, ...(format.b ? { fontWeight: 900 } : {}), textDecoration: [format.u && 'underline', format.s && 'line-through'].filter(Boolean).join(' ') || undefined, color: TEXT_COLORS.includes(format.color) && format.color !== '#0a0a0a' ? format.color : 'var(--ink-strong)', outline: 'none', minWidth: 20 };
  const indent = format.list ? 24 : 0;
  return (
    <Screen>
      <Box x={0} y={52} w={390} h={792} r={32} bg={PAPER[format.paper]} clip style={{ transition: 'background .25s' }}>
        <GridPaper />
        <T x={22} y={58} s="K30" c="var(--ink-strong)">{NOTE.title}</T>
        <T x={22} y={102} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{NOTE.meta}</T>
        {words.map((w, i) => (
          <div key={i}>
            {format.list === 'bullet' && <Box x={24} y={154 + i * 51} w={6} h={6} r={3} bg="var(--ink-strong)" />}
            {format.list === 'check' && <Box x={22} y={146 + i * 51} w={18} h={18} r={5} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }} />}
            <T x={24 + indent} y={144 + i * 51} s="B18" contentEditable suppressContentEditableWarning spellCheck={false} style={st}>{w}</T>
            <T x={193} y={144 + i * 51} s="M18" contentEditable suppressContentEditableWarning spellCheck={false} style={{ ...st, fontWeight: format.b ? 700 : 500 }}>{MEANINGS[i]}</T>
            <Box x={24} y={184 + i * 51} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
      </Box>
      <StatusBar />
      <EditorHeader label="Notebook" collapse onBack={() => route('R04', 'collapse')} onDone={() => route('R04', 'done')} />
      <FormatToolbar y={436} from="R04" />
      <Box x={20} y={480} w={350} h={56} style={{ zIndex: 24 }}>
        {TOOLS.map(([k, label, clay], i) => (
          <Tap key={k} x={i * 98} y={0} w={56} h={56} r={16} fx="scale" label={label} onTap={() => route('R04', k)}>
            <Img hash={clay} x={6} y={6} w={44} h={44} />
          </Tap>
        ))}
      </Box>
      <Keyboard />
      <HomeIndicator />
    </Screen>
  );
}
