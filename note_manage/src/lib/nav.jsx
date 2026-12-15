// Stack navigator with the V6.3 motion system.
//   push   — drill-in (slide left, gentle spring)
//   card   — card → note (grows from the tapped card)
//   rise   — full-screen camera (slides up)
//   fade   — close / back to Home (dissolve 200 ms)
//   sheet / drawer — overlays rendered above the current screen
import { AnimatePresence, motion } from 'framer-motion';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { ROUTES } from '../routes';
import { useStore } from '../state/store';
import { FADE, REDUCED, SPRING } from './motion';

const Nav = createContext(null);
export const useNav = () => useContext(Nav);

const OVERLAYS = new Set(['sheet', 'drawer', 'drawerR']);
// Deep links to overlays: the screen drawn underneath + the overlay kind
export const OVERLAY_BASE = {
  S02: ['H01', 'sheet'], S03: ['H01', 'sheet'], S04: ['H01', 'sheet'], S05: ['H01', 'sheet'], Q01: ['H01', 'sheet'],
  R05: ['R02', 'sheet'], Drawer: ['H01', 'drawer'], More: ['R02', 'drawerR', { ctx: 'note' }],
  FormatText: ['R04', 'sheet'], C01b: ['C01', 'sheet'], FormatColor: ['R04', 'sheet'], Q02D: ['Q02T', 'sheet'], P05: ['P01', 'sheet'],
};
let seq = 0;

export function NavProvider({ screens, start = 'H01', children }) {
  const { toast } = useStore();
  // Deep link: index.html#R11 opens that screen directly
  const linked = typeof location !== 'undefined' && location.hash.slice(1);
  const [stack, setStack] = useState(() => {
    if (OVERLAY_BASE[linked]) { const [b, tr, params] = OVERLAY_BASE[linked]; return [{ id: b, key: seq++, tr: 'none' }, { id: linked, key: seq++, tr, overlay: true, params }]; }
    return [{ id: screens[linked] ? linked : start, key: seq++, tr: 'none' }];
  });
  const [motionCtx, setMotionCtx] = useState({ dir: 1, tr: 'none' });

  const stackRef = useRef(stack);
  stackRef.current = stack;

  const go = useCallback((id, tr = 'push', params = {}) => {
    if (!screens[id]) { console.warn('Missing screen', id); return; }
    if (stackRef.current[stackRef.current.length - 1].id === id) return; // already here (e.g. Bell on R01)
    const overlay = OVERLAYS.has(tr);
    setMotionCtx({ dir: 1, tr });
    setStack((s) => {
      const base = overlay ? s : s.filter((e) => !e.overlay); // leaving an overlay closes it
      return [...base, { id, key: seq++, tr, params, overlay }];
    });
  }, [screens, toast]);

  const back = useCallback(() => {
    setStack((s) => {
      if (s.length < 2) return s;
      setMotionCtx({ dir: -1, tr: s[s.length - 1].tr });
      return s.slice(0, -1);
    });
  }, []);

  /** Pop back to the nearest `id` in the stack (e.g. C05 Cancel → C04 with the crop kept). */
  const backTo = useCallback((id) => {
    setStack((s) => {
      const i = s.map((e) => e.id).lastIndexOf(id);
      if (i < 0 || i === s.length - 1) return s;
      setMotionCtx({ dir: -1, tr: s[s.length - 1].tr });
      return s.slice(0, i + 1);
    });
  }, []);

  /** Close a sub-flow: drop everything from the last `fromId` (inclusive) and show `id` instead (R06 → R09). */
  const replaceFrom = useCallback((fromId, id, tr = 'fade', params = {}) => {
    setMotionCtx({ dir: 1, tr });
    setStack((s) => {
      const i = s.map((e) => e.id).lastIndexOf(fromId);
      const base = i < 0 ? s.slice(0, -1) : s.slice(0, i);
      return [...base, { id, key: seq++, tr, params }];
    });
  }, []);

  /** Replace the top screen (timed transitions such as C05 → C06). */
  const replace = useCallback((id, tr = 'fade', params = {}) => {
    setMotionCtx({ dir: 1, tr });
    setStack((s) => [...s.slice(0, -1), { id, key: seq++, tr, params }]);
  }, []);

  const reset = useCallback((id = 'H01', tr = 'fade') => {
    if (stackRef.current.length === 1 && stackRef.current[0].id === id) return;
    setMotionCtx({ dir: 1, tr });
    setStack([{ id, key: seq++, tr }]);
  }, []);

  /** Follow the route table: route('H01', 'search'). */
  const route = useCallback((from, key, params) => {
    const r = ROUTES[from]?.[key] ?? ROUTES.global[key];
    if (!r) { console.warn('No route', from, key); return; }
    if (r === 'BACK') return back();
    const [to, tr = 'push', mode] = r;
    if (mode === 'reset') return reset(to, tr);
    if (mode === 'backTo') { if (stackRef.current.some((e) => e.id === to)) return backTo(to); return replace(to, tr, params); }
    if (mode === 'replace') return replace(to, tr, params);
    go(to, tr, { ...(r[3] || {}), ...params });
  }, [go, back, backTo, replace, reset]);

  const top = stack[stack.length - 1];
  const prev = stack[stack.length - 2];
  const value = useMemo(() => ({ go, back, backTo, replace, replaceFrom, reset, route, stack, current: top, previous: prev }), [go, back, backTo, replace, replaceFrom, reset, route, stack, top, prev]);

  return <Nav.Provider value={{ ...value, screens, motionCtx }}>{children}</Nav.Provider>;
}

/** Renders the current screen (with its transition) and any overlays above it. */
export function NavViewport({ children }) {
  const { stack, screens, motionCtx } = useNav();
  let baseIdx = stack.length - 1;
  while (baseIdx > 0 && stack[baseIdx].overlay) baseIdx--;
  const base = stack[baseIdx];
  const overlays = stack.slice(baseIdx + 1);
  const Base = screens[base.id];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fff' }}>
      <AnimatePresence initial={false} custom={motionCtx}>
        <ScreenLayer key={base.key} ctx={motionCtx} entry={base}>
          <Base params={base.params || {}} />
        </ScreenLayer>
      </AnimatePresence>
      <AnimatePresence>
        {overlays.map((e) => {
          const O = screens[e.id];
          return <O key={e.key} params={e.params || {}} />;
        })}
      </AnimatePresence>
      {children}
    </div>
  );
}

function ScreenLayer({ entry, ctx, children }) {
  const { reduceMotion } = useStore();
  const origin = entry.params?.origin; // {x, y} of the tapped card, for card → note
  const variants = useMemo(() => buildVariants(reduceMotion, origin), [reduceMotion, origin]);
  return (
    <motion.div
      custom={ctx}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      style={{ position: 'absolute', inset: 0, background: '#fff', transformOrigin: origin ? `${origin.x}px ${origin.y}px` : '50% 50%' }}
    >
      {children}
    </motion.div>
  );
}

function buildVariants(reduced, origin) {
  if (reduced) {
    return {
      enter: { opacity: 0, transition: REDUCED },
      center: { opacity: 1, x: 0, y: 0, scale: 1, transition: REDUCED },
      exit: { opacity: 0, transition: REDUCED },
    };
  }
  return {
    enter: ({ dir, tr }) => {
      if (tr === 'push') return dir > 0 ? { x: 390, zIndex: 2 } : { x: -110, zIndex: 1 };
      if (tr === 'rise') return dir > 0 ? { y: 844, zIndex: 2 } : { zIndex: 1 };
      if (tr === 'card') return dir > 0 ? { scale: 0.6, opacity: 0, zIndex: 2 } : { zIndex: 1 };
      if (tr === 'fade') return { opacity: 0, zIndex: 2 };
      return {};
    },
    center: ({ tr }) => ({
      x: 0, y: 0, scale: 1, opacity: 1,
      transition: tr === 'fade' ? FADE : tr === 'none' ? { duration: 0 } : SPRING.gentle,
    }),
    exit: ({ dir, tr }) => {
      if (tr === 'push') return dir > 0 ? { x: -110, zIndex: 1, transition: SPRING.gentle } : { x: 390, zIndex: 2, transition: SPRING.gentle };
      if (tr === 'rise') return dir > 0 ? { zIndex: 1, transition: { duration: 0.35 } } : { y: 844, zIndex: 2, transition: SPRING.gentle };
      if (tr === 'card') return dir > 0 ? { zIndex: 1, transition: { duration: 0.35 } } : { scale: 0.6, opacity: 0, zIndex: 2, transition: SPRING.gentle };
      if (tr === 'fade') return { opacity: 0, zIndex: 1, transition: FADE };
      return { opacity: 0, transition: { duration: 0 } };
    },
  };
}
