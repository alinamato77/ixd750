// Prototype state: review issues, toasts, preferences. Simulated — no persistence.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const Store = createContext(null);
export const useStore = () => useContext(Store);

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let toastSeq = 0;

export function StoreProvider({ children }) {
  // Preferences / prototype switches
  const [reduceMotion, setReduceMotion] = useState(prefersReduced());
  const [failNextScan, setFailNextScan] = useState(false); // C05 → C09
  const [scanKind, setScanKind] = useState('text'); // C05 → C06 (text) or C07 (table)
  const [blurryNext, setBlurryNext] = useState(false); // shutter → C03
  const [photo, setPhoto] = useState('2df06894'); // the page being scanned

  // Review issues. A word flag and a disputed quantity.
  const [word, setWord] = useState({ status: 'needs', value: 'Iypo', previous: null }); // Reading list · p. 1
  const [quantity, setQuantity] = useState({ status: 'needs', value: null, candidates: ['1', '7'] }); // Order sheet

  // Profile, preferences, quick notes, collaboration
  const [avatar, setAvatar] = useState({ color: '#fff3b0', letter: 'I', custom: false });
  const [language, setLanguage] = useState('Italian');
  const [privacy, setPrivacy] = useState({ askBeforeAI: true, keepOriginals: true, scope: 'This note' });
  const [quickNotes, setQuickNotes] = useState([]); // saved from Q02 / Q05, newest first
  const [checklist, setChecklist] = useState([{ text: 'Return packages', done: false }]);
  const [review, setReview] = useState({ stage: 'needs', assignee: null, suggestion: null, reason: '' }); // Order sheet · Row 2 · Qty
  const [history, setHistory] = useState([]);
  const [long, setLong] = useState([null, null, null]); // Dec 14 scan: confirmed value per flag (null = still flagged)
  const FORMAT0 = { style: 'Body', b: false, i: false, u: false, s: false, list: null, color: '#0a0a0a', paper: 0 };
  const [format, setFormatState] = useState(FORMAT0);
  const setFormat = useCallback((patch) => setFormatState((f) => ({ ...f, ...patch })), []);
  const log = useCallback((text) => setHistory((h) => [...h, { text, time: new Date() }]), []);

  // Per-screen UI memory (scroll position, selected field) so Back restores it
  const memory = useRef({});
  const remember = useCallback((screen, data) => { memory.current[screen] = { ...memory.current[screen], ...data }; }, []);
  const recall = useCallback((screen) => memory.current[screen] || {}, []);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});
  const dismiss = useCallback((id) => { clearTimeout(timers.current[id]); setToasts((t) => t.filter((x) => x.id !== id)); }, []);
  const toast = useCallback((text, { action, duration = 3000 } = {}) => {
    const id = ++toastSeq;
    setToasts([{ id, text, action }]); // one at a time
    timers.current[id] = setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const resolveWord = useCallback((value) => setWord((w) => ({ status: 'resolved', value, previous: w.value })), []);
  const undoWord = useCallback(() => setWord((w) => ({ status: 'needs', value: w.previous || 'Iypo', previous: null })), []);
  const resolveQuantity = useCallback((value) => setQuantity((q) => ({ ...q, status: 'resolved', value })), []);
  const undoQuantity = useCallback(() => setQuantity((q) => ({ ...q, status: 'needs', value: null })), []);
  const keepQuantityUnresolved = useCallback(() => setQuantity((q) => ({ ...q, status: 'needs', value: null })), []);

  // Owner count = distinct unresolved notes
  const unresolved = (word.status === 'needs' ? 1 : 0) + (quantity.status === 'needs' ? 1 : 0);

  const value = useMemo(() => ({
    photo, setPhoto, reduceMotion, setReduceMotion, failNextScan, setFailNextScan, scanKind, setScanKind, blurryNext, setBlurryNext,
    reset: () => { setWord({ status: 'needs', value: 'Iypo', previous: null }); setLong([null, null, null]); setQuantity({ status: 'needs', value: null, candidates: ['1', '7'] }); memory.current = {}; setReview({ stage: 'needs', assignee: null, suggestion: null, reason: '' }); setQuickNotes([]); setChecklist([{ text: 'Return packages', done: false }]); setHistory([]); setFormatState(FORMAT0); },
    avatar, setAvatar, language, setLanguage, privacy, setPrivacy, quickNotes, setQuickNotes, checklist, setChecklist, review, setReview, history, log, format, setFormat, long, setLong,
    word, resolveWord, undoWord, quantity, resolveQuantity, undoQuantity, keepQuantityUnresolved, unresolved,
    toasts, toast, dismiss, remember, recall,
  }), [photo, long, format, setFormat, avatar, language, privacy, quickNotes, checklist, review, history, log, reduceMotion, failNextScan, scanKind, blurryNext, word, quantity, unresolved, toasts, toast, dismiss, remember, recall, resolveWord, undoWord, resolveQuantity, undoQuantity, keepQuantityUnresolved]);

  return <Store.Provider value={value}>{children}</Store.Provider>;
}
