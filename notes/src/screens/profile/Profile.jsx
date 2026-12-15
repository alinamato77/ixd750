// P01 Profile · P02 Recognition language · P03 AI and privacy · P04 Notebooks · P05 Choose avatar (sheet). No bottom nav.
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES, LETTERS, SWATCHES } from '../../assets';
import { Avatar, HomeIndicator, PageHeader, Portrait, StatusBar } from '../../components/chrome';
import { Box, Icon, Img, T, Tap } from '../../components/primitives';
import { Button, Screen, Sheet } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const Rule = ({ y, x = 20, w = 350 }) => <Box x={x} y={y} w={w} h={1} bg="rgba(10,10,10,0.08)" />;

function SettingRow({ y, clay, label, value, onTap, children }) {
  return (
    <Tap x={20} y={y} w={350} h={56} r={12} label={label} onTap={onTap}>
      <Img hash={clay} x={0} y={16} w={32} h={32} />
      <T x={40} y={22} s="M15" c="#0a0a0a">{label}</T>
      {value !== undefined && <T x={240} y={24} w={84} s="M12" al="right" c="#525252">{value}</T>}
      {onTap && value !== undefined && <Icon name="chevron-right" x={330} y={22} size={20} />}
      {children}
      <Box x={40} y={50} w={310} h={1} bg="#e3e3e3" />
    </Tap>
  );
}

export function ProfileBody() {
  const { route } = useNav();
  const { language, privacy } = useStore();
  return (
    <>
      <T x={20} y={112} s="K22" c="var(--ink-strong)">Ivy</T>
      <T x={21} y={155} s="M14" c="var(--ink-secondary)">Personal account</T>
      <Rule y={192} /><Rule y={276} />
      {[['12', 'Notes', 58], ['2', 'To review', 175], ['7', 'Collections', 292]].map(([n, l, cx]) => (
        <div key={l}>
          <T x={cx - 40} y={208} w={80} s="K22" al="center" c="var(--ink-strong)">{n}</T>
          <T x={cx - 50} y={242} w={100} s="B12" al="center" c="var(--ink-meta)">{l}</T>
        </div>
      ))}
      <Box x={137} y={212} w={1} h={44} bg="rgba(10,10,10,0.08)" /><Box x={254} y={212} w={1} h={44} bg="rgba(10,10,10,0.08)" />
      <T x={20} y={304} s="B12" c="var(--ink-label)">COLLECTIONS</T>
      <SettingRow y={326} clay={IMAGES.clayNotebook} label="Notebooks" value="3" onTap={() => route('P01', 'notebooks')} />
      <T x={20} y={410} s="B12" c="var(--ink-label)">PREFERENCES</T>
      <SettingRow y={432} clay={IMAGES.globe} label="Recognition language" value={language} onTap={() => route('P01', 'language')} />
      <SettingRow y={489} clay={IMAGES.privacy} label="AI and privacy" value={privacy.askBeforeAI ? 'Ask first' : 'Off'} onTap={() => route('P01', 'privacy')} />
    </>
  );
}

export function P01() {
  const { route } = useNav();
  return (
    <Screen>
      <ProfileBody />
      <StatusBar />
      <PageHeader title="Profile" more="profile" onPortrait={() => route('P01', 'avatar')} />
      <HomeIndicator />
    </Screen>
  );
}

const LANGS = ['Italian', 'English', 'Chinese (Simplified)', 'French', 'Spanish'];

export function P02() {
  const { route } = useNav();
  const { language, setLanguage } = useStore();
  const [sel, setSel] = useState(language);
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Profile" pageTitle="Recognition language" subtitle="Used for future scans." more="profile" />
      {LANGS.map((l, i) => (
        <div key={l}>
          <Tap x={8} y={196 + i * 56} w={374} h={48} r={12} label={l} onTap={() => setSel(l)}>
            <T x={12} y={12} s="B18" c="var(--ink-strong)">{l}</T>
            <Box x={338} y={12} w={24} h={24} r={12} bg="#fff" style={{ boxShadow: 'inset 0 0 0 2px #191919' }}>
              <AnimatePresence>{sel === l && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 22 }} style={{ position: 'absolute', left: 6, top: 6, width: 12, height: 12, borderRadius: 6, background: '#191919' }} />}</AnimatePresence>
            </Box>
          </Tap>
          <Rule y={248 + i * 56} />
        </div>
      ))}
      <Button y={747} label="Save" disabled={sel === language} onTap={() => { setLanguage(sel); route('P02', 'save'); }} />
      <HomeIndicator />
    </Screen>
  );
}

function Toggle({ on }) {
  return (
    <Box x={306} y={17} w={44} h={26} r={13} bg={on ? '#0a0a0a' : '#d6d6d6'} style={{ transition: 'background .2s' }}>
      <motion.div animate={{ x: on ? 20 : 0 }} transition={{ type: 'spring', stiffness: 600, damping: 30 }}
        style={{ position: 'absolute', left: 3, top: 3, width: 20, height: 20, borderRadius: 10, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
    </Box>
  );
}

/** AI and privacy settings (P03 and onboarding O03). Toggles flip in place. */
export function P03Body() {
  const { privacy, setPrivacy } = useStore();
  const scopes = ['This note', 'Notebook', 'All notes'];
  const flip = (k) => setPrivacy((p) => ({ ...p, [k]: !p[k] }));
  return (
    <>
      <T x={20} y={112} s="K22" c="var(--ink-strong)">AI and privacy</T>
      <T x={21} y={155} s="M14" c="var(--ink-secondary)">Each setting changes one thing.</T>
      <SettingRow y={196} clay={IMAGES.askAIClay} label="Ask before AI reads a scan" onTap={() => flip('askBeforeAI')}><Toggle on={privacy.askBeforeAI} /></SettingRow>
      <T x={60} y={248} s="M14" c="var(--ink-meta)">Off: scans stay as images until you allow AI.</T>
      <Rule y={286} />
      <SettingRow y={296} clay={IMAGES.magnifier} label="Default search scope" value={privacy.scope} onTap={() => setPrivacy((p) => ({ ...p, scope: scopes[(scopes.indexOf(p.scope) + 1) % 3] }))} />
      <T x={60} y={348} s="M14" c="var(--ink-meta)">Wider scopes always ask first.</T>
      <Rule y={386} />
      <SettingRow y={396} clay={IMAGES.imageClay} label="Keep original images" onTap={() => flip('keepOriginals')}><Toggle on={privacy.keepOriginals} /></SettingRow>
      <T x={60} y={448} s="M14" c="var(--ink-meta)">Off: Sources become unavailable after saving.</T>
    </>
  );
}

export function P03() {
  const { route } = useNav();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Profile" more="profile" />
      <P03Body />
      {/* Turning "Keep original images" off shows what that means for Sources */}
      <KeepWatcher onOff={() => route('P03', 'keepOriginals')} />
      <HomeIndicator />
    </Screen>
  );
}

function KeepWatcher({ onOff }) {
  const { privacy } = useStore();
  const prev = useRef(privacy.keepOriginals);
  useEffect(() => {
    if (prev.current && !privacy.keepOriginals) { const t = setTimeout(onOff, 380); prev.current = false; return () => clearTimeout(t); }
    prev.current = privacy.keepOriginals;
    return undefined;
  }, [privacy.keepOriginals]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const NOTEBOOKS = [
  ['italian', 'Reading list', 'Dec 12  ·  1 word to check', IMAGES.italianVerbs],
  ['reading', 'Reading list', 'Dec 8', IMAGES.readingList],
  ['risk', 'Risk assessment notes', 'Oct 21', IMAGES.riskThumb],
];

export function P04() {
  const { route } = useNav();
  const { word } = useStore();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Collections" pageTitle="Notebooks" subtitle="3 notes" more="profile" />
      {NOTEBOOKS.map(([k, title, meta, thumb], i) => (
        <div key={k}>
          <Tap x={8} y={186 + i * 92} w={374} h={88} r={16} label={title} onTap={k === 'reading' ? undefined : () => route('P04', k)}>
            <Img hash={thumb} x={12} y={6} w={64} h={76} fit="cover" r={12} />
            <T x={92} y={22} s="K19" c="var(--ink-strong)">{title}</T>
            <T x={92} y={52} s="M14" c="var(--ink-meta)" style={{ whiteSpace: 'pre' }}>{k === 'italian' && word.status !== 'needs' ? 'Dec 12' : meta}</T>
          </Tap>
          {i < 2 && <Rule y={276 + i * 92} />}
        </div>
      ))}
      <Button y={747} label="Scan a page" clay={IMAGES.scanClay} onTap={() => route('P04', 'scan')} />
      <HomeIndicator />
    </Screen>
  );
}

/** P05 — avatar picker: colour + clay letter, live preview; Save writes it to every Portrait. */
export function P05() {
  const { back } = useNav();
  const { avatar, setAvatar } = useStore();
  const [a, setA] = useState({ ...avatar, letter: avatar.letter || 'I' });
  const letters = Object.keys(LETTERS);
  return (
    <Sheet top={204} height={640} label="Your avatar">
      <T x={20} y={36} s="B24" lh={29}>Your avatar</T>
      <Tap x={326} y={30} w={44} h={44} r={22} fx="darken" label="Close" onTap={back} style={{ background: 'var(--surface-subtle)' }}>
        <Icon name="close" x={6} y={6} size={32} />
      </Tap>
      <motion.div key={`${a.color}${a.letter}`} initial={{ scale: 0.85 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        style={{ position: 'absolute', left: 155, top: 92, width: 80, height: 80 }}>
        <Avatar size={80} preview={{ ...a, custom: true }} />
      </motion.div>
      <T x={20} y={192} s="B12" c="rgba(10,10,10,0.5)">COLOUR</T>
      {SWATCHES.map((c, i) => (
        <Tap key={c} x={20 + i * 58} y={214} w={40} h={40} r={20} fx="scale" label={`Colour ${i + 1}`} onTap={() => setA((x) => ({ ...x, color: c }))}>
          <Box x={a.color === c ? 4 : 0} y={a.color === c ? 4 : 0} w={a.color === c ? 32 : 40} h={a.color === c ? 32 : 40} r={20} bg={c} style={{ boxShadow: 'inset 0 0 0 1px #0a0a0a', transition: 'all .15s' }} />
          {a.color === c && <Box x={0} y={0} w={40} h={40} r={20} style={{ boxShadow: 'inset 0 0 0 2px #191919' }} />}
        </Tap>
      ))}
      <Box x={20} y={272} w={350} h={1} bg="rgba(10,10,10,0.08)" />
      <T x={20} y={290} s="B12" c="rgba(10,10,10,0.5)">LETTER</T>
      {letters.map((L, i) => (
        <Tap key={L} x={20 + (i % 7) * 51} y={312 + Math.floor(i / 7) * 50} w={44} h={44} r={12} fx={a.letter === L ? 'none' : 'scale'} label={`Letter ${L}`} onTap={() => setA((x) => ({ ...x, letter: L }))}
          style={{ background: a.letter === L ? 'var(--surface-subtle)' : 'transparent', boxShadow: a.letter === L ? 'inset 0 0 0 2px #191919' : undefined }}>
          <Img hash={LETTERS[L]} x={5} y={5} w={34} h={34} />
        </Tap>
      ))}
      <Tap x={20} y={552} w={350} h={60} r={16} fx="darken" label="Save avatar" onTap={() => { setAvatar({ ...a, custom: true }); back(); }} style={{ background: '#fff5ae' }}>
        <T x={20} y={20} s="B15" c="#0a0a0a">Save avatar</T>
        <svg width="28" height="28" viewBox="0 0 28 28" style={{ position: 'absolute', left: 306, top: 16 }}><path d="M6 14.5l5 5L22 8.5" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Tap>
    </Sheet>
  );
}
