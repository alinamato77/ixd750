// Prototype shell: the phone only, scaled to fit the window (full-bleed on a phone).
import { useEffect, useState } from 'react';
import { ToastHost } from './components/ui';
import { NavProvider, NavViewport } from './lib/nav';
import { SCREENS } from './screens';
import { StoreProvider, useStore } from './state/store';

function useViewport() {
  const [v, setV] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => { const f = () => setV({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return v;
}

// iPhone 15 Pro-style hardware: titanium frame, Dynamic Island, Action button, volume and side buttons.
const BTN = (side, top, h) => ({ position: 'absolute', [side]: -4, top, width: 4, height: h, borderRadius: side === 'left' ? '3px 0 0 3px' : '0 3px 3px 0', background: 'linear-gradient(90deg, #5d5d62, #8e8e93 50%, #5d5d62)', boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.4)' });

function Phone({ scale, bleed }) {
  const { reduceMotion } = useStore();
  const B = bleed ? 0 : 12; // bezel
  return (
    <div style={{ width: (390 + B * 2) * scale, height: (844 + B * 2) * scale, flex: 'none', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 390 + B * 2, height: 844 + B * 2, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        {!bleed && (
          <>
            <div aria-hidden style={BTN('left', 128, 30)} />
            <div aria-hidden style={BTN('left', 188, 58)} />
            <div aria-hidden style={BTN('left', 260, 58)} />
            <div aria-hidden style={BTN('right', 210, 92)} />
            <div aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: 56, background: '#0b0b0c', boxShadow: '0 30px 80px rgba(0,0,0,0.22), inset 0 0 0 2px #6e6e73, inset 0 0 0 4px #2c2c2e' }} />
          </>
        )}
        <div data-phone data-reduce-motion={reduceMotion || undefined}
          style={{ position: 'absolute', left: B, top: B, width: 390, height: 844, borderRadius: bleed ? 0 : 46, overflow: 'hidden', background: '#fff' }}>
          <NavViewport>
            <ToastHost />
          </NavViewport>
          {!bleed && <div aria-hidden style={{ position: 'absolute', left: 133, top: 11, width: 124, height: 36, borderRadius: 18, background: '#000', zIndex: 200, pointerEvents: 'none' }} />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { w, h } = useViewport();
  const mobile = w <= 520;
  const scale = mobile ? Math.min(w / 390, h / 844) : Math.min(1.05, (h - 48) / 868, (w - 48) / 414);
  return (
    <StoreProvider>
      <NavProvider screens={SCREENS} start="H01">
        <div style={{ minHeight: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: mobile ? 0 : 24, background: mobile ? '#fff' : '#e9e9ec', boxSizing: 'border-box' }}>
          <Phone scale={scale} bleed={mobile} />
        </div>
      </NavProvider>
    </StoreProvider>
  );
}
