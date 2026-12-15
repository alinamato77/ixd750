// H01 · Drawer — slides in from the left with a 30 % scrim. Swipe left or tap outside to close.
import { IMAGES } from '../../assets';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { DrawerPanel } from '../../components/ui';
import { Avatar } from '../../components/chrome';
import { useNav } from '../../lib/nav';

const LIBRARY = [
  { label: 'All notes', icon: 'pages', count: 12, key: 'allNotes', current: true },
  { label: 'Favorites', icon: 'star', count: 3 },
  { label: 'Recently viewed', icon: 'clock' },
  { label: 'Archived', icon: 'archive', count: 4 },
];
const COLLECTIONS = [
  { label: 'Notebooks', clay: '96288f4c', count: 3, key: 'notebooks' },
  { label: 'Work notes', clay: '60979a60', count: 2, key: 'workNotes' },
  { label: 'Contracts', clay: '24205954', count: 1, key: 'contracts' },
  { label: 'Reminders', clay: '52071c8e', count: 2, key: 'reminders' },
  { label: 'Calendars', clay: '9c270d9b', count: 1, key: 'calendars' },
  { label: 'Shopping lists', clay: 'ecebdfa1', count: 1, key: 'shopping' },
  { label: 'Receipts', clay: '7f05c562', count: 2, key: 'receipts' },
  { label: 'Add collection', icon: 'plus' },
];
const PREFERENCES = [
  { label: 'Recognition language', icon: 'globe', key: 'recognitionLanguage' },
  { label: 'AI preferences', icon: 'ai', key: 'aiPreferences' },
  { label: 'Privacy', icon: 'shield', key: 'privacy' },
  { label: 'Settings', icon: 'sliders' },
  { label: 'Trash', icon: 'trash' },
];

function Item({ y, item }) {
  const { route } = useNav();
  return (
    <Tap x={16} y={y} w={284} h={48} r={12} fx={item.current ? 'none' : 'overlay'} label={item.label}
      onTap={item.key ? () => route('Drawer', item.key) : undefined}
      style={{ background: item.current ? 'var(--surface-subtle)' : undefined }}>
      {item.clay ? <Img hash={item.clay} x={14} y={10} w={28} h={28} /> : <Icon name={item.icon} x={16} y={12} size={32} />}
      <T x={56} y={13} s="M16" lh={24}>{item.label}</T>
      {item.count !== undefined && <T x={240} y={15} w={28} s="B13" lh={17} c="var(--ink-secondary)" al="right">{item.count}</T>}
    </Tap>
  );
}

const Heading = ({ y, children }) => <T x={30} y={y} s="B11" lh={14} ls="0.44px" c="var(--ink-secondary)">{children}</T>;

export default function Drawer() {
  const { route } = useNav();
  return (
    <DrawerPanel>
      <Tap x={20} y={64} w={56} h={56} r={28} fx="scale" label="Profile" onTap={() => route('Drawer', 'profile')}>
        <Avatar size={56} />
      </Tap>
      <Tap x={88} y={66} w={100} h={31} fx="none" onTap={() => route('Drawer', 'profile')}><T x={0} y={0} s="B24" lh={31}>Ivy</T></Tap>
      <T x={88} y={98} s="M12" lh={16} c="var(--ink-secondary)">Personal account</T>
      <Tap x={252} y={70} w={44} h={44} r={22} fx="darken" label="Close menu" onTap={() => route('Drawer', 'close')} style={{ background: 'var(--surface-subtle)' }}>
        <Icon name="back" x={6} y={6} size={32} />
      </Tap>

      <Heading y={142}>LIBRARY</Heading>
      {LIBRARY.map((it, i) => <Item key={it.label} y={166 + i * 48} item={it} />)}
      <Heading y={370}>COLLECTIONS</Heading>
      {COLLECTIONS.map((it, i) => <Item key={it.label} y={394 + i * 48} item={it} />)}
      <Heading y={790}>PREFERENCES</Heading>
      {PREFERENCES.map((it, i) => <Item key={it.label} y={814 + i * 48} item={it} />)}
      <Box x={0} y={1062} w={1} h={16} />
    </DrawerPanel>
  );
}
