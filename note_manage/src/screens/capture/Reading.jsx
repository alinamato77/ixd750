// C05 — Reading. Continues automatically (no Next button, so no duplicate submissions).
// Progress follows the real stages: 1 Detect layout · 2 Read handwriting · 3 Flag uncertain words.
// Fill 0 → 50 % (0.8 s ease-out) → 2/3 (2.2 s) → 100 % with a brief pulse, then C06 (text) / C07 (table) / C09 (error).
// Cancel returns to C04 with the crop kept.
import { motion, useAnimationControls } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Img, T } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { ROUTES } from '../../routes';
import { useStore } from '../../state/store';

const STAGES = ['Detecting layout', 'Reading handwriting', 'Flagging uncertain words'];

export default function Reading() {
  const { replace, backTo, stack } = useNav();
  const next = (key) => replace(ROUTES.C05[key][0], ROUTES.C05[key][1]); // replace, so Back never reruns recognition
  const { scanKind, failNextScan, setFailNextScan, reduceMotion, photo } = useStore();
  const [stage, setStage] = useState(0);
  const fill = useAnimationControls();
  const cancelled = useRef(false);
  const doc = scanKind === 'table' ? IMAGES.orderSheet : photo || IMAGES.italianVerbs;

  useEffect(() => {
    let alive = true;
    const anim = (a) => { if (!alive) return Promise.resolve(); try { return fill.start(a); } catch { return Promise.resolve(); } };
    const run = async () => {
      await anim({ width: 125, transition: { duration: 0.8, ease: 'easeOut' } });
      if (!alive) return; setStage(1);
      await anim({ width: 167, transition: { duration: 1.4, ease: 'easeInOut' } });
      if (!alive) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) { next('offline'); return; } // AI not reachable → C09b
      if (failNextScan || scanKind === 'fail') { setFailNextScan(false); next('failed'); return; } // recognition error → C09
      setStage(2);
      await anim({ width: 250, transition: { duration: 0.35, ease: 'easeOut' } });
      if (!alive) return;
      await anim({ scaleY: [1, 1.8, 1], transition: { duration: 0.3 } }); // 100 % pulse
      if (alive && !cancelled.current) next(scanKind === 'table' ? 'table' : scanKind === 'long' ? 'long' : 'text');
    };
    run();
    return () => { alive = false; try { fill.stop(); } catch { /* unmounted */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cancel = () => { if (cancelled.current) return; cancelled.current = true; if (stack.some((e) => e.id === 'C04')) backTo('C04'); else replace('C04', 'fade'); };

  return (
    <Screen>
      <StatusBar />
      <PageHeader more="scan" title="Scan" onBack={cancel} />
      <Box x={70} y={150} w={250} h={334} r={22} clip>
        <Img hash={doc} x={0} y={0} w={250} h={334} fit="cover" />
        {!reduceMotion && (
          <motion.div initial={{ y: -120 }} animate={{ y: 360 }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', left: 0, width: 250, height: 90, background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(253,249,200,0.55) 50%, rgba(255,255,255,0) 100%)' }} />
        )}
      </Box>
      <Box x={70} y={516} w={250} h={6} r={3} bg="var(--surface-subtle)" clip>
        <motion.div animate={fill} initial={{ width: 0 }} style={{ height: 6, borderRadius: 3, background: 'var(--action-primary)', transformOrigin: 'left center' }} />
      </Box>
      <motion.p key={stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="t-card" style={{ position: 'absolute', left: 0, top: 546, width: 390, textAlign: 'center' }}>{STAGES[stage]}</motion.p>
      <T x={0} y={578} w={390} s="M14" al="center" c="var(--ink-meta)">{`Step ${stage + 1} of 3`}</T>
      <Button y={747} kind="secondary" label="Cancel" onTap={cancel} />
      <HomeIndicator />
    </Screen>
  );
}
