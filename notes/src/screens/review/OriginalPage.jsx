// R03 — Original page viewer: pinch / double-tap / zoom pill zoom the scan and keep the matching region highlighted.
// R03b — Source unavailable: copy text as unverified or attach a source. Never invent a link.
import { useRef, useState } from 'react';
import { IMAGES } from '../../assets';
import { HomeIndicator, PageHeader, StatusBar } from '../../components/chrome';
import { Box, Img, T, Tap } from '../../components/primitives';
import { Button, Screen } from '../../components/ui';
import { useNav } from '../../lib/nav';
import { useStore } from '../../state/store';

const VIEW = { w: 350, h: 440 };
const PAGE = { w: 350, h: 467.2 }; // page at scale 1 (Figma shows it at 125 %)
const REGION = { x: 243.2, y: 108.8, w: 65.6, h: 36.8 }; // "Typo" in page coordinates
const clampScale = (s) => Math.min(3, Math.max(1, s));

function Viewer() {
  const { recall, remember } = useStore();
  const saved = recall('R03').view;
  const [v, setV] = useState(saved || { s: 1.25, x: -40, y: -70 });
  const set = (nv) => { const c = clampView(nv); setV(c); remember('R03', { view: c }); };
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  const lastTap = useRef(0);

  function clampView({ s, x, y }) {
    const w = PAGE.w * s, h = PAGE.h * s;
    return { s, x: Math.min(0, Math.max(VIEW.w - w, x)), y: Math.min(0, Math.max(VIEW.h - h, y)) };
  }
  // Zoom around a point (viewer coords), keeping that point still
  const zoomAt = (ns, px, py) => { ns = clampScale(ns); const k = ns / v.s; set({ s: ns, x: px - (px - v.x) * k, y: py - (py - v.y) * k }); };
  // Zoom keeping the matching region centred
  const zoomRegion = (ns) => { ns = clampScale(ns); const cx = REGION.x + REGION.w / 2, cy = REGION.y + REGION.h / 2; set({ s: ns, x: VIEW.w / 2 - cx * ns, y: VIEW.h / 2 - cy * ns }); };

  const local = (e) => { const r = e.currentTarget.getBoundingClientRect(); const k = r.width / VIEW.w; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()]; pinch.current = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: v.s, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }
    const now = Date.now();
    if (pointers.current.size === 1 && now - lastTap.current < 280) { zoomRegion(v.s < 2 ? 2.5 : 1.25); lastTap.current = 0; } else lastTap.current = now;
  };
  const move = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    const prev = pointers.current.get(e.pointerId); const p = local(e);
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomAt(pinch.current.s * (d / pinch.current.d), pinch.current.c[0], pinch.current.c[1]);
    } else if (pointers.current.size === 1) set({ ...v, x: v.x + p[0] - prev[0], y: v.y + p[1] - prev[1] });
  };
  const up = (e) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; };
  const wheel = (e) => { if (!e.ctrlKey) return; e.preventDefault(); const [px, py] = local(e); zoomAt(v.s * (1 - e.deltaY * 0.01), px, py); };

  return (
    <>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}
        style={{ position: 'absolute', left: 20, top: 192, width: VIEW.w, height: VIEW.h, borderRadius: 22, background: '#eee', overflow: 'hidden', touchAction: 'none', cursor: 'grab' }}>
        <Img hash={IMAGES.italianVerbs} x={v.x} y={v.y} w={PAGE.w * v.s} h={PAGE.h * v.s} fit="cover" style={{ transition: pointers.current.size ? 'none' : 'all .25s cubic-bezier(.2,.8,.2,1)' }} />
        <div aria-label="Matching region" style={{ position: 'absolute', left: v.x + REGION.x * v.s, top: v.y + REGION.y * v.s, width: REGION.w * v.s, height: REGION.h * v.s, border: '2px dashed var(--warning-wave)', borderRadius: 10, transition: pointers.current.size ? 'none' : 'all .25s cubic-bezier(.2,.8,.2,1)', pointerEvents: 'none' }} />
      </div>
      <Box x={262} y={580} w={96} h={40} r={20} bg="#fff" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.12)', zIndex: 2 }}>
        <Tap x={0} y={0} w={47} h={40} r={20} fx="overlay" label="Zoom out" onTap={() => zoomRegion(v.s - 0.5)}><T x={16} y={8} s="B18" c="var(--ink-strong)">−</T></Tap>
        <Box x={47} y={10} w={1} h={20} bg="rgba(10,10,10,0.12)" />
        <Tap x={48} y={0} w={48} h={40} r={20} fx="overlay" label="Zoom in" onTap={() => zoomRegion(v.s + 0.5)}><T x={18} y={8} s="B18" c="var(--ink-strong)">+</T></Tap>
      </Box>
    </>
  );
}

export function OriginalPage() {
  const { route } = useNav();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Sources" pageTitle="Page 1" subtitle="Reading list  ·  Dec 12" />
      <Viewer />
      <T x={20} y={652} s="B12" c="var(--ink-label)">PAGES</T>
      <Img hash={IMAGES.italianVerbs} x={20} y={674} w={48} h={62} fit="cover" r={8} style={{ outline: '2px solid var(--ink-strong)', outlineOffset: 0 }} />
      <T x={80} y={697} s="M14" c="var(--ink-secondary)">1 source</T>
      <Button y={760} label="Compare field" onTap={() => route('R03', 'compareField')} />
      <HomeIndicator />
    </Screen>
  );
}

export function SourceUnavailable() {
  const { route } = useNav();
  return (
    <Screen>
      <StatusBar />
      <PageHeader title="Sources" pageTitle="Page 1" subtitle="Reading list  ·  Dec 12" />
      <Box x={95} y={220} w={200} h={200}>
        <Img hash={IMAGES.character} x={0} y={33.3} w={166.7} h={166.7} fit="cover" blend="multiply" />
        <Img hash={IMAGES.signWarning} x={101} y={6.1} w={91.7} h={91.7} style={{ transform: 'rotate(8deg)' }} />
      </Box>
      <T x={20} y={440} w={350} s="K19" al="center" c="var(--ink-strong)">Source unavailable</T>
      <T x={20} y={474} w={350} s="M15" al="center" c="#393939">The original image was not kept.</T>
      <Button y={686} kind="secondary" label="Copy text · unverified" onTap={() => route('R03b', 'copyUnverified', { unverified: true })} />
      <Button y={747} label="Attach a source" onTap={() => route('R03b', 'attachSource')} />
      <HomeIndicator />
    </Screen>
  );
}
