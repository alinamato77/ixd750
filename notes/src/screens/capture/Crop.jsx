// C04 — Adjust crop (drag the corner handles; Rotate / Reset). The crop is kept if C05 is cancelled.
import { useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator } from '../../components/chrome';
import { Box, Img, T, Tap } from '../../components/primitives';
import { Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';
import { CameraHeader } from './Camera';

const DEFAULT = { l: 40, t: 18, r: 326, b: 448, rot: 0 };
const VF = { w: 366, h: 489 };
const MINW = VF.w * 0.3, MINH = VF.h * 0.3; // keep the crop at least 30 % of the image
const SNAP = 12; // snap to the detected page edge within 12 px
const snap = (v, edge) => (Math.abs(v - edge) <= SNAP ? edge : v);

export default function Crop() {
  const { route } = useNav();
  const { recall, remember, scanKind, photo } = useStore();
  const [loupe, setLoupe] = useState(null);
  const doc = scanKind === 'table' ? IMAGES.orderSheet : photo || IMAGES.italianVerbs;
  const [c, setC] = useState(recall('C04').crop || DEFAULT);
  const save = (n) => { setC(n); remember('C04', { crop: n }); };
  const drag = useRef(null);

  const start = (corner) => (e) => {
    e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const k = e.currentTarget.closest('[data-phone]').getBoundingClientRect().width / 390;
    drag.current = { corner, x: e.clientX, y: e.clientY, c, k };
    setLoupe(corner);
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const dx = (e.clientX - d.x) / d.k, dy = (e.clientY - d.y) / d.k;
    const n = { ...d.c };
    if (d.corner.includes('l')) n.l = snap(Math.min(d.c.r - MINW, Math.max(0, d.c.l + dx)), DEFAULT.l);
    if (d.corner.includes('r')) n.r = snap(Math.max(d.c.l + MINW, Math.min(VF.w, d.c.r + dx)), DEFAULT.r);
    if (d.corner.includes('t')) n.t = snap(Math.min(d.c.b - MINH, Math.max(0, d.c.t + dy)), DEFAULT.t);
    if (d.corner.includes('b')) n.b = snap(Math.max(d.c.t + MINH, Math.min(VF.h, d.c.b + dy)), DEFAULT.b);
    save(n);
  };
  const end = () => { drag.current = null; setLoupe(null); };
  const changed = c.l !== DEFAULT.l || c.t !== DEFAULT.t || c.r !== DEFAULT.r || c.b !== DEFAULT.b || c.rot % 360 !== 0;
  const lp = loupe && { x: loupe.includes('l') ? c.l : c.r, y: loupe.includes('t') ? c.t : c.b };
  const dim = 'rgba(10,10,10,0.55)';

  return (
    <Screen bg="#0a0a0a">
      <CameraHeader title="Adjust crop" onClose={() => route('C04', 'close')} />
      <div onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        style={{ position: 'absolute', left: 12, top: 103, width: VF.w, height: VF.h, borderRadius: 28, background: '#2a2a2a', overflow: 'hidden', touchAction: 'none' }}>
        <div style={{ position: 'absolute', left: 0, top: -20, width: VF.w, height: VF.h, transform: `rotate(${c.rot}deg) scale(${c.rot % 180 ? VF.w / VF.h : 1})`, transition: 'transform .25s ease-out' }}>
          <Img hash={doc} x={0} y={0} w={VF.w} h={VF.h} fit="cover" />
        </div>
        {/* Outside the crop */}
        <Box x={0} y={0} w={VF.w} h={c.t} bg={dim} />
        <Box x={0} y={c.b} w={VF.w} h={VF.h - c.b} bg={dim} />
        <Box x={0} y={c.t} w={c.l} h={c.b - c.t} bg={dim} />
        <Box x={c.r} y={c.t} w={VF.w - c.r} h={c.b - c.t} bg={dim} />
        <Box x={c.l} y={c.t} w={c.r - c.l} h={c.b - c.t} style={{ border: '2px solid #fff' }} />
        {[['tl', c.l, c.t], ['tr', c.r, c.t], ['bl', c.l, c.b], ['br', c.r, c.b]].map(([k, x, y]) => (
          <div key={k} onPointerDown={start(k)} role="slider" aria-label={`Crop corner ${k}`}
            style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, cursor: 'grab', touchAction: 'none' }}>
            <Box x={13} y={13} w={18} h={18} r={9} bg="#fff" />
          </div>
        ))}
        {lp && (
          <div style={{ position: 'absolute', left: Math.min(VF.w - 96, Math.max(0, lp.x - 48)), top: lp.y > 140 ? lp.y - 130 : lp.y + 34, width: 96, height: 96, borderRadius: 48, overflow: 'hidden', boxShadow: '0 0 0 3px #fff, 0 6px 18px rgba(0,0,0,0.4)', pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: 48 - lp.x * 2, top: 48 - (lp.y + 20) * 2, width: VF.w * 2, height: VF.h * 2, transform: `rotate(${c.rot}deg)`, transformOrigin: `${VF.w}px ${VF.h - 40}px` }}>
              <Img hash={doc} x={0} y={0} w={VF.w * 2} h={VF.h * 2} fit="cover" />
            </div>
            <Box x={46} y={38} w={4} h={20} r={2} bg="#75c0e0" /><Box x={38} y={46} w={20} h={4} r={2} bg="#75c0e0" />
          </div>
        )}
      </div>
      <Tap x={20} y={612} w={171} h={50} r={25} fx="darken" tone="dark" label="Rotate" onTap={() => save({ ...c, rot: c.rot + 90 })} style={{ background: '#2a2a2a' }}>
        <T x={0} y={15} w={171} s="B15" al="center" c="#fff">Rotate</T>
      </Tap>
      <Tap x={199} y={612} w={171} h={50} r={25} fx="darken" tone="dark" label="Reset" disabled={!changed} onTap={() => save({ ...DEFAULT, rot: c.rot - (c.rot % 360) })} style={{ background: '#2a2a2a', opacity: changed ? 1 : 0.4, transition: 'opacity .2s' }}>
        <T x={0} y={15} w={171} s="B15" al="center" c="#fff">Reset</T>
      </Tap>
      <Tap x={20} y={747} w={350} h={50} r={25} fx="darken" label="Continue" onTap={() => route('C04', 'continue')} style={{ background: '#fff' }}>
        <T x={0} y={15} w={350} s="B15" al="center" c="var(--ink-strong)">Continue</T>
      </Tap>
      <HomeIndicator dark />
    </Screen>
  );
}
