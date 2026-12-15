/* Lucky Malatang — game logic. Plain JS, no build step. */
(() => {
  'use strict';

  const D = window.LM_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = list => Object.fromEntries(list.map(x => [x.id, x]));
  const ING = byId(D.ingredients), BROTH = byId(D.broth), TEA = byId(D.tea), FRUIT = byId(D.fruit);
  const clone = o => JSON.parse(JSON.stringify(o));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduceMotion ? Math.min(ms, 60) : ms));

  const GROUPS = [
    ['meat', 'Meat & Egg'], ['seafood', 'Seafood'], ['balls', 'Balls'], ['tofu', 'Tofu'],
    ['mushrooms', 'Mushrooms'], ['vegetables', 'Vegetables'], ['staples', 'Noodles & Rice'], ['seasonings', 'Seasonings']
  ];
  const TABS = [['broth', 'Broth'], ['ingredients', 'Ingredients'], ['spice', 'Spice'], ['fruit', 'Fruit'], ['tea', 'Tea'], ['bowl', 'Bowl']];
  const MAX_PIECES = 40, MAX_EACH = 9, BITES = 5, NAME_MAX = 24;
  const graphemes = s => (window.Intl && Intl.Segmenter) ? [...new Intl.Segmenter().segment(s)].length : [...s].length;

  /* ---------- State ---------- */
  const defaultBuild = () => ({ broth: 'beef-bone', heat: 1, bowl: 'coral', tea: 'jasmine', fruit: [], pieces: [] });
  const state = {
    build: defaultBuild(),
    history: [],
    name: '',
    order: null,        // snapshot taken at "That's me!"
    meal: null,         // { pieces, total, bites, teaLevel, fruit }
    wrapper: 'sealed',  // sealed → tearing → opened
    cookie: 'whole',    // whole → cracked
    fortuneId: null,
    sound: true,
    tab: 'ingredients',
    scroll: {}
  };
  let uidSeq = 1;

  /* ---------- Bowl geometry (shared 500 × 310 system; mouth centre 250,137, radius 216 × 87) ---------- */
  const CX = 250, CY = 137, RX = 216, RY = 87;
  const SLOTS = Array.from({ length: MAX_PIECES }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / MAX_PIECES), t = i * 2.399963;
    return { x: CX + Math.cos(t) * r * RX * 0.84, y: CY - 2 + Math.sin(t) * r * RY * 0.74 };
  });
  const hash = n => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const SIZE = { staples: 36, seasonings: 17, vegetables: 27, mushrooms: 26, meat: 26, seafood: 26, balls: 23, tofu: 24 };

  function freeSlot(pieces) {
    for (const s of SLOTS) if (!pieces.some(p => Math.hypot(p.x - s.x, (p.y - s.y) * 2) < 40)) return s;
    return SLOTS[pieces.length % SLOTS.length];
  }
  function clampToMouth(x, y) {
    const ax = RX * 0.82, ay = RY * 0.78;
    let dx = (x - CX) / ax, dy = (y - CY) / ay;
    const d = Math.hypot(dx, dy);
    if (d > 1) { dx /= d; dy /= d; }
    return { x: CX + dx * ax, y: CY + dy * ay };
  }
  function pieceZ(p) {
    const g = ING[p.id].group;
    if (g === 'staples') return 2 + Math.round(p.y / 10);       // noodles sit underneath
    if (g === 'seasonings') return 400 + Math.round(p.y);       // garnish on top
    return 50 + Math.round(p.y);                                // nearer = in front
  }
  function makePiece(id, pieces) {
    const uid = uidSeq++;
    const s = freeSlot(pieces);
    const c = clampToMouth(s.x + (hash(uid) - .5) * 14, s.y + (hash(uid + 9) - .5) * 8);
    return { uid, id, x: +c.x.toFixed(1), y: +c.y.toFixed(1), r: Math.round((hash(uid + 3) - .5) * 26) };
  }

  /* ---------- Rendering: BowlCanvas ---------- */
  function renderBowl(el, o) {
    el.innerHTML = '';
    const add = (cls, src) => { const i = new Image(); i.className = cls; i.src = src; i.alt = ''; i.draggable = false; el.append(i); return i; };
    add('bowl-layer back', `assets/bowl/${o.bowl}-back.png`);
    const broth = add('bowl-layer broth', BROTH[o.broth].img);
    broth.style.opacity = o.brothLeft ?? 1;
    const oil = document.createElement('div');
    oil.className = 'oil'; oil.style.opacity = o.brothLeft ?? 1;
    oilDots(oil, o.heat, BROTH[o.broth].dry);
    el.append(oil);
    const layer = document.createElement('div');
    layer.className = 'pieces';
    for (const p of o.pieces) layer.append(pieceEl(p, o.interactive, o.fresh === p.uid));
    el.append(layer);
    add('bowl-layer front', `assets/bowl/${o.bowl}-front.png`);
    if (o.steam) add('steam', 'assets/props/steam.png');
    return layer;
  }
  function pieceEl(p, interactive, fresh) {
    const it = ING[p.id];
    const i = new Image();
    i.src = it.img; i.draggable = false; i.className = 'piece' + (fresh ? ' drop' : '');
    i.alt = interactive ? `${it.name} in the bowl` : '';
    i.dataset.uid = p.uid;
    i.style.cssText = `left:${p.x / 5}%;top:${p.y / 3.1}%;width:${SIZE[it.group] || 20}%;z-index:${pieceZ(p)};--r:${p.r}deg`;
    if (interactive) i.tabIndex = 0;
    return i;
  }
  function oilDots(el, heat, dry) {
    const n = [0, 5, 10, 16, 24][heat] || 0;
    for (let k = 0; k < n; k++) {
      const t = k * 2.399963 + 0.7, r = Math.sqrt((k + 0.5) / 24) * 0.92;
      const x = CX + Math.cos(t) * r * RX * 0.88, y = CY + 2 + Math.sin(t) * r * (dry ? 52 : RY * 0.84);
      const d = document.createElement('i');
      d.style.cssText = `left:${x / 5}%;top:${y / 3.1}%;width:${(5 + hash(k + 3) * 7) / 5}%`;
      el.append(d);
    }
  }

  /* ---------- Sound (tiny WebAudio blips, no files) ---------- */
  let actx = null;
  function tone(f1, f2, dur = .12, type = 'sine', vol = .08) {
    if (!state.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + .02);
    } catch (_) { /* audio unavailable */ }
  }
  const sfx = {
    add: () => tone(520, 880, .11),
    remove: () => tone(600, 300, .12),
    select: () => tone(700, 760, .08, 'triangle', .06),
    bite: () => { tone(300, 180, .09, 'square', .03); setTimeout(() => tone(260, 160, .08, 'square', .025), 90); },
    sip: () => tone(240, 520, .25, 'sine', .05),
    tear: () => tone(1400, 500, .2, 'sawtooth', .025),
    crack: () => { tone(900, 200, .08, 'square', .05); setTimeout(() => tone(700, 150, .1, 'square', .04), 70); },
    chime: () => { tone(880, 880, .3, 'sine', .06); setTimeout(() => tone(1320, 1320, .45, 'sine', .05), 140); }
  };

  /* ---------- Feedback ---------- */
  const announcer = $('#announcer');
  function announce(msg) { announcer.textContent = ''; requestAnimationFrame(() => { announcer.textContent = msg; }); }
  let toastTimer;
  function toast(msg, action) {
    const t = $('#toast'), btn = $('#toast-action');
    $('#toast-text').textContent = msg;
    btn.hidden = !action;
    btn.onclick = null;
    if (action) { btn.textContent = action.label; btn.onclick = () => { t.hidden = true; action.run(); }; }
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, action ? 6000 : 3200);
  }

  /* ---------- Scenes ---------- */
  function show(scene) {
    $$('.scene').forEach(s => { s.hidden = s.dataset.scene !== scene; });
    const h = $(`.scene[data-scene="${scene}"] h1`);
    if (h) h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function syncSound() {
    $$('.sound-toggle').forEach(b => {
      b.setAttribute('aria-pressed', String(state.sound));
      b.setAttribute('aria-label', state.sound ? 'Sound on' : 'Sound off');
      b.querySelector('img').src = `assets/ui/${state.sound ? 'sound' : 'mute'}.png`;
    });
  }
  $$('.sound-toggle').forEach(b => b.addEventListener('click', () => {
    state.sound = !state.sound; syncSound(); sfx.select();
  }));

  /* ---------- 1 · Shop ---------- */
  function renderShop() {
    $('#start-btn').textContent = state.build.pieces.length ? 'Continue my bowl' : 'Build Malatang';
  }
  $('#start-btn').addEventListener('click', () => { sfx.select(); openBuilder(); });

  /* ---------- 2 · Builder ---------- */
  function openBuilder() {
    show('build');
    renderTabs();
    renderShelf();
    renderBuild();
  }
  $('#back-shop').addEventListener('click', () => {
    renderShop();
    show('shop');
    if (state.build.pieces.length) toast('Your bowl is saved. Pick it up any time.');
  });

  function commit(mutate, fresh) {
    const before = clone(state.build);
    mutate(state.build);
    if (JSON.stringify(before) === JSON.stringify(state.build)) return false;
    state.history.push(before);
    if (state.history.length > 80) state.history.shift();
    renderBuild(fresh);
    return true;
  }

  function countOf(id) { return state.build.pieces.filter(p => p.id === id).length; }

  function addIngredient(id) {
    const b = state.build;
    if (b.pieces.length >= MAX_PIECES) { toast('Your bowl is full! Remove something to make room.'); return; }
    if (countOf(id) >= MAX_EACH) { toast(`That’s plenty of ${ING[id].name.toLowerCase()}.`); return; }
    const piece = makePiece(id, b.pieces);
    commit(bb => bb.pieces.push(piece), piece.uid);
    sfx.add();
    announce(`Added ${ING[id].name}. ${countOf(id)} in the bowl.`);
  }
  function removeIngredient(id) {
    const idx = state.build.pieces.map(p => p.id).lastIndexOf(id);
    if (idx < 0) return;
    commit(bb => bb.pieces.splice(idx, 1));
    sfx.remove();
    announce(`Removed one ${ING[id].name}. ${countOf(id)} left.`);
  }

  function renderBuild(fresh) {
    const b = state.build;
    renderBowl($('#build-bowl'), { ...b, interactive: true, fresh, steam: true });

    // summary chips
    const sum = $('#summary');
    sum.innerHTML = '';
    const chip = (text, img) => {
      const li = document.createElement('li');
      if (img) { const i = new Image(); i.src = img; i.alt = ''; li.append(i); }
      li.append(text); sum.append(li);
    };
    chip(BROTH[b.broth].name);
    chip(D.heat[b.heat].name, D.heat[b.heat].img);
    chip(`${b.pieces.length} ${b.pieces.length === 1 ? 'item' : 'items'}`);

    // sides
    const tea = $('#side-tea');
    tea.innerHTML = '';
    if (b.tea) {
      const i = new Image(); i.src = TEA[b.tea].img; i.alt = '';
      const c = document.createElement('figcaption'); c.textContent = TEA[b.tea].name;
      tea.append(i, c);
    }
    const fr = $('#side-fruit');
    fr.innerHTML = '';
    fr.append(miniPlate(b.fruit));
    const fc = document.createElement('figcaption');
    fc.textContent = b.fruit.length ? b.fruit.map(f => FRUIT[f].name).join(', ') : 'Empty fruit plate';
    fr.append(fc);

    // footer
    $('#undo-btn').disabled = !state.history.length;
    const ok = b.pieces.length > 0;
    $('#order-btn').disabled = !ok;
    $('#order-hint').textContent = ok ? '' : 'Add at least one ingredient to order.';

    updateShelfState();
  }

  function miniPlate(fruit) {
    const wrap = document.createElement('div');
    wrap.className = 'mini-plate';
    const plate = new Image(); plate.src = 'assets/props/fruit-plate.png'; plate.alt = '';
    wrap.append(plate);
    fruitPositions(fruit.length).forEach(([x, y], k) => {
      const i = new Image(); i.src = FRUIT[fruit[k]].img; i.alt = ''; i.className = 'mini-fruit';
      i.style.cssText = `left:${x - 15}%;top:${y - 40}%`;
      wrap.append(i);
    });
    return wrap;
  }
  function fruitPositions(n) {
    const pts = [[50, 44], [30, 40], [70, 40], [40, 58], [62, 60], [50, 30]];
    return pts.slice(0, n);
  }

  /* Drag pieces inside the bowl (pointer events cover mouse and touch) */
  const buildBowl = $('#build-bowl');
  buildBowl.addEventListener('pointerdown', e => {
    const el = e.target.closest('.piece');
    if (!el) return;
    e.preventDefault();
    const p = state.build.pieces.find(q => String(q.uid) === el.dataset.uid);
    if (!p) return;
    const before = clone(state.build);
    const rect = buildBowl.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    let moved = false;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    el.style.zIndex = 899;
    const move = ev => {
      const dx = (ev.clientX - start.x) / rect.width * 500, dy = (ev.clientY - start.y) / rect.height * 310;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      const c = clampToMouth(start.px + dx, start.py + dy);
      p.x = +c.x.toFixed(1); p.y = +c.y.toFixed(1);
      el.style.left = p.x / 5 + '%'; el.style.top = p.y / 3.1 + '%';
    };
    const end = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', end);
      el.removeEventListener('pointercancel', end);
      el.classList.remove('dragging');
      el.style.zIndex = pieceZ(p);
      if (moved) { state.history.push(before); $('#undo-btn').disabled = false; }
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });
  // Keyboard alternative to dragging: arrow keys nudge the focused piece
  buildBowl.addEventListener('keydown', e => {
    const el = e.target.closest('.piece');
    const dir = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!el || !dir) return;
    e.preventDefault();
    const uid = el.dataset.uid;
    commit(b => {
      const p = b.pieces.find(q => String(q.uid) === uid);
      const c = clampToMouth(p.x + dir[0], p.y + dir[1]);
      p.x = +c.x.toFixed(1); p.y = +c.y.toFixed(1);
    });
    const again = buildBowl.querySelector(`.piece[data-uid="${uid}"]`);
    if (again) again.focus();
  });

  $('#undo-btn').addEventListener('click', () => {
    if (!state.history.length) return;
    state.build = state.history.pop();
    renderBuild();
    sfx.remove();
    announce('Undone.');
  });
  $('#reset-btn').addEventListener('click', () => {
    // commit() compares against state.build after the callback, so replacing it works
    if (!commit(() => { state.build = defaultBuild(); })) { toast('Your bowl is already at a fresh start.'); return; }
    sfx.remove();
    toast('Bowl reset to a fresh start.', { label: 'Undo', run: () => $('#undo-btn').click() });
  });

  /* CategoryTabs */
  function renderTabs() {
    const tabs = $('#tabs');
    tabs.innerHTML = '';
    TABS.forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.role = 'tab'; b.id = 'tab-' + id;
      b.textContent = label;
      b.setAttribute('aria-selected', String(state.tab === id));
      b.setAttribute('aria-controls', 'shelf');
      b.tabIndex = state.tab === id ? 0 : -1;
      b.addEventListener('click', () => selectTab(id));
      tabs.append(b);
    });
    $('#shelf').setAttribute('aria-labelledby', 'tab-' + state.tab);
  }
  $('#tabs').addEventListener('keydown', e => {
    const i = TABS.findIndex(t => t[0] === state.tab);
    const n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    const next = TABS[(i + n + TABS.length) % TABS.length][0];
    selectTab(next);
    $('#tab-' + next).focus();
  });
  function selectTab(id) {
    if (id === state.tab) return;
    state.scroll[state.tab] = $('#shelf').scrollTop;
    state.tab = id;
    renderTabs();
    renderShelf();
    sfx.select();
  }

  function option({ img, name, sub, pressed, onClick, imgClass = 'opt-img', label }) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'option';
    b.setAttribute('aria-pressed', String(!!pressed));
    if (label) b.setAttribute('aria-label', label);
    if (img) { const i = new Image(); i.src = img; i.alt = ''; i.className = imgClass; b.append(i); }
    const t = document.createElement('span');
    const n = document.createElement('span'); n.className = 'opt-name'; n.textContent = name; t.append(n);
    if (sub) { const s = document.createElement('span'); s.className = 'opt-sub'; s.textContent = sub; t.append(document.createElement('br'), s); }
    b.append(t);
    const ck = new Image(); ck.src = 'assets/ui/check.png'; ck.alt = ''; ck.className = 'opt-check'; b.append(ck);
    b.addEventListener('click', onClick);
    return b;
  }
  const note = text => { const p = document.createElement('p'); p.className = 'shelf-note'; p.textContent = text; return p; };
  const grid = () => { const g = document.createElement('div'); g.className = 'grid'; return g; };

  function renderShelf() {
    const shelf = $('#shelf');
    shelf.innerHTML = '';
    const b = state.build;

    if (state.tab === 'broth') {
      shelf.append(note('Pick a soup base. Your ingredients stay put when you switch.'));
      const g = grid();
      D.broth.forEach(br => g.append(option({
        img: br.img, name: br.name, sub: br.dry ? 'No soup, saucy dry mix' : (br.status === 'custom' ? 'Game special' : ''),
        pressed: b.broth === br.id,
        onClick: () => { if (commit(x => { x.broth = br.id; })) { sfx.select(); announce(`${br.name} selected.`); } }
      })));
      g.dataset.kind = 'broth';
      shelf.append(g);
    }

    if (state.tab === 'ingredients') {
      const chips = document.createElement('nav');
      chips.className = 'chips'; chips.setAttribute('aria-label', 'Jump to a category');
      GROUPS.forEach(([gid, label]) => {
        const c = document.createElement('button');
        c.type = 'button'; c.className = 'chip'; c.textContent = label;
        c.addEventListener('click', () => {
          const h = document.getElementById('grp-' + gid);
          h.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
          h.focus({ preventScroll: true });
        });
        chips.append(c);
      });
      shelf.append(chips);
      GROUPS.forEach(([gid, label]) => {
        const h = document.createElement('h3');
        h.className = 'group-title'; h.id = 'grp-' + gid; h.textContent = label; h.tabIndex = -1;
        const g = grid();
        D.ingredients.filter(i => i.group === gid).forEach(it => g.append(ingredientCard(it)));
        shelf.append(h, g);
      });
    }

    if (state.tab === 'spice') {
      shelf.append(note('Spice is a game setting shown as chili oil in the bowl. Some broths are naturally spicy, so “No heat” is about this game, not a restaurant promise.'));
      const list = document.createElement('div'); list.className = 'options-list';
      D.heat.forEach(h => list.append(option({
        img: h.img, name: h.name, pressed: b.heat === h.level,
        onClick: () => { if (commit(x => { x.heat = h.level; })) { sfx.select(); announce(`Spice: ${h.name}.`); } }
      })));
      shelf.append(list);
    }

    if (state.tab === 'fruit') {
      shelf.append(note('Fresh fruit comes on its own little side plate, never in the soup. A game extra, choose any.'));
      const g = grid();
      D.fruit.forEach(f => g.append(option({
        img: f.img, name: f.name, pressed: b.fruit.includes(f.id),
        onClick: () => {
          commit(x => { x.fruit = x.fruit.includes(f.id) ? x.fruit.filter(y => y !== f.id) : [...x.fruit, f.id]; });
          sfx.select();
          announce(`${f.name} ${state.build.fruit.includes(f.id) ? 'added to' : 'removed from'} the fruit plate.`);
        }
      })));
      shelf.append(g);
      const clear = document.createElement('button');
      clear.type = 'button'; clear.className = 'text-btn'; clear.textContent = 'Leave the plate empty';
      clear.addEventListener('click', () => { if (commit(x => { x.fruit = []; })) announce('Fruit plate cleared.'); });
      shelf.append(clear);
    }

    if (state.tab === 'tea') {
      shelf.append(note('A warm cup to go with your bowl.'));
      const g = grid();
      D.tea.forEach(t => g.append(option({
        img: t.img, name: t.name, pressed: b.tea === t.id,
        onClick: () => { if (commit(x => { x.tea = t.id; })) { sfx.select(); announce(`${t.name} selected.`); } }
      })));
      g.append(option({
        img: 'assets/tea/cup.png', name: 'No tea', pressed: !b.tea,
        onClick: () => { if (commit(x => { x.tea = null; })) announce('No tea.'); }
      }));
      shelf.append(g);
    }

    if (state.tab === 'bowl') {
      shelf.append(note('Choose a bowl pattern. Everything inside stays the same.'));
      const g = grid();
      D.bowls.forEach(bw => g.append(option({
        img: `assets/bowl/${bw.id}.png`, name: bw.name, pressed: b.bowl === bw.id,
        onClick: () => { if (commit(x => { x.bowl = bw.id; })) { sfx.select(); announce(`${bw.name} bowl.`); } }
      })));
      shelf.append(g);
    }

    shelf.scrollTop = state.scroll[state.tab] || 0;
  }

  /* IngredientCard: tap card to add one, minus to remove one */
  function ingredientCard(it) {
    const card = document.createElement('div');
    card.className = 'card'; card.dataset.id = it.id; card.dataset.count = '0';
    const add = document.createElement('button');
    add.type = 'button'; add.className = 'card-add';
    const img = new Image(); img.src = it.img; img.alt = ''; img.loading = 'lazy';
    const name = document.createElement('span'); name.textContent = it.name;
    add.append(img, name);
    if (it.status === 'custom') { const t = document.createElement('span'); t.className = 'tag'; t.textContent = 'Game extra'; add.append(t); }
    add.addEventListener('click', () => addIngredient(it.id));
    const badge = document.createElement('span'); badge.className = 'badge';
    const ck = new Image(); ck.src = 'assets/ui/check.png'; ck.alt = '';
    const num = document.createElement('span');
    badge.append(ck, num);
    const minus = document.createElement('button');
    minus.type = 'button'; minus.className = 'card-minus';
    minus.setAttribute('aria-label', `Remove one ${it.name}`);
    const mi = new Image(); mi.src = 'assets/ui/remove.png'; mi.alt = ''; minus.append(mi);
    minus.addEventListener('click', () => removeIngredient(it.id));
    card.append(add, badge, minus);
    return card;
  }

  function updateShelfState() {
    const shelf = $('#shelf');
    if (state.tab === 'ingredients') {
      $$('.card', shelf).forEach(card => {
        const id = card.dataset.id, n = countOf(id);
        card.dataset.count = String(n);
        card.querySelector('.badge span').textContent = String(n);
        card.querySelector('.card-add').setAttribute('aria-label', `Add ${ING[id].name}${n ? `, ${n} in bowl` : ''}`);
      });
    } else {
      // option tabs are small: rebuild in place, keep scroll and focus position
      const top = shelf.scrollTop;
      const focusIdx = $$('button', shelf).indexOf(document.activeElement);
      renderShelf();
      shelf.scrollTop = top;
      if (focusIdx >= 0) { const btn = $$('button', shelf)[focusIdx]; if (btn) btn.focus(); }
    }
  }

  /* ---------- 3 · Order card ---------- */
  const orderDialog = $('#order-dialog'), nameInput = $('#name-input');
  $('#order-btn').addEventListener('click', () => {
    nameInput.value = state.name;
    updateNamePreview();
    $('#name-error').textContent = '';
    const b = state.build, os = $('#order-summary');
    os.innerHTML = '';
    const items = [BROTH[b.broth].name, D.heat[b.heat].name, `${b.pieces.length} items`];
    if (b.tea) items.push(TEA[b.tea].name);
    items.push(b.fruit.length ? `${b.fruit.length} fruit` : 'Empty fruit plate');
    items.forEach(t => { const li = document.createElement('li'); li.textContent = t; os.append(li); });
    orderDialog.showModal();
    nameInput.focus();
  });
  function cleanName() { return nameInput.value.replace(/\s+/g, ' ').trim(); }
  function updateNamePreview() {
    const n = cleanName(), len = graphemes(n);
    $('#made-for-name').textContent = n || '…';
    $('#name-count').textContent = len;
    $('#name-help').classList.toggle('over', len > NAME_MAX);
    $('#confirm-order').disabled = !n || len > NAME_MAX;
  }
  nameInput.addEventListener('input', () => { $('#name-error').textContent = ''; updateNamePreview(); });
  $('#keep-editing').addEventListener('click', () => orderDialog.close());
  $('#order-form').addEventListener('submit', e => {
    e.preventDefault();
    const n = cleanName();
    if (!n) { $('#name-error').textContent = 'Please tell us who this bowl is for.'; nameInput.focus(); return; }
    if (graphemes(n) > NAME_MAX) { $('#name-error').textContent = `Please keep it to ${NAME_MAX} characters.`; nameInput.focus(); return; }
    state.name = n;
    state.order = clone(state.build);
    orderDialog.close();
    sfx.chime();
    startCooking();
  });

  /* ---------- 4 · Cooking ---------- */
  const cookDialog = $('#cooking-dialog');
  let cookTimer = null;
  function startCooking() {
    const o = state.order;
    renderBowl($('#cooking-bowl'), { ...o, steam: true });
    $('#cooking-text').textContent = `A little warmth for ${state.name}.`;
    const ms = reduceMotion ? 900 : 2600;
    cookDialog.style.setProperty('--cook', ms + 'ms');
    cookDialog.showModal();
    $('#skip-cooking').focus();
    clearTimeout(cookTimer);
    cookTimer = setTimeout(finishCooking, ms);
  }
  function finishCooking() {
    clearTimeout(cookTimer);
    if (cookDialog.open) cookDialog.close();
    startMeal();
  }
  $('#skip-cooking').addEventListener('click', finishCooking);
  cookDialog.addEventListener('cancel', e => { e.preventDefault(); finishCooking(); });

  /* ---------- 5–6 · Table ---------- */
  function startMeal() {
    const o = state.order;
    state.meal = { pieces: clone(o.pieces), total: o.pieces.length, bites: 0, teaLevel: o.tea ? 3 : null, fruit: [...o.fruit] };
    state.wrapper = 'sealed'; state.cookie = 'whole'; state.fortuneId = null;
    show('table');
    renderTable();
  }

  function renderTable() {
    const o = state.order, m = state.meal, done = m.bites >= BITES;
    $('#ticket-name').textContent = `${state.name}’s malatang`;
    $('#ticket-meta').textContent = `${BROTH[o.broth].name} · ${D.heat[o.heat].name} · ${m.total} items`;
    renderBowl($('#table-bowl'), { ...o, pieces: m.pieces, brothLeft: done ? 0.28 : 1 - m.bites * 0.08, steam: m.bites < 2 });
    $('#t-bowl').disabled = done;
    $('#t-bowl').setAttribute('aria-label', done ? 'Your bowl is finished' : `Take a bite (${m.bites} of ${BITES})`);
    const bite = $('#bite-btn');
    bite.disabled = done;
    bite.textContent = done ? 'All finished!' : (m.bites ? `Another bite (${m.bites}/${BITES})` : 'Take a bite');

    // tea
    const teaBtn = $('#t-tea'), sip = $('#sip-btn');
    teaBtn.hidden = !o.tea; sip.hidden = !o.tea;
    if (o.tea) {
      $('#t-tea-img').src = `assets/tea/${o.tea}-${m.teaLevel}.png`;
      teaBtn.disabled = m.teaLevel <= 0;
      teaBtn.setAttribute('aria-label', m.teaLevel > 0 ? `Take a sip of ${TEA[o.tea].name}` : 'Tea finished');
      sip.disabled = m.teaLevel <= 0;
      sip.textContent = m.teaLevel > 0 ? 'Take a sip' : 'Tea finished';
    }

    // fruit
    const pile = $('#fruit-pile');
    pile.innerHTML = '';
    fruitPositions(m.fruit.length).forEach(([x, y], k) => {
      const id = m.fruit[k];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fruit-btn';
      b.style.left = x + '%'; b.style.top = y + '%';
      b.setAttribute('aria-label', `Eat the ${FRUIT[id].name.toLowerCase()}`);
      const i = new Image(); i.src = FRUIT[id].img; i.alt = ''; b.append(i);
      b.addEventListener('click', () => eatFruit(id, b));
      pile.append(b);
    });

    renderCookieThumb();
    $('#table-hint').textContent = done
      ? (state.cookie === 'cracked' ? `Your fortune is waiting, ${state.name}.` : 'All finished! Your fortune cookie is ready.')
      : `Enjoy, ${state.name}. Tap the bowl to take a bite.`;
  }

  function renderCookieThumb() {
    const m = state.meal, done = m.bites >= BITES, btn = $('#t-cookie');
    btn.classList.toggle('locked', !done);
    btn.classList.toggle('ready', done && state.cookie !== 'cracked');
    $('#t-cookie-img').src = state.cookie === 'cracked' ? 'assets/cookie/folded.png' : 'assets/cookie/sealed.png';
    $('#cookie-label').textContent = !done ? 'After your meal' : state.cookie === 'cracked' ? 'Read my fortune' : 'Open your little surprise';
    btn.setAttribute('aria-label', !done ? 'Fortune cookie, locked until you finish your bowl' : $('#cookie-label').textContent);
  }

  async function takeBite() {
    const m = state.meal;
    if (m.bites >= BITES) return;
    m.bites++;
    const keep = Math.round(m.total * (BITES - m.bites) / BITES);
    const order = [...m.pieces].sort((a, b) => pieceZ(b) - pieceZ(a));   // eat from the top down
    const eaten = new Set(order.slice(0, m.pieces.length - keep).map(p => p.uid));
    sfx.bite();
    const sticks = $('#t-chopsticks');
    sticks.classList.add('bite');
    $('#t-bowl').classList.remove('bitten'); void $('#t-bowl').offsetWidth; $('#t-bowl').classList.add('bitten');
    $$('#table-bowl .piece').forEach(el => { if (eaten.has(+el.dataset.uid)) el.classList.add('eaten'); });
    await wait(320);
    sticks.classList.remove('bite');
    m.pieces = m.pieces.filter(p => !eaten.has(p.uid));
    renderTable();
    if (m.bites >= BITES) {
      sfx.chime();
      announce('All finished! Your fortune cookie is ready to open.');
    } else announce(`Bite ${m.bites} of ${BITES}.`);
  }
  $('#t-bowl').addEventListener('click', takeBite);
  $('#bite-btn').addEventListener('click', takeBite);

  function sip() {
    const m = state.meal;
    if (!state.order.tea || m.teaLevel <= 0) return;
    m.teaLevel--;
    sfx.sip();
    renderTable();
    const t = $('#t-tea'); t.classList.remove('sipped'); void t.offsetWidth; t.classList.add('sipped');
    announce(m.teaLevel ? 'A warm sip.' : 'Tea finished.');
  }
  $('#t-tea').addEventListener('click', sip);
  $('#sip-btn').addEventListener('click', sip);

  async function eatFruit(id, el) {
    el.classList.add('eaten');
    sfx.add();
    await wait(240);
    const i = state.meal.fruit.indexOf(id);
    if (i >= 0) state.meal.fruit.splice(i, 1);
    renderTable();
    announce(`Mm, ${FRUIT[id].name.toLowerCase()}.`);
  }

  $('#t-cookie').addEventListener('click', () => {
    if (state.meal.bites < BITES) {
      toast('Finish your malatang first. Your cookie will be waiting.');
      return;
    }
    openCookie();
  });

  /* ---------- 7–9 · Wrapper, cookie, fortune ---------- */
  const cookieDialog = $('#cookie-dialog');
  const els = {
    opened: $('#ck-opened'), tab: $('#ck-tab'), hit: $('#tab-hit'), whole: $('#ck-whole'),
    left: $('#ck-left'), right: $('#ck-right'), crumbs: $('#ck-crumbs'), folded: $('#ck-folded'),
    step: $('#cookie-step'), wrap: $('#fortune-wrap')
  };

  function openCookie() {
    cookieDialog.showModal();
    paintCookie();
    if (state.cookie === 'cracked') $('#save-fortune').focus();
    else if (state.wrapper === 'opened') els.whole.focus();
    else els.hit.focus();
  }

  function paintCookie() {
    const w = state.wrapper, c = state.cookie;
    const opened = w === 'opened';
    els.opened.hidden = false;
    els.tab.classList.toggle('torn', opened);
    els.opened.classList.toggle('away', opened);
    els.hit.hidden = opened;
    els.whole.classList.toggle('show', opened && c === 'whole');
    els.whole.classList.toggle('hide', c === 'cracked');
    els.left.classList.toggle('show', c === 'cracked');
    els.right.classList.toggle('show', c === 'cracked');
    els.left.classList.toggle('split', c === 'cracked');
    els.right.classList.toggle('split', c === 'cracked');
    els.wrap.hidden = c !== 'cracked';
    cookieDialog.classList.toggle('revealed', c === 'cracked');
    $('#cookie-title').textContent = c === 'cracked' ? 'Your fortune' : 'Open your little surprise';
    els.step.textContent = !opened ? 'Pull the torn edge to open the wrapper, or tap it.'
      : c === 'whole' ? 'Tap the cookie to crack it open.' : '';
    if (c === 'cracked') fillSlip();
  }

  // Drag the tear tab to the left; a tap works too. Cancelled drags spring back.
  els.hit.addEventListener('pointerdown', e => {
    if (state.wrapper === 'opened') return;
    e.preventDefault();
    els.hit.setPointerCapture(e.pointerId);
    const stageW = $('#cookie-stage').getBoundingClientRect().width;
    const sx = e.clientX, sy = e.clientY;
    let dist = 0, movedPx = 0;
    state.wrapper = 'tearing';
    els.tab.classList.add('dragging');
    const move = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      movedPx = Math.max(movedPx, Math.hypot(dx, dy));
      dist = Math.max(0, -dx) + Math.abs(dy) * 0.4;
      els.tab.style.translate = `${Math.min(dx, 12)}px ${dy * 0.3}px`;
      els.tab.style.rotate = `${Math.max(-16, Math.min(0, dx / stageW * 40))}deg`;
    };
    const end = () => {
      els.hit.removeEventListener('pointermove', move);
      els.hit.removeEventListener('pointerup', end);
      els.hit.removeEventListener('pointercancel', cancel);
      els.tab.classList.remove('dragging');
      els.tab.style.translate = ''; els.tab.style.rotate = '';
      if (movedPx < 6 || dist > stageW * 0.16) tearOpen();
      else { state.wrapper = 'sealed'; els.step.textContent = 'Almost! Pull a little further.'; }
    };
    const cancel = () => {
      els.hit.removeEventListener('pointermove', move);
      els.hit.removeEventListener('pointerup', end);
      els.hit.removeEventListener('pointercancel', cancel);
      els.tab.classList.remove('dragging');
      els.tab.style.translate = ''; els.tab.style.rotate = '';
      state.wrapper = 'sealed';
    };
    els.hit.addEventListener('pointermove', move);
    els.hit.addEventListener('pointerup', end);
    els.hit.addEventListener('pointercancel', cancel);
  });
  // Keyboard, switch access and screen readers send a plain click (detail 0) with no pointer drag
  els.hit.addEventListener('click', e => { if (e.detail === 0) tearOpen(); });

  function tearOpen() {
    if (state.wrapper === 'opened') return;
    state.wrapper = 'opened';
    sfx.tear();
    paintCookie();
    announce('Wrapper open. Tap the cookie to crack it.');
    setTimeout(() => els.whole.focus(), reduceMotion ? 0 : 500);
  }

  let cracking = false;
  els.whole.addEventListener('click', async () => {
    if (state.wrapper !== 'opened' || state.cookie !== 'whole' || cracking) return;   // one crack, one fortune
    cracking = true;
    if (state.fortuneId === null) state.fortuneId = Math.floor(Math.random() * D.fortunes.length);
    sfx.crack();
    els.whole.classList.add('hide');
    els.left.classList.add('show'); els.right.classList.add('show');
    els.crumbs.classList.add('show');
    els.folded.classList.add('show');
    requestAnimationFrame(() => { els.left.classList.add('split'); els.right.classList.add('split'); });
    els.step.textContent = '';
    await wait(900);
    state.cookie = 'cracked';
    paintCookie();
    sfx.chime();
    cracking = false;
    renderCookieThumb();
    renderTable();
    announce(`To ${state.name}. ${D.fortunes[state.fortuneId]}`);
    $('#save-fortune').focus();
  });

  function fillSlip() {
    $('#fortune-to').textContent = `To ${state.name},`;
    $('#fortune-msg').textContent = D.fortunes[state.fortuneId];
  }

  $('#close-cookie').addEventListener('click', () => cookieDialog.close());
  cookieDialog.addEventListener('close', () => {
    els.crumbs.classList.remove('show'); els.folded.classList.remove('show');
    if (state.wrapper === 'tearing') state.wrapper = 'sealed';
    if (state.meal) renderTable();
  });

  /* SaveFortune: draw the slip to a canvas once fonts are ready */
  $('#save-fortune').addEventListener('click', async () => {
    const noteEl = $('#save-note');
    noteEl.textContent = 'Preparing your fortune…';
    const to = `To ${state.name},`, msg = D.fortunes[state.fortuneId];
    let fontOk = true;
    try {
      await document.fonts.ready;
      await document.fonts.load('64px minute', to + msg);
      // check() is true when no "minute" face exists at all, so look for a loaded face explicitly
      fontOk = [...document.fonts].some(f => /minute/i.test(f.family) && f.status === 'loaded');
    } catch (_) { fontOk = false; }
    const noteFont = getComputedStyle(document.documentElement).getPropertyValue('--font-note').trim();
    const uiFont = getComputedStyle(document.documentElement).getPropertyValue('--font-ui').trim();

    const W = 1600, H = 760;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#F8DBE4'; g.fillRect(0, 0, W, H);
    // gingham border band
    g.fillStyle = '#ef92ae44';
    for (let x = 0; x < W; x += 32) { g.fillRect(x, 0, 16, H); }
    for (let y = 0; y < H; y += 32) { g.fillRect(0, y, W, 16); }
    g.fillStyle = '#FFF9F2';
    roundRect(g, 28, 28, W - 56, H - 56, 32); g.fill();
    const slip = await loadImg('assets/cookie/slip.png');
    g.drawImage(slip, 50, 120, 1500, 480);

    g.fillStyle = '#493C38'; g.textBaseline = 'alphabetic';
    g.font = `70px ${noteFont}`;
    let size = 58, lines;
    do { g.font = `${size}px ${noteFont}`; lines = wrapLines(g, msg, 1180); if (lines.length > 2) size -= 4; } while (lines.length > 2 && size > 38);
    // centre the block (title + message) vertically inside the slip (y 120–600)
    const lh = size + 18, block = 80 + lines.length * lh, top = 360 - block / 2;
    g.font = `70px ${noteFont}`;
    drawWrapped(g, to, 220, top + 62, 1180, 80, 1);
    g.font = `${size}px ${noteFont}`;
    lines.forEach((l, i) => g.fillText(l, 220, top + 80 + (i + 1) * lh - 10));

    g.font = `600 30px ${uiFont}`;
    g.fillStyle = '#8F7069';
    g.fillText('Lucky Malatang', 80, H - 70);
    if ($('#add-date').checked) {
      const d = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      g.textAlign = 'right'; g.fillText(d, W - 80, H - 70); g.textAlign = 'left';
    }

    cv.toBlob(blob => {
      if (!blob) { noteEl.textContent = 'Sorry, this browser could not save the image.'; return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `lucky-malatang-fortune.png`;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      noteEl.textContent = fontOk ? 'Saved! Check your downloads.' : 'Saved with a backup handwriting font, since Minute hasn’t loaded.';
    }, 'image/png');
  });
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function wrapLines(g, text, max) {
    const words = text.split(/(\s+)/), lines = []; let line = '';
    for (const w of words) {
      const test = line + w;
      if (g.measureText(test).width > max && line.trim()) { lines.push(line.trim()); line = w.trimStart(); }
      else line = test;
      // break very long unspaced strings (e.g. long CJK names)
      while (g.measureText(line).width > max) {
        let cut = line.length - 1;
        while (cut > 1 && g.measureText(line.slice(0, cut)).width > max) cut--;
        lines.push(line.slice(0, cut)); line = line.slice(cut);
      }
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }
  function drawWrapped(g, text, x, y, max, lh, maxLines) {
    wrapLines(g, text, max).slice(0, maxLines).forEach((l, i) => g.fillText(l, x, y + i * lh));
  }

  /* Replay: clear the bowl, meal and fortune; keep the name for editing */
  $('#again-btn').addEventListener('click', () => {
    cookieDialog.close();
    state.build = defaultBuild();
    state.history = [];
    state.order = null; state.meal = null;
    state.wrapper = 'sealed'; state.cookie = 'whole'; state.fortuneId = null;
    $('#add-date').checked = false; $('#save-note').textContent = '';
    state.tab = 'ingredients'; state.scroll = {};
    openBuilder();
    toast(`A fresh bowl for ${state.name}. You can change the name when you order.`);
  });

  /* ---------- Boot ---------- */
  syncSound();
  renderShop();
  show('shop');
  // warm the cache for the builder's first paint
  ['assets/bowl/coral-back.png', 'assets/bowl/coral-front.png', 'assets/broth/beef-bone.png', 'assets/scenes/table.jpg']
    .forEach(src => { const i = new Image(); i.src = src; });
})();
