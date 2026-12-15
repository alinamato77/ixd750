// C01 Camera → C02 Page detected (live boundary; shutter stays enabled) · C03 Blurred capture
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator, MoreButton, StatusBar } from '../../components/chrome';
import { Box, Img, T, Tap } from '../../components/primitives';
import { Screen, Sheet } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

export function CameraHeader({ title, onClose }) {
  return (
    <>
      <StatusBar dark />
      <Tap x={20} y={49} w={44} h={44} r={22} fx="scale" label="Close" onTap={onClose}
        style={{ background: 'rgba(240,240,240,0.2)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', zIndex: 31 }}>
        <T x={15} y={6} s="B24" c="#fff">×</T>
      </Tap>
      <T x={95} y={60} w={200} s="K17" al="center" c="#fff">{title}</T>
      <MoreButton ctx="scan" light />
    </>
  );
}

const ACCENT = '#75c0e0';

function Viewfinder({ detected, blurred }) {
  return (
    <Box x={12} y={103} w={366} h={489} r={28} bg="#2a2a2a" clip>
      {/* Live preview drifts slightly so it reads as a camera feed */}
      <motion.div animate={blurred ? {} : { scale: [1, 1.015, 1], x: [0, 2, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', left: 0, top: -20, width: 366, height: 489, filter: blurred ? 'blur(10px)' : undefined }}>
        <Img hash={IMAGES.italianVerbs} x={0} y={0} w={366} h={489} fit="cover" />
      </motion.div>
      <AnimatePresence>
        {detected && (
          <motion.div key="b" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            style={{ position: 'absolute', left: 58, top: 20, width: 250, height: 400 }}>
            <Box x={0} y={0} w={250} h={400} r={6} bg="rgba(117,192,224,0.12)" style={{ border: `3px solid ${ACCENT}` }} />
            {[[0, 0], [222, 0], [0, 396], [222, 396]].map(([x, y], i) => <Box key={`h${i}`} x={x} y={y} w={28} h={4} r={2} bg={ACCENT} />)}
            {[[0, 0], [246, 0], [0, 372], [246, 372]].map(([x, y], i) => <Box key={`v${i}`} x={x} y={y} w={4} h={28} r={2} bg={ACCENT} />)}
          </motion.div>
        )}
      </AnimatePresence>
      {!blurred && (
        <Box x={69} y={440} w={228} h={42} r={21} bg="#191919">
          <AnimatePresence mode="wait">
            <motion.p key={detected ? 'd' : 'f'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}
              style={{ position: 'absolute', left: 0, top: 11, width: 228, textAlign: 'center', fontWeight: 700, fontSize: 14, color: '#fff' }}>
              {detected ? 'Page found · hold still' : 'Fit the page in the frame'}
            </motion.p>
          </AnimatePresence>
        </Box>
      )}
    </Box>
  );
}

export function Camera({ params = {} }) {
  const { route } = useNav();
  const { blurryNext, setBlurryNext, setScanKind, setPhoto } = useStore();
  const [detected, setDetected] = useState(!!params.detected);
  const [multi, setMulti] = useState(false);
  const [zoom, setZoom] = useState(1);
  useEffect(() => { if (detected) return; const t = setTimeout(() => setDetected(true), 2200); return () => clearTimeout(t); }, [detected]);

  const shoot = () => {
    if (blurryNext) { setBlurryNext(false); route('C01', 'blurred'); return; }
    if (!detected) { setDetected(true); setTimeout(() => route('C01', 'shutter'), 350); return; }
    setScanKind('text'); setPhoto('2df06894');
    route('C01', 'shutter');
  };
  return (
    <Screen bg="#0a0a0a">
      <CameraHeader title="Scan a note" onClose={() => route('C01', 'close')} />
      <Viewfinder detected={detected} />
      {/* Single / Multi-page */}
      <motion.div layout transition={{ type: 'spring', stiffness: 500, damping: 34 }}
        style={{ position: 'absolute', left: multi ? 200 : 97, top: 612, width: multi ? 106 : 104, height: 36, borderRadius: 18, background: '#fff' }} />
      <Tap x={97} y={612} w={104} h={36} r={18} fx="none" label="Single page" onTap={() => setMulti(false)}>
        <T x={0} y={9} w={104} s="B14" al="center" c={multi ? '#bdbdbd' : 'var(--ink-strong)'}>Single page</T>
      </Tap>
      <Tap x={200} y={612} w={106} h={36} r={18} fx="none" label="Multi-page" onTap={() => setMulti(true)}>
        <T x={0} y={9} w={106} s="B14" al="center" c={multi ? 'var(--ink-strong)' : '#bdbdbd'}>Multi-page</T>
      </Tap>
      <Tap x={20} y={707} w={90} h={50} r={25} fx="darken" tone="dark" label="Import" onTap={() => (detected && params.detected ? route('C01', 'blurred') : route('C01', 'import'))} style={{ background: '#2a2a2a' }}>
        <T x={0} y={15} w={90} s="B15" al="center" c="#fff">Import</T>
      </Tap>
      <Tap x={291} y={707} w={70} h={50} r={25} fx="darken" tone="dark" label="Zoom" onTap={() => setZoom((z) => (z === 1 ? 2 : 1))} style={{ background: '#2a2a2a' }}>
        <T x={0} y={15} w={70} s="B15" al="center" c="#fff">{zoom}×</T>
      </Tap>
      <Tap x={152} y={689} w={86} h={86} r={43} fx="scale" label="Take photo" onTap={shoot} style={{ background: '#fff' }}>
        <Box x={4} y={4} w={78} h={78} r={39} bg="var(--ink)" />
        <Box x={8} y={8} w={70} h={70} r={35} bg="#fff" />
        <Img hash={IMAGES.clayCamera} x={19} y={19} w={48} h={48} />
      </Tap>
      <HomeIndicator dark />
    </Screen>
  );
}

export function Blurred() {
  const { route } = useNav();
  return (
    <Screen bg="#0a0a0a">
      <CameraHeader title="Scan a note" onClose={() => route('C03', 'close')} />
      <Viewfinder blurred />
      <T x={20} y={612} w={350} s="K19" al="center" c="#fff">Too blurry to read</T>
      <T x={20} y={644} w={350} s="M15" al="center" c="#bdbdbd">Hold the phone steady and try again.</T>
      <Tap x={20} y={686} w={350} h={50} r={25} fx="darken" tone="dark" label="Save image only" onTap={() => route('C03', 'saveImageOnly')} style={{ background: '#2a2a2a' }}>
        <T x={0} y={15} w={350} s="B15" al="center" c="#fff">Save image only</T>
      </Tap>
      <Tap x={20} y={747} w={350} h={50} r={25} fx="darken" label="Retake" onTap={() => route('C03', 'retake')} style={{ background: '#fff' }}>
        <T x={0} y={15} w={350} s="B15" al="center" c="var(--ink-strong)">Retake</T>
      </Tap>
      <HomeIndicator dark />
    </Screen>
  );
}

const PHOTOS = [
  ['2df06894', 'Reading list', 'long'], ['07c1e245', 'Italian verbs', 'fail'], ['580b49f3', 'Receipt', 'fail'],
  ['b8827580', 'Working note', 'fail'], ['88338e6c', 'Order sheet', 'table'], ['4ef6a350', 'Memo', 'fail'],
  ['aa9c54c1', 'Notebook', 'fail'], ['de1ebb07', 'Doodle', 'fail'], ['2412b31b', 'Sketch', 'fail'],
];

/** C01b — Choose photo (sheet over the camera). The chosen page is what gets cropped and read. */
export function ChoosePhoto() {
  const { route, back } = useNav();
  const { setPhoto, setScanKind } = useStore();
  const [sel, setSel] = useState(0);
  const use = () => { const [hash, , kind] = PHOTOS[sel]; setPhoto(hash); setScanKind(kind); route('C01', 'usePhoto'); };
  return (
    <Sheet top={380} height={464} label="Choose a page">
      <T x={20} y={28} s="B24" lh={31}>Choose a page</T>
      <Tap x={326} y={20} w={44} h={44} r={22} fx="darken" label="Close" onTap={back} style={{ background: '#f0f0f0' }}>
        <T x={0} y={6} w={44} s="B24" al="center" c="#191919">×</T>
      </Tap>
      <T x={20} y={66} s="M14" c="#505050">Recent photos</T>
      <div className="no-scrollbar" style={{ position: 'absolute', left: 20, top: 96, width: 350, height: 290, overflowY: 'auto' }}>
        <div style={{ position: 'relative', height: 350 }}>
          {PHOTOS.map(([hash, label], i) => (
            <Tap key={hash} x={(i % 3) * 120} y={Math.floor(i / 3) * 120} w={110} h={110} r={14} fx="scale" label={label} onTap={() => setSel(i)} onDoubleTap={() => { setSel(i); }} style={{ overflow: 'hidden' }}>
              <Img hash={hash} x={0} y={0} w={110} h={110} fit="cover" />
              <Box x={0} y={0} w={110} h={110} r={14} style={{ boxShadow: sel === i ? 'inset 0 0 0 3px #0a0a0a' : 'inset 0 0 0 1px rgba(10,10,10,0.08)', transition: 'box-shadow .15s' }} />
              <AnimatePresence>{sel === i && (
                <motion.div key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 18 }} style={{ position: 'absolute', left: 76, top: 6, width: 28, height: 28 }}>
                  <Img hash={IMAGES.signCheck} x={0} y={0} w={28} h={28} />
                </motion.div>
              )}</AnimatePresence>
            </Tap>
          ))}
        </div>
      </div>
      <Box x={0} y={354} w={390} h={32} style={{ background: 'linear-gradient(rgba(255,255,255,0), #fff)', pointerEvents: 'none' }} />
      <Tap x={20} y={367} w={350} h={50} r={25} fx="darken" tone="dark" label="Use photo" onTap={use} style={{ background: '#191919' }}>
        <T x={0} y={15} w={350} s="B15" al="center" c="#fff">Use photo</T>
      </Tap>
    </Sheet>
  );
}
