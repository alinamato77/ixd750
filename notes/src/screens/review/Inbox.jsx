// R01 — Inbox. Owner count = distinct unresolved notes.
import { AnimatePresence, motion } from 'framer-motion';
import { IMAGES } from '../../assets';
import { BottomNav, HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Img, T, Tap } from '../../components/primitives';
import { AI_OUTLINE, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

function ReviewCard({ y, title, body, collection, cta, bg, icon, onTap }) {
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }} style={{ position: 'absolute', left: 20, top: y, width: 350, height: 192 }}>
      <Tap x={0} y={0} w={350} h={192} r={22} label={title} onTap={onTap} style={{ background: bg, overflow: 'hidden' }}>
        <T x={18} y={17} s="K19" c="var(--ink-strong)">{title}</T>
        <T x={18} y={51} s="M15" c="#393939">{body}</T>
        <T x={18} y={80} s="M14" c="#535353">{collection}</T>
        <Box x={16} y={119} w={318} h={48} r={24} style={{ background: AI_OUTLINE, border: '2px solid transparent', boxSizing: 'border-box' }}>
          <T x={0} y={12} w={314} s="B15" al="center" c="#060606">{cta}</T>
        </Box>
        {icon}
      </Tap>
    </motion.div>
  );
}

export default function Inbox() {
  const { route } = useNav();
  const { word, quantity, unresolved } = useStore();
  const cards = [];
  if (word.status === 'needs') cards.push({ k: 'w', title: 'Reading list', body: 'Check one handwritten word.', collection: 'Notebooks', cta: 'Review word', bg: 'linear-gradient(233deg, #75c0e0 -12%, #f2f2f2 62%)', icon: <Img hash={IMAGES.clayNotebook} x={272} y={13} w={61} h={61} blend="multiply" />, onTap: () => route('R01', 'reviewWord') });
  if (quantity.status === 'needs') cards.push({ k: 'q', title: 'Order sheet', body: 'Confirm a handwritten quantity.', collection: 'Work notes', cta: 'Review quantity', bg: 'linear-gradient(235deg, rgba(255,188,153,0.18) -12%, #f2f2f2 62%)', icon: <Box x={272} y={13} w={61} h={61} clip><Img hash={IMAGES.categorySpriteColour} x={-2.2} y={-3.2} w={183} h={122} fit="cover" /></Box>, onTap: () => route('R01', 'reviewQuantity') });
  return (
    <Screen>
      <StatusBar />
      <PageHeader bell title="Inbox" pageTitle="Notifications" subtitle={unresolved ? `${unresolved} note${unresolved > 1 ? 's' : ''} need${unresolved > 1 ? '' : 's'} review` : 'Nothing to review'} />
      <AnimatePresence>
        {cards.map((c, i) => <ReviewCard key={c.k} y={202 + i * 210} {...c} />)}
      </AnimatePresence>
      {unresolved === 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ position: 'absolute', left: 0, top: 260, width: 390 }}>
          <Img hash={IMAGES.signCheck} x={155} y={0} w={80} h={80} />
          <T x={20} y={100} w={350} s="K19" al="center" c="var(--ink-strong)">You're all caught up</T>
          <T x={20} y={132} w={350} s="M15" al="center" c="#393939">New review items will appear here.</T>
        </motion.div>
      )}
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}
