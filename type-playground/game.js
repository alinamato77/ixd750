import { FACES, PALETTE, GAME_GLYPHS } from "./content.js";
import { renderPoster } from "./poster.js";

// ---------- constants ----------
const GLYPH_PX = 16;               // locked glyph font size (CSS px): never animated or scaled
const DISC_R = GLYPH_PX * 0.78;    // collected disc radius, fixed
const GLYPH_R = GLYPH_PX * 0.45;   // collision radius of an unconverted character
const CREATURE_R0 = 22;            // start radius; max radius = 2 × R0 (diameter never exceeds 2× original)
const CREATURE_RMAX = CREATURE_R0 * 2;
const FINISH_SHARE = 0.51;         // ending starts when 51 % of characters are converted
const G = 1600;                    // px/s² at 90° tilt
const T_STRAIN = 1000, T_OVERLOAD = 2000, T_STACKS = 3000, T_RECOMPOSE = 1100;  // whole ending sequence = 3 s
const T_FADE = 600, T_HOLD = 300;   // after arranging: disc colour fades away, characters turn black
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = matchMedia("(pointer: coarse)").matches;

// inverse masses: the creature is heavy, characters are light
const INV_GLYPH = 1, INV_DISC = 0.8, INV_CREATURE = 0.03;   // creature ploughs through crowds
const E_PAIR = 0.25, E_WALL = 0.35;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $("canvas"), ctx = canvas.getContext("2d");
const hint = $("hint"), motionBtn = $("motionBtn"), shakeBtn = $("shakeBtn");
const gameEl = $("game"), posterScreen = $("posterScreen");

// ---------- state ----------
let W = 0, H = 0, DPR = 1;
let loadedFaces = [];
let face = null;
let state = "LOADING";   // LOADING → READY → FEEDING → STRAIN → OVERLOAD → EXPLOSION → RECOMPOSE → POSTER
let glyphs = [];
let creature = null;
let collected = 0, need = 1;
let endStart = 0;
let burst = null;
let discFade = 0;                 // 0 = coloured discs + white characters, 1 = plain black characters
let motionSource = "none";
let motionNeedsTap = false;
const diag = { dm: 0, dmNull: 0, dor: 0, perm: "not asked", since: performance.now() };
const inApp = /MicroMessenger|WeChat|QQ\/|Weibo|FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|musical_ly|Bytedance|DingTalk|Alipay/i.test(navigator.userAgent);
const tilt = { x: 0, y: 0, base: null };        // degrees in screen axes; base = neutral holding angle
const keyTilt = { x: 0, y: 0 };                 // arrow keys tilt on desktop
const shake = { gx: 0, gy: 0, last: 0, ax: 0, ay: 0, t: 0, events: 0 };   // ax/ay: smoothed screen-axis shake (m/s²)
const CREATURE_SHAKE = 550;   // px/s² per m/s²: the creature follows every shake continuously
const GLYPH_SHAKE = 0.35;     // background characters react to shake peaks only, and less
const scripted = [];                            // queued Shake-button kicks
let wallHit = -1e9;                             // last time the creature hit an edge (eyes > <)
const drag = { active: false, x: 0, y: 0, id: null };
let last = performance.now();

// ---------- fonts: only faces that genuinely load are eligible ----------
async function loadFonts() {
  const kit = $("kit");
  if (!kit.sheet) await new Promise((res) => { kit.addEventListener("load", res, { once: true }); kit.addEventListener("error", res, { once: true }); });
  const results = await Promise.all(FACES.map(async (f) => {
    try {
      const loaded = await Promise.race([
        document.fonts.load(`400 ${GLYPH_PX}px "${f.css}"`, "Ag&@"),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000)),
      ]);
      const ok = loaded.length > 0 && loaded.every((ff) => ff.status === "loaded" && ff.family.replace(/"/g, "") === f.css);
      return ok ? f : null;
    } catch { return null; }
  }));
  return results.filter(Boolean);
}

// ---------- layout ----------
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (creature && playing()) { for (const g of glyphs) walls(g, false); walls(creature, true); }
}

function scatterGlyphs() {
  glyphs = [];
  const cell = GLYPH_PX * 2.1;
  const cols = Math.floor((W - 16) / cell), rows = Math.floor((H - 16) / cell);
  const ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
  const sx = W / 2, sy = H * 0.72;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = ox + (c + 0.5) * cell + (Math.random() - 0.5) * cell * 0.36;
    const y = oy + (r + 0.5) * cell + (Math.random() - 0.5) * cell * 0.36;
    if (Math.hypot(x - sx, y - sy) < CREATURE_R0 + 30) continue;   // start zone clear
    if (y < 40 && Math.abs(x - W / 2) < 90) continue;                // instruction legible
    glyphs.push({
      ch: GAME_GLYPHS[Math.floor(Math.random() * GAME_GLYPHS.length)],
      x, y, vx: 0, vy: 0, rot: (Math.random() - 0.5) * 1.4, w: 0,
      r: GLYPH_R, inv: INV_GLYPH, color: null,
    });
  }
  need = Math.ceil(glyphs.length * FINISH_SHARE);
}

function newRound() {
  face = loadedFaces[Math.floor(Math.random() * loadedFaces.length)];
  document.documentElement.style.setProperty("--face", `"${face.css}"`);
  collected = 0; burst = null; discFade = 0; shake.ax = shake.ay = 0; sections = null; scripted.length = 0; tilt.base = null; wallHit = -1e9;
  creature = { x: W / 2, y: H * 0.72, vx: 0, vy: 0, r: CREATURE_R0, inv: INV_CREATURE, look: { x: 0, y: 0 } };
  scatterGlyphs();
  state = "READY";
  setHint();
  gameEl.style.transition = "none";
  gameEl.hidden = false; gameEl.style.opacity = 1;
  posterScreen.hidden = true;
}

function playing() { return state === "READY" || state === "FEEDING"; }

function setHint() {
  const device = motionSource === "device";
  let msg = device ? "Tilt to roll · shake to bounce" : coarse ? "Shake to feed · or drag" : "Shake · drag · arrow keys tilt";
  if (!device && coarse) {
    if (inApp) msg = "Open this page in Safari or Chrome to use shake · or drag";
    else if (diag.perm === "denied") msg = "Motion access was blocked · close this tab, reopen it and tap Allow";
    else if (!motionNeedsTap && performance.now() - diag.since > 3000) msg = "This browser sends no motion data · drag or tap Shake";
  }
  hint.innerHTML = playing() ? `<span>${msg}</span>` : "";
  shakeBtn.hidden = !playing();
  motionBtn.hidden = !(playing() && motionNeedsTap && !device);
}

// ---------- input ----------
function screenAngle() {
  return ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * Math.PI / 180;
}
function toScreen(dx, dy) {      // device frame (x right, y toward top of phone) → screen frame (y down)
  const a = screenAngle();
  return { x: dx * Math.cos(a) + dy * Math.sin(a), y: -(-dx * Math.sin(a) + dy * Math.cos(a)) };
}
function markDevice() {
  if (motionSource !== "device") { motionSource = "device"; motionNeedsTap = false; setHint(); }
}

// Tilt = gravity direction for the creature and every character.
function onOrientation(e) {
  diag.dor++;
  if (e.beta == null || e.gamma == null) return;
  markDevice();
  if (tilt.base == null) tilt.base = Math.max(0, Math.min(70, e.beta));
  const gamma = Math.max(-80, Math.min(80, e.gamma));
  const beta = Math.max(-80, Math.min(80, e.beta - tilt.base));
  const v = toScreen(gamma, -beta);
  tilt.x += (v.x - tilt.x) * 0.3; tilt.y += (v.y - tilt.y) * 0.3;
}

// Shake = sharp acceleration spikes; everything is thrown the opposite way (inertia).
function onMotion(e) {
  diag.dm++;
  const a = e.acceleration, g = e.accelerationIncludingGravity;
  if (!(a && a.x != null) && !(g && g.x != null)) diag.dmNull++;
  let ax, ay;
  if (a && a.x != null) { ax = a.x; ay = a.y; }
  else if (g && g.x != null) {
    shake.gx += (g.x - shake.gx) * 0.1; shake.gy += (g.y - shake.gy) * 0.1;
    ax = g.x - shake.gx; ay = g.y - shake.gy;
  } else return;
  markDevice();
  const v = toScreen(ax, ay), m = Math.hypot(v.x, v.y), now = performance.now();
  shake.events++; shake.t = now;
  // continuous, smoothed signal drives the creature (it is thrown opposite to the phone's acceleration)
  const lim = m > 25 ? 25 / m : 1;
  shake.ax += (-v.x * lim - shake.ax) * 0.5; shake.ay += (-v.y * lim - shake.ay) * 0.5;
  if (m > 2.5 && state === "READY") state = "FEEDING";
  // peaks kick the background characters (weaker, so the creature moves through them)
  if (m > 6 && now - shake.last > 80) {
    shake.last = now;
    const k = Math.min(m, 30) * 45 * GLYPH_SHAKE / m;
    kickGlyphs(-v.x * k, -v.y * k);
  }
}

// One impulse for the whole scene: characters follow the movement with some variation and spin.
function kickAll(ix, iy) {          // Shake button: creature gets the stronger push
  if (!playing()) return;
  creature.vx += ix * 1.6; creature.vy += iy * 1.6;
  kickGlyphs(ix * 0.6, iy * 0.6);
}
function kickGlyphs(ix, iy) {
  if (!playing()) return;
  for (const g of glyphs) {
    const j = 0.75 + Math.random() * 0.5;
    g.vx += ix * j + (Math.random() - 0.5) * 120; g.vy += iy * j + (Math.random() - 0.5) * 120;
    g.w += (Math.random() - 0.5) * 14;
  }
  if (state === "READY") state = "FEEDING";
}

function enableSensors() {
  window.addEventListener("deviceorientation", onOrientation);
  window.addEventListener("devicemotion", onMotion);
}

let asking = false;
function requestMotion() {
  if (asking || !motionNeedsTap) return;
  asking = true;
  // both asks start inside the tap; iOS grants motion and orientation together, so one "granted" is enough
  const asks = [DeviceMotionEvent.requestPermission()];
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function")
    asks.push(DeviceOrientationEvent.requestPermission());
  Promise.allSettled(asks).then((res) => {
    motionNeedsTap = false;
    const ok = res.some((r) => r.status === "fulfilled" && r.value === "granted");
    diag.perm = ok ? "granted" : res.map((r) => (r.status === "fulfilled" ? r.value : "error: " + (r.reason && r.reason.name))).join("/");
    if (!ok && res.some((r) => r.status === "fulfilled" && r.value === "denied")) diag.perm = "denied";
    diag.since = performance.now();
    enableSensors();
    if (!ok) motionSource = "fallback";
    asking = false;
    setHint();
  });
}

function setupInput() {
  if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
    motionNeedsTap = coarse;                          // iOS: permission must come from a tap
    motionBtn.addEventListener("click", requestMotion);
    // the first tap anywhere also asks, so players who never see the button still get the prompt
    const firstTap = () => {
      if (!motionNeedsTap) return;
      document.removeEventListener("touchend", firstTap, true); document.removeEventListener("click", firstTap, true);
      requestMotion();
    };
    document.addEventListener("touchend", firstTap, true); document.addEventListener("click", firstTap, true);
  }
  // refresh the hint once we know whether sensor data arrives
  setTimeout(() => setHint(), 3200);
  enableSensors();
  motionSource = "fallback"; setHint();

  shakeBtn.addEventListener("click", simulateShake);
  canvas.addEventListener("pointerdown", (e) => {
    if (!playing()) return;
    drag.active = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener("pointermove", (e) => { if (drag.active && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; } });
  const end = (e) => { if (e.pointerId === drag.id) drag.active = false; };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener("keydown", (e) => {
    const k = keys[e.key]; if (!k) return;
    if (k[0]) keyTilt.x = k[0] * 35; if (k[1]) keyTilt.y = k[1] * 35;
    if (state === "READY") state = "FEEDING";
    e.preventDefault();
  });
  window.addEventListener("keyup", (e) => {
    const k = keys[e.key]; if (!k) return;
    if (k[0]) keyTilt.x = 0; if (k[1]) keyTilt.y = 0;
  });
  $("replayBtn").addEventListener("click", () => { newRound(); });
  $("saveBtn").addEventListener("click", () => window.print());
  window.addEventListener("resize", resize);
  screen.orientation && screen.orientation.addEventListener("change", () => { tilt.base = null; });
}

// Shake button = scripted left–right shake (three alternating kicks).
function simulateShake() {
  if (!playing()) return;
  const now = performance.now(), dir = Math.random() < 0.5 ? -1 : 1;
  for (let i = 0; i < 3; i++)
    scripted.push({ t: now + i * 200, ix: dir * (i % 2 ? -1 : 1) * 520, iy: (Math.random() - 0.5) * (i ? 200 : 600) });
}

// ---------- physics ----------
function walls(p, isCreature) {
  const r = p.r; let impact = 0;
  if (p.x < r) { impact = Math.max(impact, -p.vx); p.x = r; p.vx = Math.abs(p.vx) * E_WALL; if (!isCreature) p.w = -p.vy / r; }
  if (p.x > W - r) { impact = Math.max(impact, p.vx); p.x = W - r; p.vx = -Math.abs(p.vx) * E_WALL; if (!isCreature) p.w = p.vy / r; }
  if (p.y < r) { impact = Math.max(impact, -p.vy); p.y = r; p.vy = Math.abs(p.vy) * E_WALL; if (!isCreature) p.w = p.vx / r; }
  if (p.y > H - r) { impact = Math.max(impact, p.vy); p.y = H - r; p.vy = -Math.abs(p.vy) * E_WALL; if (!isCreature) p.w = -p.vx / r; }
  return impact;
}

function resolve(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
  if (d2 >= rr * rr) return false;
  const d = Math.sqrt(d2) || 0.01, nx = d2 ? dx / d : 1, ny = d2 ? dy / d : 0;
  const pen = rr - d, sum = a.inv + b.inv;
  a.x -= nx * pen * a.inv / sum; a.y -= ny * pen * a.inv / sum;
  b.x += nx * pen * b.inv / sum; b.y += ny * pen * b.inv / sum;
  const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    const j = -(1 + E_PAIR) * vn / sum;
    a.vx -= j * nx * a.inv; a.vy -= j * ny * a.inv; b.vx += j * nx * b.inv; b.vy += j * ny * b.inv;
    const vt = -rvx * ny + rvy * nx;                 // tangential slip → spin
    if (a.w !== undefined) a.w -= vt / a.r * 0.12;
    if (b.w !== undefined) b.w += vt / b.r * 0.12;
  }
  return true;
}

const CELL = DISC_R * 2;
function collideGlyphs() {
  const grid = new Map();
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i], key = Math.floor(g.x / CELL) * 8192 + Math.floor(g.y / CELL);
    let b = grid.get(key); if (!b) grid.set(key, (b = [])); b.push(i);
  }
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i], cx = Math.floor(g.x / CELL), cy = Math.floor(g.y / CELL);
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
      const b = grid.get((cx + ox) * 8192 + cy + oy); if (!b) continue;
      for (const j of b) if (j > i) resolve(g, glyphs[j]);
    }
  }
}

function convert(g) {
  g.color = PALETTE[Math.floor(Math.random() * PALETTE.length)].hex;
  g.r = DISC_R; g.inv = INV_DISC;
  collected++;
}

function stepPhysics(dt) {
  const c = creature, now = performance.now();
  while (scripted.length && scripted[0].t <= now) { const k = scripted.shift(); kickAll(k.ix, k.iy); }
  const dev = motionSource === "device";
  const tx = dev ? tilt.x : keyTilt.x, ty = dev ? tilt.y : keyTilt.y;
  const gx = Math.sin(tx * Math.PI / 180) * G, gy = Math.sin(ty * Math.PI / 180) * G;
  if (Math.hypot(gx, gy) > 60 && state === "READY") state = "FEEDING";

  const air = Math.pow(0.45, dt), spin = Math.pow(0.35, dt);
  for (const g of glyphs) {
    g.vx = (g.vx + gx * dt) * air; g.vy = (g.vy + gy * dt) * air;
    g.x += g.vx * dt; g.y += g.vy * dt;
    g.w *= spin; g.rot += g.w * dt;
  }
  // shake force: decays if sensor events stop arriving
  if (now - shake.t > 120) { shake.ax *= 0.8; shake.ay *= 0.8; }
  let fx = gx * 1.2 + shake.ax * CREATURE_SHAKE, fy = gy * 1.2 + shake.ay * CREATURE_SHAKE;
  if (drag.active) { fx += (drag.x - c.x) * 40 - c.vx * 8; fy += (drag.y - c.y) * 40 - c.vy * 8; }
  const cd = Math.pow(0.6, dt);                                // lighter friction: livelier creature
  c.vx = (c.vx + fx * dt) * cd; c.vy = (c.vy + fy * dt) * cd;
  const vm = Math.hypot(c.vx, c.vy), vmax = 2400;
  if (vm > vmax) { c.vx *= vmax / vm; c.vy *= vmax / vm; }
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (vm > 30 && state === "READY") state = "FEEDING";

  for (let it = 0; it < 3; it++) {
    collideGlyphs();
    for (const g of glyphs) {
      if (resolve(c, g) && !g.color) convert(g);   // touch → white character on a colored disc
      walls(g, false);
    }
    const hit = walls(c, true);
    if (hit > 140 && now - wallHit > 250) {
      wallHit = now;
      if (navigator.vibrate) try { navigator.vibrate(Math.min(30, hit / 40)); } catch {}
    }
  }

  // smooth, subtle, monotonic growth up to 2 × original diameter
  const t = Math.min(1, collected / need);
  const rTarget = CREATURE_R0 + (CREATURE_RMAX - CREATURE_R0) * t;
  c.r = Math.max(c.r, c.r + (rTarget - c.r) * Math.min(1, dt * 3));

  const lx = vm > 20 ? c.vx / vm : 0, ly = vm > 20 ? c.vy / vm : 0;
  c.look.x += (lx - c.look.x) * Math.min(1, dt * 8); c.look.y += (ly - c.look.y) * Math.min(1, dt * 8);

  if (collected >= need) startEnding(now);
}

// ---------- ending: 0–1 s > <, 1–2 s × ×, 2–3 s explode into four stacks; then recompose ----------
let sections = null;

function startEnding(now) {
  state = "STRAIN"; endStart = now; drag.active = false; scripted.length = 0;
  const c = creature; c.vx = c.vy = 0; c.r = CREATURE_RMAX; c.from = { x: c.x, y: c.y };
  const n = glyphs.length, clusterR = Math.sqrt(n) * 5.5;
  for (const g of glyphs) {
    g.sx = g.x; g.sy = g.y; g.srot = g.rot;
    const a = Math.random() * Math.PI * 2, d = CREATURE_RMAX * 0.4 + Math.sqrt(Math.random()) * clusterR;
    g.ox = Math.cos(a) * d; g.oy = Math.sin(a) * d;
    g.spin = (Math.random() - 0.5) * 6;
  }
  setHint();
}

function prepareSections() {
  posterScreen.style.transition = "none";
  posterScreen.hidden = false; posterScreen.style.opacity = 0;    // laid out but invisible
  renderPoster(face, "#000");
  const R = (el) => el.getBoundingClientRect();
  const union = (a, b) => ({ left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) });
  const rects = [R($("pCompA")), union(R($("pTitle")), R($("pSub"))), R($("pHistory").parentElement), R($("pApps").parentElement)]
    .map((r) => ({ x: r.left, y: r.top, w: r.right - r.left, h: r.bottom - r.top }));
  // split all characters into four groups weighted by section area
  const area = rects.map((r) => Math.max(r.w * r.h, 1)), total = area.reduce((s, a) => s + a, 0);
  const order = glyphs.map((_, i) => i).sort(() => Math.random() - 0.5);
  let k = 0;
  sections = rects.map((r, si) => {
    const count = si === 3 ? order.length - k : Math.round(order.length * Math.max(0.12, area[si] / total));
    const ids = order.slice(k, k + count); k += count;
    return { rect: r, ids };
  });
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (const s of sections) {
    const r = s.rect, cx = r.x + r.w / 2, cy = r.y + r.h / 2, n = s.ids.length;
    const cols = Math.max(1, Math.round(Math.sqrt(n * r.w / Math.max(r.h, 1)))), rows = Math.ceil(n / cols);
    s.ids.forEach((gi, i) => {
      const g = glyphs[gi];
      // stack: a tight sunflower heap at the section centre
      const rad = Math.sqrt(i + 0.5) * DISC_R * 0.62, a = i * golden;
      g.hx = cx + Math.cos(a) * rad; g.hy = cy + Math.sin(a) * rad;
      g.hrot = (Math.random() - 0.5) * 0.8;
      g.scx = cx; g.scy = cy;
      // fallback: distribution inside the section rectangle
      const col = i % cols, row = Math.floor(i / cols);
      g.dx = r.x + (col + 0.5) * r.w / cols; g.dy = r.y + (row + 0.5) * r.h / rows;
    });
  }
  // poster outline: the outermost characters of each stack burst onto the page edge
  const pr = R($("poster"));
  const per = 2 * ((pr.right - pr.left) + (pr.bottom - pr.top));
  const nOutline = Math.min(Math.round(per / (DISC_R * 1.5)), Math.floor(glyphs.length * 0.3));
  const outline = [];
  for (let i = 0; outline.length < nOutline && sections.some((s) => s.ids.length > 1); i++) {
    const s = sections[i % 4]; if (s.ids.length > 1) outline.push(s.ids.pop());   // pop = outer ring of the heap
  }
  const pw = pr.right - pr.left, ph = pr.bottom - pr.top;
  outline.forEach((gi, i) => {
    let d = ((i + 0.5) / outline.length) * per;                // even spacing, clockwise from top-left
    const g = glyphs[gi];
    if (d < pw) { g.dx = pr.left + d; g.dy = pr.top; }
    else if ((d -= pw) < ph) { g.dx = pr.right; g.dy = pr.top + d; }
    else if ((d -= ph) < pw) { g.dx = pr.right - d; g.dy = pr.bottom; }
    else { d -= pw; g.dx = pr.left; g.dy = pr.bottom - d; }
  });

  // targets on the poster's black parts: each section's discs trace that section's shapes
  const ink = posterInk(2);
  for (const s of sections) {
    const r = s.rect;
    const mine = ink.filter((p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    const spots = spreadOver(mine, s.ids.length);
    if (spots.length) s.ids.forEach((gi, i) => { glyphs[gi].dx = spots[i].x; glyphs[gi].dy = spots[i].y; });
  }
}

// Rasterise the hidden poster's black parts (every character it prints) and return ink points,
// so the discs can occupy only the black shapes and trace them.
function posterInk(step) {
  const sheet = document.querySelector(".sheet"), sr = sheet.getBoundingClientRect();
  const w = Math.ceil(sr.width), h = Math.ceil(sr.height);
  const off = document.createElement("canvas"); off.width = w; off.height = h;
  const o = off.getContext("2d");
  o.fillStyle = "#000"; o.textBaseline = "alphabetic";
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement, cs = getComputedStyle(el);
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const upper = cs.textTransform === "uppercase";
    const asc = o.measureText("Hg").fontBoundingBoxAscent;
    const text = node.textContent;
    for (let i = 0; i < text.length; i++) {
      const ch = upper ? text[i].toUpperCase() : text[i];
      if (!ch.trim()) continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = range.getClientRects()[0]; if (!r || !r.width) continue;
      o.fillText(ch, r.left - sr.left, r.top - sr.top + asc);
    }
  }
  const data = o.getImageData(0, 0, w, h).data, pts = [];
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step)
    if (data[(y * w + x) * 4 + 3] > 128) pts.push({ x: x + sr.left, y: y + sr.top });
  return pts;
}

// Spread n targets evenly over a set of ink points (greedy minimum spacing, then fill).
function spreadOver(points, n) {
  if (!points.length) return [];
  const pool = points.slice().sort(() => Math.random() - 0.5);
  let d = Math.sqrt(points.length * 4 / n) * 0.9, out = [];
  while (d > 0.5) {
    out = []; const grid = new Map(), cs = d;
    for (const p of pool) {
      const gx = Math.floor(p.x / cs), gy = Math.floor(p.y / cs); let ok = true;
      for (let ox = -1; ox <= 1 && ok; ox++) for (let oy = -1; oy <= 1 && ok; oy++)
        for (const q of grid.get((gx + ox) * 8192 + gy + oy) || []) if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 < d * d) { ok = false; break; }
      if (!ok) continue;
      out.push(p); const k = gx * 8192 + gy; (grid.get(k) || grid.set(k, []).get(k)).push(p);
      if (out.length >= n) return out;
    }
    d *= 0.8;
  }
  while (out.length < n) out.push(pool[out.length % pool.length]);
  return out;
}

const easeIn = (u) => u * u * u, easeOut = (u) => 1 - Math.pow(1 - u, 3);
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

function stepEnding(now) {
  const t = now - endStart, c = creature;
  if (state === "STRAIN" || state === "OVERLOAD") {
    if (t < T_OVERLOAD) {
      state = t < T_STRAIN ? "STRAIN" : "OVERLOAD";
      const k = easeOut(Math.min(1, t / 500));
      c.x = c.from.x + (W / 2 - c.from.x) * k; c.y = c.from.y + (H / 2 - c.from.y) * k;
      // attract every character toward the creature
      const u = reduceMotion ? 1 : easeIn(Math.min(1, t / T_OVERLOAD));
      for (const g of glyphs) {
        g.x = g.sx + (c.x + g.ox - g.sx) * u; g.y = g.sy + (c.y + g.oy - g.sy) * u;
        g.rot = g.srot + g.spin * u;
      }
      return;
    }
    state = "EXPLOSION";
    prepareSections();
    burst = { t0: now, bits: Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * Math.PI * 2 + Math.random() * 0.3, v: 320 + Math.random() * 320 })) };
    for (const g of glyphs) {
      g.ex = g.x; g.ey = g.y; g.erot = g.rot;
      const a = Math.atan2(g.y - c.y, g.x - c.x), d = 120 + Math.random() * 160;
      g.cx1 = g.x + Math.cos(a) * d; g.cy1 = g.y + Math.sin(a) * d;
    }
    if (reduceMotion) { finish(); return; }
  }
  if (state === "EXPLOSION") {
    // burst outward, then fall into four stacks (quadratic path; positions + rotation only)
    const u = Math.min(1, (t - T_OVERLOAD) / (T_STACKS - T_OVERLOAD)), e = easeOut(u), m = 1 - e;
    for (const g of glyphs) {
      g.x = m * m * g.ex + 2 * m * e * g.cx1 + e * e * g.hx;
      g.y = m * m * g.ey + 2 * m * e * g.cy1 + e * e * g.hy;
      g.rot = g.erot + (g.hrot - g.erot) * e;
    }
    if (u >= 1) {
      state = "RECOMPOSE"; burst.t1 = now;
      for (const g of glyphs) {
        const a = Math.atan2(g.hy - g.scy, g.hx - g.scx) + (Math.random() - 0.5), d = 40 + Math.random() * 80;
        g.cx2 = g.hx + Math.cos(a) * d; g.cy2 = g.hy + Math.sin(a) * d;
      }
    }
    return;
  }
  if (state === "RECOMPOSE") {
    // each stack bursts and its characters settle onto the black parts of their poster section
    const u = Math.min(1, (now - burst.t1) / T_RECOMPOSE), e = easeInOut(u), m = 1 - e;
    for (const g of glyphs) {
      g.x = m * m * g.hx + 2 * m * e * g.cx2 + e * e * g.dx;
      g.y = m * m * g.hy + 2 * m * e * g.cy2 + e * e * g.dy;
      g.rot = g.hrot * m;
    }
    // then the disc colour fades away and the characters turn black, sitting on the poster's shapes
    discFade = Math.max(0, Math.min(1, (now - burst.t1 - T_RECOMPOSE) / T_FADE));
    if (now - burst.t1 >= T_RECOMPOSE + T_FADE + T_HOLD) finish();
  }
}

function finish() {
  state = "POSTER";
  gameEl.style.transition = posterScreen.style.transition = `opacity ${reduceMotion ? 150 : 350}ms linear`;
  requestAnimationFrame(() => { gameEl.style.opacity = 0; posterScreen.style.opacity = 1; });
  setTimeout(() => { if (state === "POSTER") gameEl.hidden = true; }, 400);
  $("replayBtn").focus({ preventScroll: true });
}

// ---------- drawing ----------
function drawGlyphs() {
  ctx.font = `400 ${GLYPH_PX}px "${face.css}"`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const g of glyphs) {
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.rot);
    if (g.color && discFade < 1) {
      ctx.globalAlpha = 1 - discFade;
      ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(0, 0, DISC_R, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      const v = Math.round(255 * (1 - discFade));            // white → black
      ctx.fillStyle = `rgb(${v},${v},${v})`;
    } else ctx.fillStyle = "#000";
    ctx.fillText(g.ch, 0, 1);
    ctx.restore();
  }
}

function drawCreature(now) {
  const c = creature;
  let x = c.x, y = c.y;
  const ending = state === "STRAIN" || state === "OVERLOAD";
  if (ending && !reduceMotion) {
    const amp = state === "OVERLOAD" ? 4 : 2.5;
    x += (Math.random() - 0.5) * 2 * amp; y += (Math.random() - 0.5) * 2 * amp;
  }
  ctx.fillStyle = "#000";
  ctx.beginPath(); ctx.arc(x, y, c.r, 0, Math.PI * 2); ctx.fill();

  const eyeGap = Math.max(7, c.r * 0.32), eyeR = Math.max(5, c.r * 0.2);
  const ey = y - c.r * 0.08;
  const squeeze = state === "STRAIN" || (playing() && now - wallHit < 350);
  ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.2, eyeR * 0.42);
  for (const side of [-1, 1]) {
    const ex = x + side * eyeGap;
    if (squeeze) {                                   // >  <
      const s = eyeR * 0.85;
      ctx.beginPath();
      ctx.moveTo(ex + side * s * 0.6, ey - s); ctx.lineTo(ex - side * s * 0.6, ey); ctx.lineTo(ex + side * s * 0.6, ey + s);
      ctx.stroke();
    } else if (state === "OVERLOAD") {               // ×  ×
      const s = eyeR * 0.7;
      ctx.beginPath(); ctx.moveTo(ex - s, ey - s); ctx.lineTo(ex + s, ey + s); ctx.moveTo(ex + s, ey - s); ctx.lineTo(ex - s, ey + s); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(ex, ey, eyeR * 0.8, eyeR, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.arc(ex + c.look.x * eyeR * 0.35, ey + c.look.y * eyeR * 0.4, eyeR * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
    }
  }
}

function drawBurst(now) {
  const t = (now - burst.t0) / 1000;
  if (t > 0.45 || reduceMotion) return;
  ctx.fillStyle = "#000";
  for (const b of burst.bits) {
    const d = CREATURE_RMAX * 0.6 + b.v * t, rr = Math.max(0, 9 * (1 - t / 0.45));
    ctx.beginPath(); ctx.arc(creature.x + Math.cos(b.a) * d, creature.y + Math.sin(b.a) * d, rr, 0, Math.PI * 2); ctx.fill();
  }
}

const debug = new URLSearchParams(location.search).has("debug");
function drawDebug() {
  ctx.font = "11px ui-monospace, monospace"; ctx.textAlign = "left"; ctx.textBaseline = "top";
  const lines = [`source ${motionSource}  events ${shake.events}`,
    `motion ${diag.dm} (empty ${diag.dmNull})  orient ${diag.dor}`,
    `perm ${diag.perm}  ask ${typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function" ? "yes" : "no"}`,
    `https ${isSecureContext}  inApp ${inApp}  coarse ${coarse}`, `shake ${shake.ax.toFixed(1)}, ${shake.ay.toFixed(1)} m/s²`,
    `tilt ${tilt.x.toFixed(0)}°, ${tilt.y.toFixed(0)}°  base ${tilt.base == null ? "-" : tilt.base.toFixed(0)}`,
    `state ${state}  ${collected}/${need}`];
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(6, 40, 280, lines.length * 14 + 6);
  ctx.fillStyle = "#000"; lines.forEach((l, i) => ctx.fillText(l, 10, 43 + i * 14));
}

function frame(now) {
  const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
  if (playing()) { stepPhysics(dt / 2); if (playing()) stepPhysics(dt / 2); }
  else if (state !== "LOADING" && state !== "POSTER") stepEnding(now);

  ctx.clearRect(0, 0, W, H);
  if (state !== "LOADING" && face) {
    drawGlyphs();
    if (burst) drawBurst(now);
    else drawCreature(now);
    if (debug) drawDebug();
  }
  requestAnimationFrame(frame);
}

// ---------- boot ----------
(async function boot() {
  resize();
  setupInput();
  requestAnimationFrame(frame);
  loadedFaces = await loadFonts();
  if (!loadedFaces.length) {
    hint.innerHTML = "<span>Typefaces could not be loaded here, so the game is paused (no substitute fonts are used).</span>";
    shakeBtn.hidden = motionBtn.hidden = true;
    return;
  }
  $("note").textContent =
    `${loadedFaces.length} licensed regular faces loaded via Adobe Fonts. Poster text is reviewed local copy; no runtime AI.`;
  newRound();
})();

// debug hook for testing (not used by the UI)
window.__tp = {
  get state() { return state; }, get face() { return face && face.name; }, get collected() { return collected; },
  get need() { return need; }, get total() { return glyphs.length; },
  get pos() { return creature && { x: Math.round(creature.x), y: Math.round(creature.y), r: +creature.r.toFixed(1) }; },
  glyphPx: GLYPH_PX,
  convertAll() { for (const g of glyphs) if (!g.color && collected < need) convert(g); },
};
