// 03 Collaborate & Verify — W01 Workspace … W11 History. One issue: Order sheet · Row 2 · Qty (stored 7, maybe 1).
// Reviewer only ever sees the approved crop. The owner decides; the stored 7 stays until Accept.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { BottomNav, Bell, GlassBack, HomeIndicator, MoreButton, PageHeader, Portrait, StatusBar } from '../../components/chrome';
import { Celebration } from '../../components/Celebration';
import { ReadingSheet, ScanHeader, UncertainMark } from '../../components/note';
import { Box, Img, T, Tap } from '../../components/primitives';
import { AI_OUTLINE, Button, Screen, selectable } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const SHEET = IMAGES.orderSheet;
// Crops of the order sheet around Row 2 · Qty (visible share w, x offset, visible share h, y offset)
const CROP_WIDE = [0.321, 0.523, 0.248, 0.448];
const CROP_TIGHT = [0.321, 0.523, 0.18, 0.482];
const CROP_THUMB = [0.166, 0.601, 0.159, 0.491];

export const TEAM = [['Sam', IMAGES.avatarSam], ['Lee', IMAGES.avatarLee], ['Mia', IMAGES.avatarMia]];
const avatarOf = (n) => (TEAM.find((t) => t[0] === n) || TEAM[0])[1];

const Header = ({ title, bell, more = 'workspace', pageTitle, subtitle }) => (
  <>
    <StatusBar />
    <PageHeader title={title} bell={bell} more={bell ? false : more} pageTitle={pageTitle} subtitle={subtitle} />
  </>
);

function Row({ y, icon, title, meta, onTap, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay } }} style={{ position: 'absolute', left: 20, top: y, width: 350, height: 80 }}>
      <Tap x={0} y={0} w={350} h={76} r={14} label={title} onTap={onTap}>
        <Img hash={icon} x={0} y={16} w={40} h={40} />
        <T x={56} y={14} s="K19" c="var(--ink-strong)">{title}</T>
        <T x={56} y={44} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{meta}</T>
        <T x={334} y={16} s="B24" c="var(--ink-strong)">›</T>
      </Tap>
      <Box x={0} y={80} w={350} h={1} bg="rgba(10,10,10,0.08)" />
    </motion.div>
  );
}

const STAGE_META = { needs: 'Needs review', assigned: 'Assigned to', suggested: 'Suggestion to decide', resolved: 'Resolved' };

export function W01() {
  const { route } = useNav();
  const { review } = useStore();
  const [tab, setTab] = useState('sent');
  const open = review.stage !== 'resolved';
  const orderMeta = `Row 2 · Qty  ·  ${review.stage === 'assigned' ? `Assigned to ${review.assignee}` : STAGE_META[review.stage]}`;
  const TABS = [['mine', 'Assigned to me', 20, 138], ['sent', 'Sent by me', 166, 109], ['closed', 'Closed', 283, 80]];
  let rows = [];
  if (tab === 'sent') rows = [open && ['order', IMAGES.signWarning, 'Order sheet', orderMeta], ['italian', IMAGES.signCheck, 'Reading list', 'Row 1 · Word  ·  Resolved']].filter(Boolean);
  if (tab === 'mine') rows = [['assigned', IMAGES.signWarning, 'Order sheet', 'From Ivy  ·  Is this a 1 or a 7?']];
  if (tab === 'closed') rows = [!open && ['order', IMAGES.signCheck, 'Order sheet', 'Row 2 · Qty  ·  Resolved'], ['italian', IMAGES.signCheck, 'Reading list', 'Row 1 · Word  ·  Resolved']].filter(Boolean);
  return (
    <Screen>
      <Header title="Workspace" pageTitle="Reviews" subtitle={open ? '1 note needs review' : 'Nothing to review'} />
      {TABS.map(([k, label, x, w]) => (
        <Tap key={k} x={x} y={188} w={w} h={36} r={18} fx="darken" tone={tab === k ? 'dark' : 'light'} label={label} onTap={() => setTab(k)}
          style={{ background: tab === k ? '#191919' : 'var(--surface-subtle)', transition: 'background .2s' }}>
          <T x={0} y={9} w={w} s="B14" al="center" c={tab === k ? '#fff' : '#191919'} style={{ transition: 'color .2s' }}>{label}</T>
        </Tap>
      ))}
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          {rows.map(([k, icon, title, meta], i) => <Row key={k} y={244 + i * 84} icon={icon} title={title} meta={meta} delay={i * 0.05} onTap={() => route('W01', k)} />)}
        </motion.div>
      </AnimatePresence>
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

/** Order sheet note (W02 select field, W10 accepted). */
function OrderNote({ value, uncertain, selected, confirmed, onMeta }) {
  const rows = [['Envelopes', '12'], ['Tape', value], ['Labels', '30']];
  return (
    <>
      <ScanHeader hash={SHEET} page={false} />
      <ReadingSheet label="Work notes" title="Order sheet" meta={'Dec 11   /   Work notes   ·   Page 1'} onExpand={false}>
        {onMeta && <Tap x={18} y={98} w={214} h={26} r={8} label="History" onTap={onMeta} />}
        <T x={24} y={140} s="M18" c="var(--ink-strong)">Deliver Friday</T>
        <T x={24} y={178} s="B12" c="var(--ink-label)">ITEM</T>
        <T x={341} y={178} s="B12" c="var(--ink-label)">QTY</T>
        <Box x={24} y={198} w={342} h={1} bg="#e3e3e3" />
        <AnimatePresence>{uncertain && <UncertainMark key="u" x={326} y={252} w={44} waveX={7} waveW={30} />}</AnimatePresence>
        {rows.map(([item, q], i) => (
          <div key={item}>
            <T x={24} y={210 + i * 48} s="B18" c="var(--ink-strong)">{item}</T>
            <motion.p key={q} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} style={{ position: 'absolute', left: 316, top: 210 + i * 48, width: 50, margin: 0, textAlign: 'right', fontWeight: 700, fontSize: 18, color: 'var(--ink-strong)' }}>{q}</motion.p>
            <Box x={24} y={246 + i * 48} w={342} h={1} bg="#e3e3e3" />
          </div>
        ))}
        {confirmed && (
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14, delay: 0.2 }}
            style={{ position: 'absolute', left: 300, top: 256, width: 26, height: 26 }}>
            <Img hash={IMAGES.signCheck} x={0} y={0} w={26} h={26} />
          </motion.div>
        )}
        {uncertain && <T x={22} y={356} s="B14" c="var(--warning-count)">1 quantity to check</T>}
        {selected && (
          <motion.div initial={{ opacity: 0, scale: 1.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            style={{ position: 'absolute', left: 322, top: 248, width: 52, height: 44, borderRadius: 10, boxShadow: 'inset 0 0 0 2px #191919' }} />
        )}
      </ReadingSheet>
      <StatusBar />
      <Portrait />
      <GlassBack light />
      <MoreButton ctx="workspace" light />
    </>
  );
}

export function W02() {
  const { route } = useNav();
  return (
    <Screen>
      <OrderNote value="7" uncertain selected />
      <Button x={20} y={687} w={171} kind="secondary" label="Fix myself" onTap={() => route('W02', 'fix')} />
      <Button x={199} y={686} w={171} label="Ask a teammate" onTap={() => route('W02', 'ask')} />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

function Crop({ y, h, crop, children, r = 18 }) {
  return (
    <Box x={20} y={y} w={350} h={h} r={r} clip bg="#eee">
      <Img hash={SHEET} x={0} y={0} w={350} h={h} crop={crop} />
      {children}
    </Box>
  );
}

export function W03() {
  const { route } = useNav();
  const [tight, setTight] = useState(false);
  const frame = tight ? { left: 110, top: 34, width: 130, height: 150 } : { left: 40, top: 20, width: 270, height: 180 };
  return (
    <Screen>
      <Header title="Ask a teammate" pageTitle="What Sam will see" subtitle="Only this crop is shared." />
      <Crop y={192} h={220} crop={CROP_WIDE}>
        <motion.div animate={{ opacity: 1 }} style={{ position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.0)' }} />
        <motion.div animate={frame} transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          style={{ position: 'absolute', borderRadius: 12, boxShadow: 'inset 0 0 0 2px #191919, 0 0 0 999px rgba(10,10,10,0.35)' }}>
          {[[-8, -8], ['r', -8], [-8, 'b'], ['r', 'b']].map(([x, yy], i) => (
            <div key={i} style={{ position: 'absolute', left: x === 'r' ? undefined : x, right: x === 'r' ? -8 : undefined, top: yy === 'b' ? undefined : yy, bottom: yy === 'b' ? -8 : undefined, width: 16, height: 16, borderRadius: 8, background: '#191919' }} />
          ))}
        </motion.div>
      </Crop>
      <T x={20} y={424} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{'Order sheet  ·  Page 1  ·  Row 2  ·  Qty'}</T>
      <T x={20} y={446} s="B15" c="var(--ink-strong)">Current reading: 7</T>
      <AnimatePresence mode="wait">
        <motion.div key={tight ? 'ok' : 'warn'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ position: 'absolute', left: 20, top: 486, width: 350, height: 28 }}>
          <Img hash={tight ? IMAGES.signCheck : IMAGES.signWarning} x={0} y={0} w={28} h={28} />
          <T x={38} y={4} s="M15" c={tight ? 'var(--ink-strong)' : '#942f17'}>{tight ? 'Only the quantity is visible.' : 'Part of “Tape” is still visible.'}</T>
        </motion.div>
      </AnimatePresence>
      <Button y={687} kind="secondary" label={tight ? 'Show more' : 'Adjust crop'} onTap={() => setTight((t) => !t)} />
      <Button y={747} label="Continue" onTap={() => route('W03', 'continue')} />
      <HomeIndicator />
    </Screen>
  );
}

export function W04() {
  const { route } = useNav();
  const { setReview, log } = useStore();
  const [who, setWho] = useState('Sam');
  const [q, setQ] = useState('Is this a 1 or a 7?');
  const assign = () => { setReview({ stage: 'assigned', assignee: who, suggestion: null, reason: '', question: q }); log(`Ivy assigned Qty to ${who}`); route('W04', 'assign'); };
  return (
    <Screen>
      <Header title="Ask a teammate" pageTitle="Choose a teammate" subtitle="They see one field, not the note." />
      <Box x={20} y={192} w={72} h={56} r={18} clip><Img hash={SHEET} x={0} y={0} w={72} h={56} crop={CROP_THUMB} /></Box>
      <T x={106} y={200} s="B15" c="var(--ink-strong)">Order sheet · Row 2 · Qty</T>
      <T x={106} y={224} s="M14" c="var(--ink-meta)">Reading: 7</T>
      <T x={20} y={276} s="B12" c="var(--ink-label)">TEAMMATES</T>
      {TEAM.map(([name, av], i) => (
        <div key={name}>
          <Tap x={8} y={300 + i * 60} w={374} h={52} r={14} label={name} onTap={() => setWho(name)}>
            <Img hash={av} x={12} y={6} w={40} h={40} fit="cover" r={20} />
            <T x={64} y={15} s="B18" c="var(--ink-strong)">{name}</T>
            <Box x={338} y={14} w={24} h={24} r={12} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }}>
              <AnimatePresence>{who === name && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 22 }} style={{ position: 'absolute', left: 6, top: 6, width: 12, height: 12, borderRadius: 6, background: '#191919' }} />}</AnimatePresence>
            </Box>
          </Tap>
          {i < 2 && <Box x={20} y={356 + i * 60} w={350} h={1} bg="rgba(10,10,10,0.08)" />}
        </div>
      ))}
      <T x={20} y={496} s="B12" c="var(--ink-label)">QUESTION  ·  OPTIONAL</T>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Question" spellCheck={false}
        style={{ position: 'absolute', left: 20, top: 516, width: 350, height: 56, boxSizing: 'border-box', borderRadius: 16, border: 0, padding: '0 18px', fontFamily: 'inherit', fontWeight: 500, fontSize: 15, color: '#191919', outline: 'none', ...selectable(false) }}
        onFocus={(e) => { e.target.style.boxShadow = 'inset 0 0 0 2px #0a0a0a'; }} onBlur={(e) => { e.target.style.boxShadow = 'inset 0 0 0 2px #d6d6d6'; }} />
      <Button y={687} kind="secondary" label="Cancel" onTap={() => route('W04', 'cancel')} />
      <Button y={747} label={`Assign to ${who}`} onTap={assign} />
      <HomeIndicator />
    </Screen>
  );
}

export function W05() {
  const { route } = useNav();
  const { review, setReview, log } = useStore();
  const who = review.assignee || 'Sam';
  const state = review.stage === 'suggested' ? 'Suggested' : review.sentBack ? 'In review' : 'Assigned';
  return (
    <Screen>
      <Header title="Workspace" pageTitle={`Sent to ${who}`} subtitle="Assigned today at 10:24" />
      <Box x={20} y={200} w={72} h={56} r={18} clip><Img hash={SHEET} x={0} y={0} w={72} h={56} crop={CROP_THUMB} /></Box>
      <T x={106} y={204} s="B15" c="var(--ink-strong)">Order sheet · Row 2 · Qty</T>
      <T x={106} y={228} s="M14" c="var(--ink-meta)">Stored reading stays 7</T>
      <Box x={20} y={284} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <Img hash={avatarOf(who)} x={20} y={300} w={40} h={40} fit="cover" r={20} />
      <T x={72} y={302} s="B18" c="var(--ink-strong)">{who}</T>
      <motion.div key={state} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        style={{ position: 'absolute', left: 72, top: 328, height: 26, borderRadius: 13, background: 'var(--surface-subtle)', padding: '0 12px', display: 'flex', alignItems: 'center' }}>
        <span style={{ fontWeight: 700, fontSize: 12, color: '#191919' }}>{state}</span>
      </motion.div>
      <Box x={20} y={372} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <Button x={20} y={561} w={171} kind="secondary" label="Cancel request" onTap={() => { setReview({ stage: 'needs', assignee: null, suggestion: null, reason: '' }); log(`Ivy cancelled the request to ${who}`); route('W05', 'cancel'); }} />
      <Button x={199} y={561} w={171} kind="secondary" label="Reassign" onTap={() => route('W05', 'reassign')} />
      <Button y={620} label="Back to Workspace" onTap={() => route('W05', 'workspace')} />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

/** W06 — the reviewer (Sam) sees one approved crop. Header and nav stay fixed while the page scrolls. */
export function W06() {
  const { route } = useNav();
  const { review, setReview, log } = useStore();
  const [choice, setChoice] = useState(review.suggestion);
  const [navHidden, setNavHidden] = useState(false);
  const last = useRef(0);
  const onScroll = (e) => { const t = e.currentTarget.scrollTop; setNavHidden(t > last.current && t > 8 && t < 50); last.current = t; };
  const pick = (v) => { setChoice(v); setReview((r) => ({ ...r, suggestion: v })); };
  return (
    <Screen>
      <div onScroll={onScroll} className="no-scrollbar" style={{ position: 'absolute', inset: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ position: 'relative', width: 390, height: 900 }}>
          <T x={20} y={112} s="K22" c="var(--ink-strong)">{review.question || 'Is this a 1 or a 7?'}</T>
          <T x={21} y={155} s="M14" c="var(--ink-secondary)">Ivy shared one field with you.</T>
          <Crop y={192} h={220} crop={CROP_WIDE} r={22}>
            <Box x={120} y={40} w={110} h={140} r={12} style={{ boxShadow: 'inset 0 0 0 2px #cf352a' }} />
          </Crop>
          <T x={20} y={424} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{'Order sheet  ·  Page 1  ·  Row 2  ·  Qty'}</T>
          <T x={20} y={446} s="B15" c="var(--ink-strong)">Current reading: 7</T>
          <Box x={20} y={486} w={350} h={170} r={22} style={{ background: 'radial-gradient(85% 67% at 100% 0%, #ffd3a7 0%, #fbe7cd 42%, #f2f2f2 100%)' }}>
            <T x={18} y={17} s="K19" c="var(--ink-strong)">What does it say?</T>
            {['1', '7'].map((v, i) => (
              <Tap key={v} x={18 + i * 163} y={58} w={151} h={56} r={22} fx="none" label={v} onTap={() => pick(v)} style={selectable(choice === v)}>
                <motion.p animate={{ scale: choice === v ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }} style={{ margin: 0, position: 'absolute', left: 0, top: 15, width: 151, textAlign: 'center', fontWeight: 700, fontSize: 18 }}>{v}</motion.p>
              </Tap>
            ))}
            <T x={18} y={130} w={200} s="M14" lh={18} c="var(--ink-meta)">{'Only this crop is shared. \nIvy decides.'}</T>
          </Box>
          <Button y={683} kind="secondary" label="Return as unclear" onTap={() => { setReview((r) => ({ ...r, stage: 'needs', suggestion: null })); log('Sam returned the field as unclear'); route('W06', 'unclear'); }} />
          <Button y={747} label={choice ? `Continue with ${choice}` : 'Choose 1 or 7'} disabled={!choice} onTap={() => route('W06', 'choose')} />
        </div>
      </div>
      <Box x={0} y={0} w={390} h={100} bg="#fff" style={{ zIndex: 28 }} />
      <StatusBar />
      <PageHeader title="Your review" />
      <BottomNav hidden={navHidden} />
      <HomeIndicator />
    </Screen>
  );
}

export function W07() {
  const { route } = useNav();
  const { review, setReview, log } = useStore();
  const [value, setValue] = useState(review.suggestion || '1');
  const [reason, setReason] = useState('The top has a short flag, like a 1.');
  const field = { position: 'absolute', left: 20, width: 350, height: 56, boxSizing: 'border-box', borderRadius: 16, border: 0, padding: '0 18px', fontFamily: 'inherit', outline: 'none', color: '#191919' };
  const submit = () => { setReview((r) => ({ ...r, stage: 'suggested', suggestion: value.trim(), reason })); log('Sam opened the crop'); log(`Sam suggested ${value.trim()}`); route('W07', 'submit'); };
  return (
    <Screen>
      <Header title="Your review" pageTitle={`Suggest ${value || '…'}`} subtitle="Ivy shared one field with you." />
      <Crop y={192} h={160} crop={CROP_TIGHT} />
      <T x={20} y={372} s="B12" c="var(--ink-label)">PROPOSED VALUE</T>
      <input value={value} onChange={(e) => setValue(e.target.value)} aria-label="Proposed value" inputMode="numeric" style={{ ...field, top: 392, fontWeight: 700, fontSize: 22, boxShadow: 'inset 0 0 0 2px #191919' }} />
      <T x={20} y={468} s="B12" c="var(--ink-label)">REASON  ·  OPTIONAL</T>
      <input value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason" style={{ ...field, top: 488, fontWeight: 500, fontSize: 15, boxShadow: 'inset 0 0 0 2px #d6d6d6' }}
        onFocus={(e) => { e.target.style.boxShadow = 'inset 0 0 0 2px #0a0a0a'; }} onBlur={(e) => { e.target.style.boxShadow = 'inset 0 0 0 2px #d6d6d6'; }} />
      <T x={20} y={560} s="M14" c="var(--ink-meta)">Ivy decides. The stored 7 stays until then.</T>
      <Button y={747} label="Submit suggestion" disabled={!value.trim()} onTap={submit} />
      <HomeIndicator />
    </Screen>
  );
}

/** W08 — back to the owner (Ivy): the suggestion arrives in Notifications. */
export function W08() {
  const { route } = useNav();
  const { review, setReview } = useStore();
  // Opened as the owner's start point: Sam's suggestion is waiting
  useEffect(() => { if (review.stage === 'needs') setReview((r) => ({ ...r, stage: 'suggested', assignee: r.assignee || 'Sam', suggestion: r.suggestion || '1', reason: r.reason || 'The top has a short flag, like a 1.' })); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const has = review.stage === 'suggested' || review.stage === 'needs';
  return (
    <Screen>
      <Header title="Inbox" bell pageTitle="Notifications" subtitle={has ? '1 suggestion to decide' : 'Nothing to decide'} />
      {has && (
        <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.15 }}
          style={{ position: 'absolute', left: 20, top: 202, width: 350, height: 192 }}>
          <Tap x={0} y={0} w={350} h={192} r={22} label="Order sheet suggestion" onTap={() => route('W08', 'compare')} style={{ background: 'linear-gradient(235deg, rgba(255,188,153,0.18) -12%, #f2f2f2 62%)', overflow: 'hidden' }}>
            <T x={18} y={17} s="K19" c="var(--ink-strong)">Order sheet</T>
            <T x={18} y={51} s="M15" c="#393939">{`${review.assignee || 'Sam'} suggested ${review.suggestion || '1'}. Stored: 7.`}</T>
            <T x={18} y={80} s="M14" c="#535353">Work notes</T>
            <Box x={16} y={119} w={318} h={48} r={24} style={{ background: AI_OUTLINE, border: '2px solid transparent', boxSizing: 'border-box' }}>
              <T x={0} y={12} w={314} s="B15" al="center" c="#0a0a0a">Compare</T>
            </Box>
            <Box x={272} y={13} w={61} h={61} clip><Img hash={IMAGES.categorySpriteColour} x={-2} y={-3} w={183} h={122} fit="cover" /></Box>
          </Tap>
        </motion.div>
      )}
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

export function W09() {
  const { route } = useNav();
  const { review, setReview, log } = useStore();
  const who = review.assignee || 'Sam';
  const v = review.suggestion || '1';
  return (
    <Screen>
      <Header title="Order sheet" pageTitle={`${who} suggests ${v}`} subtitle="Row 2  ·  Qty  ·  Page 1" />
      <Crop y={192} h={160} crop={CROP_TIGHT} />
      <Box x={20} y={372} w={350} h={72}>
        <T x={0} y={0} s="B12" c="var(--ink-label)">CURRENT</T>
        <T x={0} y={20} s="K30" c="var(--ink-strong)">7</T>
        <motion.p animate={{ x: [0, 6, 0] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ position: 'absolute', left: 150, top: 24, margin: 0, fontWeight: 700, fontSize: 24 }}>→</motion.p>
        <T x={200} y={0} s="B12" c="var(--ink-label)">PROPOSED</T>
        <T x={200} y={20} s="K30" c="var(--ink-strong)">{v}</T>
      </Box>
      <Box x={20} y={456} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <Img hash={avatarOf(who)} x={20} y={472} w={32} h={32} fit="cover" r={16} />
      <T x={62} y={478} w={300} s="M15" c="#393939">{`“${review.reason || 'The top has a short flag, like a 1.'}”`}</T>
      <Button x={20} y={748} w={171} kind="secondary" label="Send back" onTap={() => { setReview((r) => ({ ...r, stage: 'assigned', sentBack: true })); log(`Ivy sent it back to ${who}`); route('W09', 'sendBack'); }} />
      <Button x={199} y={747} w={171} label={`Accept ${v}`} onTap={() => route('W09', 'accept')} />
      <HomeIndicator />
    </Screen>
  );
}

/** W10 — Order sheet updated (from W09 Accept or R08 Confirm). Totals recalculated, Undo for ~5 s. */
export function W10() {
  const { route } = useNav();
  const { review, setReview, quantity, resolveQuantity, undoQuantity, toast, log } = useStore();
  const value = quantity.status === 'resolved' ? quantity.value : review.suggestion || '1';
  const applied = useRef(false);
  useEffect(() => {
    if (applied.current) return; applied.current = true; // apply once
    resolveQuantity(value);
    setReview((r) => ({ ...r, stage: 'resolved' }));
    log(`Ivy accepted ${value}`);
    toast(`Changed to ${value} · totals updated`, { duration: 5000, action: { label: 'Undo', onAction: () => { undoQuantity(); setReview({ stage: 'needs', assignee: null, suggestion: null, reason: '' }); route('W10', 'undo'); } } });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen>
      <OrderNote value={quantity.status === 'resolved' ? quantity.value : value} confirmed={quantity.status === 'resolved'} uncertain={quantity.status !== 'resolved'} onMeta={() => route('W10', 'history')} />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

export function W10b() {
  return (
    <Screen>
      <Header title="Your review" />
      <Celebration lines={[
        { y: 430, node: <T w={390} s="K22" al="center" c="var(--ink-strong)">Review closed</T> },
        { y: 468, node: <T w={390} s="M15" al="center" c="#393939">Ivy made the decision. Access has ended.</T> },
      ]} quiet />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

export function W11() {
  const { history } = useStore();
  const base = [['Ivy assigned Qty to Sam', '10:24  ·  rev 3', 'I'], ['Sam opened the crop', '10:31  ·  rev 3', 'S'], ['Sam suggested 1', '10:33  ·  rev 3', 'S'], ['Ivy accepted 1', '10:40  ·  rev 4', 'I']];
  const fmt = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const items = history.length ? history.slice(-7).map((h, i) => [h.text, `${fmt(h.time)}  ·  rev ${3 + Math.floor(i / 3)}`, h.text.startsWith('Ivy') ? 'I' : h.text.split(' ')[0][0]]) : base;
  const av = (k) => (k === 'I' ? IMAGES.portrait : avatarOf({ S: 'Sam', L: 'Lee', M: 'Mia' }[k]));
  return (
    <Screen>
      <T x={20} y={112} s="K22" c="var(--ink-strong)">History</T>
      <T x={21} y={155} s="M14" c="var(--ink-secondary)">Row 2  ·  Qty</T>
      {items.map(([text, meta, k], i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.06 } }} style={{ position: 'absolute', left: 20, top: 196 + i * 72, width: 350, height: 72 }}>
          <Img hash={av(k)} x={0} y={0} w={40} h={40} fit="cover" r={20} />
          {i < items.length - 1 && <Box x={19} y={44} w={2} h={24} r={1} bg="#e3e3e3" />}
          <T x={52} y={0} s="B15" c="var(--ink-strong)">{text}</T>
          <T x={52} y={24} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{meta}</T>
          {i < items.length - 1 && <Box x={52} y={64} w={298} h={1} bg="rgba(10,10,10,0.08)" />}
        </motion.div>
      ))}
      <StatusBar />
      <PageHeader title="Order sheet" more="workspace" />
      <BottomNav />
      <HomeIndicator />
    </Screen>
  );
}

/** W07b — Sam's suggestion is sent; the prototype switches to Ivy (owner) from here. */
export function W07b() {
  const { route } = useNav();
  return (
    <Screen>
      <Header title="Your review" />
      <Celebration quiet lines={[
        { y: 430, node: <T w={390} s="K22" al="center" c="var(--ink-strong)">Suggestion sent</T> },
        { y: 468, node: <T w={390} s="M15" al="center" c="#393939">Ivy decides. Your access ends after that.</T> },
        { y: 747, node: <Button x={20} y={0} label="Switch to Ivy" onTap={() => route('W07b', 'switch')} /> },
      ]} />
      <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16, delay: 0.35 }}
        style={{ position: 'absolute', left: 99, top: 310, width: 64, height: 64, borderRadius: 32, overflow: 'hidden', boxShadow: '0 0 0 3px #fff', zIndex: 3 }}>
        <Img hash={IMAGES.avatarSam} x={0} y={0} w={64} h={64} fit="cover" />
      </motion.div>
      <HomeIndicator />
    </Screen>
  );
}
