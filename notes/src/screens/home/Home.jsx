// H01 — Home
import { AnimatePresence, motion } from 'framer-motion';
import { CATEGORY_SPRITE, IMAGES } from '../../assets';
import { BottomNav, HomeHeader, HomeIndicator, StatusBar } from '../../components/chrome';
import { Box, Icon, Img, Sprite, T, Tap } from '../../components/primitives';
import { Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const Dots = ({ x = 140, y = 19 }) => [0, 6, 12].map((d) => <Box key={d} x={x + d} y={y} w={3} h={3} r={2} bg="var(--ink)" />);

/** Remember where a card sits so the note can grow out of it (card → note). */
const originOf = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  const phone = e.currentTarget.closest('[data-phone]').getBoundingClientRect();
  const s = phone.width / 390;
  return { x: (r.left + r.width / 2 - phone.left) / s, y: (r.top + r.height / 2 - phone.top) / s };
};

const CATEGORIES = [
  { key: 'workspace', label: 'Workspace', x: 4, lx: 13, clay: IMAGES.clayWorkspace },
  { key: 'notebooks', label: 'Notebooks', x: 90, lx: 14, clay: IMAGES.clayNotebook },
  { key: 'workNotes', label: 'Work notes', x: 176, lx: 12 },
  { key: 'contracts', label: 'Contracts', x: 262, lx: 16 },
  { key: 'reminders', label: 'Reminders', x: 348, lx: 15 },
  { key: 'calendars', label: 'Calendars', x: 434, lx: 16 },
  { key: 'shopping', label: 'Shopping lists', x: 520, lx: 4 },
  { key: 'receipts', label: 'Receipts', x: 606, lx: 20 },
];

export function HomeContent() {
  const { route } = useNav();
  const { word, quickNotes, checklist } = useStore();
  const latest = quickNotes.find((n) => n.kind !== 'checklist');
  const QUICK = { text: 'Q02T', handwriting: 'Q02H', canvas: 'Q02C', memo: 'Q05M', notebook: 'Q05N' };
  const go = (key) => (e) => route('H01', key, { origin: originOf(e) });
  const { go: goTo } = useNav();
  const go2 = (id, n) => goTo(id, 'card', { key: n.key });
  const rows = [[word.value, 'Design'], ['Letter', 'Fountain'], ['Names &', 'Classif.'], ['Vox', 'Classif.']];
  return (
    <>
      <StatusBar />
      <HomeHeader />

      {/* Notebook mascot hero */}
      <Tap x={16} y={101} w={166} h={166} fx="scale" label="Notebooks" onTap={go('notebookHero')}>
        <Img hash={IMAGES.mascot} x={0} y={0} w={166} h={166} fit="cover" blend="multiply" />
      </Tap>

      {/* Ask AI · conversation preview */}
      <Tap x={191} y={102} w={179} h={155} r={22} label="Ask AI" onTap={go('askAI')}
        style={{ background: 'linear-gradient(46.26deg, #f3f3f3 45.83%, #fdf9c8 104.71%)', overflow: 'hidden' }}>
        <T x={14} y={12} s="B11" c="#5c5c5c">ASK AI</T>
        <T x={14} y={34} s="B13" c="#0d0d0d">How much was lunch?</T>
        <T x={14} y={54} s="B24" c="#0d0d0d">$16</T>
        <T x={14} y={86} s="M12" c="#525252">Expenses · Dec 11</T>
        <Box x={12} y={111} w={155} h={33} r={16} bg="var(--ink)">
          <T x={23} y={8} s="B12" c="#fff" style={{ whiteSpace: 'pre' }}>{'Ask a follow-up  →'}</T>
        </Box>
      </Tap>

      {/* Search */}
      <Tap x={20} y={281} w={350} h={46} r={23} label="Search handwritten notes" onTap={go('search')} style={{ background: 'var(--surface-subtle)' }}>
        <Icon name="search" x={15} y={11} size={22} />
        <T x={46} y={13} w={250} s="M14" lh={20} c="var(--ink-placeholder)">Search handwritten notes</T>
      </Tap>

      {/* Categories — horizontal scroll */}
      <div className="no-scrollbar" style={{ position: 'absolute', left: 0, top: 340, width: 390, height: 72, overflowX: 'auto', overflowY: 'hidden' }}>
        <div style={{ position: 'relative', width: 702, height: 72 }}>
          {CATEGORIES.map((c) => (
            <Tap key={c.key} x={c.x} y={0} w={92} h={72} fx="scale" label={c.label} onTap={go(c.key)}>
              {c.clay
                ? <Img hash={c.clay} x={22} y={0} w={48} h={48} />
                : <Sprite hash={IMAGES.categorySprite} x={22} y={0} sx={CATEGORY_SPRITE[c.label][0]} sy={CATEGORY_SPRITE[c.label][1]} />}
              <T x={c.lx} y={49} s="B12" c="#0f0f0f">{c.label}</T>
            </Tap>
          ))}
        </div>
      </div>

      {/* Reading list — cream grid paper */}
      <Tap x={20} y={424} w={169} h={224} r={22} label="Reading list" onTap={go('italianVerbs')} style={{ background: '#fffce9', overflow: 'hidden' }}>
        <div aria-hidden style={{ position: 'absolute', left: 0, top: 54, width: 169, height: 160, backgroundImage: 'linear-gradient(rgba(10,10,10,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(10,10,10,0.08) 1px, transparent 1px)', backgroundSize: '20px 20px', backgroundPosition: '16px 0' }} />
        <T x={14} y={12} s="M12">Dec 12</T>
        <Dots />
        <T x={14} y={33} s="B18">Reading list</T>
        {rows.map(([it, en], i) => (
          <div key={i}>
            <T x={14} y={70 + i * 33} s="B12" c="var(--ink-strong)">{it}</T>
            <T x={103} y={70 + i * 33} s="B12" c="var(--ink-strong)">{en}</T>
            <Box x={14} y={96 + i * 33} w={141} h={1} bg="var(--ink)" />
          </div>
        ))}
      </Tap>

      {/* Today checklist — or the newest quick note, refreshed after a save */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={latest ? latest.id : 'today'} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          style={{ position: 'absolute', left: 201, top: 427, width: 169, height: 113 }}>
          {latest ? (
            <Tap x={0} y={0} w={169} h={113} r={22} label={latest.title} onTap={() => go2(QUICK[latest.kind], latest)} style={{ background: '#fff', border: '3px dashed #000', boxSizing: 'border-box', overflow: 'hidden' }}>
              <T x={14} y={13} s="B12">Dec 13 · Personal</T>
              <Dots y={20} />
              <T x={14} y={40} w={140} s="B13" lh={18} style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{latest.title}</T>
            </Tap>
          ) : (
            <Tap x={0} y={0} w={169} h={113} r={22} label="Today" onTap={go('today')} style={{ background: '#fff', border: '3px dashed #000', boxSizing: 'border-box', overflow: 'hidden' }}>
              <T x={14} y={13} s="B12">Today</T>
              <Dots y={20} />
              {checklist.slice(0, 2).map((it, i) => (
                <div key={i}>
                  <Box x={20} y={46 + i * 24} w={14} h={14} bg={it.done ? '#000' : '#fff'} style={{ border: '1px solid #000' }} />
                  <T x={40} y={46 + i * 24 - 1} w={120} s="M13" style={{ overflow: 'hidden', textOverflow: 'ellipsis', textDecoration: it.done ? 'line-through' : undefined }}>{it.text || ' '}</T>
                </div>
              ))}
              {checklist.length < 2 && <><Box x={20} y={70} w={14} h={14} bg="#fff" style={{ border: '1px solid #000' }} /><T x={38} y={68} s="M13">Grocery</T></>}
            </Tap>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Expenses */}
      <Tap x={201} y={552} w={169} h={177} r={22} label="Expenses" onTap={go('expenses')} style={{ background: '#c7e777', overflow: 'hidden' }}>
        <T x={14} y={12} s="M12">Dec 11</T>
        <Dots />
        <T x={14} y={33} s="B18">Expenses</T>
        <T x={14} y={63} s="M13">Train</T><T x={122} y={63} s="B13">$24</T>
        <T x={14} y={86} s="M13">Lunch</T><T x={122} y={86} s="B13">$16</T>
        <Box x={14} y={144} w={140} h={1} bg="var(--card-lime-dark)" />
        <T x={14} y={148} s="B13">Total</T><T x={122} y={148} s="B13">$40</T>
      </Tap>

      {/* Canvas */}
      <Tap x={22} y={665} w={169} h={89} r={22} label="Canvas" onTap={go('canvas')} style={{ background: '#75c0e0', overflow: 'hidden' }}>
        <T x={14} y={12} s="M12">Dec 13</T>
        <T x={77} y={6} s="B18">Canvas</T>
        <Img hash={IMAGES.doodle} x={18} y={28} w={132} h={58} crop={[1, 0, 0.46, 0.25]} />
      </Tap>

      <BottomNav active="home" safe />
      <HomeIndicator />
    </>
  );
}

export default function Home() {
  return <Screen><HomeContent /></Screen>;
}
