import { FACES, PALETTE, GAME_GLYPHS } from "./content.js";
import { renderPoster } from "./poster.js";

// ---------- constants ----------
const GLYPH_PX = 16;               // locked glyph font size (CSS px) — never animated
const DISC_R = GLYPH_PX * 0.78;    // collected disc radius, fixed
const HIT_R = GLYPH_PX * 0.5;      // glyph collision radius
const CREATURE_R0 = 22;
const CLEARANCE = 24;              // px each side at overload threshold
const STRAIN_MS = 1500, OVERLOAD_MS = 3000, BURST_MS = 1000;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const canvas = $("canvas"), ctx = canvas.getContext("2d");
const hint = $("hint"), motionBtn = $("motionBtn"), shakeBtn = $("shakeBtn");
const gameEl = $("game"), posterScreen = $("posterScreen");

// ---------- state ----------
let W = 0, H = 0, DPR = 1;
let loadedFaces = [];
let face = null;
let state = "LOADING";             // LOADING → READY → FEEDING → STRAIN → OVERLOAD → EXPLOSION → POSTER
let glyphs = [];
let creature = null;
let collected = 0, target = 60;
let colorCounts = new Map();
let overloadStart = 0;
let burst = null;
let motionSource = "none";
let motionNeedsTap = false;      // iOS-style permission prompt available and not yet granted
const acc = { x: 0, y: 0, gx: 0, gy: 0, hasGravityFree: false };
const drag = { active: false, x: 0, y: 0, id: null };
let last = performance.now();
let raf = 0;

// ---------- fonts: only faces that genuinely load are eligible ----------
async function loadFonts() {
  const kit = $("kit");
  if (!kit.sheet) await new Promise((res) => { kit.addEventListener("load", res, { once: true }); kit.addEventListener("error", res, { once: true }); });
  const results = await Promise.all(FACES.map(async (f) => {
    try {
      const spec = `400 ${GLYPH_PX}px "${f.css}"`;
      const loaded = await Promise.race([
        document.fonts.load(spec, "Ag&@"),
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
  if (creature) clampCreature();
}
const maxRadius = () => Math.max(CREATURE_R0 + 10, (Math.min(W, H) - 2 * CLEARANCE) / 2);

function scatterGlyphs() {
  glyphs = [];
  const cell = GLYPH_PX * 2.1;
  const cols = Math.floor((W - 16) / cell), rows = Math.floor((H - 16) / cell);
  const ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
  const sx = W / 2, sy = H * 0.72;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    // jitter inside the cell keeps glyphs non-overlapping
    const x = ox + (c + 0.5) * cell + (Math.random() - 0.5) * cell * 0.36;
    const y = oy + (r + 0.5) * cell + (Math.random() - 0.5) * cell * 0.36;
    if (Math.hypot(x - sx, y - sy) < CREATURE_R0 + 30) continue;   // keep the start zone clear
    if (y < 40 && Math.abs(x - W / 2) < 70) continue;                // keep the instruction legible
    glyphs.push({
      ch: GAME_GLYPHS[Math.floor(Math.random() * GAME_GLYPHS.length)],
      x, y, rot: (Math.random() - 0.5) * 1.4, color: null,
    });
  }
  // the creature must be able to finish: target ≤ 40 % of glyphs, ≥ 20
  target = Math.max(20, Math.min(90, Math.round(glyphs.length * 0.3)));
}

function newRound() {
  face = loadedFaces[Math.floor(Math.random() * loadedFaces.length)];
  document.documentElement.style.setProperty("--face", `"${face.css}"`);
  collected = 0; colorCounts = new Map(); burst = null;
  creature = { x: W / 2, y: H * 0.72, vx: 0, vy: 0, r: CREATURE_R0, look: { x: 0, y: 0 } };
  scatterGlyphs();
  state = "READY";
  setHint();
  gameEl.style.transition = "none";
  gameEl.hidden = false; gameEl.style.opacity = 1;
  posterScreen.hidden = true;
}

function setHint() {
  const fallback = motionSource !== "device";
  hint.innerHTML = state === "READY" || state === "FEEDING"
    ? `<span>Shake to feed${fallback ? " · or drag" : ""}</span>` : "";
  const playing = state === "READY" || state === "FEEDING";
  shakeBtn.hidden = !(fallback && playing);
  if (!playing) motionBtn.hidden = true;
  else if (motionNeedsTap && motionSource !== "device") motionBtn.hidden = false;
}

// ---------- input ----------
function onMotion(e) {
  const a = e.acceleration, g = e.accelerationIncludingGravity;
  let ax, ay;
  if (a && a.x != null) { ax = a.x; ay = a.y; acc.hasGravityFree = true; }
  else if (g && g.x != null) {
    // high-pass: remove slowly varying gravity
    acc.gx += (g.x - acc.gx) * 0.1; acc.gy += (g.y - acc.gy) * 0.1;
    ax = g.x - acc.gx; ay = g.y - acc.gy;
  } else return;
  if (motionSource !== "device") { motionSource = "device"; setHint(); }
  // device axes → screen axes, respecting orientation
  const ang = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * Math.PI / 180;
  const sx = ax * Math.cos(ang) + ay * Math.sin(ang);
  const sy = -(-ax * Math.sin(ang) + ay * Math.cos(ang));
  // smoothing
  acc.x += (sx - acc.x) * 0.35; acc.y += (sy - acc.y) * 0.35;
}

function enableDeviceMotion() {
  window.addEventListener("devicemotion", onMotion);
}

async function requestMotion() {
  try {
    const res = await DeviceMotionEvent.requestPermission();
    motionNeedsTap = false;
    if (res === "granted") { enableDeviceMotion(); motionBtn.hidden = true; }
    else { motionBtn.hidden = true; motionSource = "fallback"; setHint(); }
  } catch { motionBtn.hidden = true; motionSource = "fallback"; setHint(); }
}

function setupInput() {
  if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
    motionNeedsTap = true; motionBtn.hidden = false;   // iOS: permission must come from a tap
    motionBtn.addEventListener("click", requestMotion);
  } else if ("DeviceMotionEvent" in window) {
    enableDeviceMotion();
  }
  motionSource = "fallback"; setHint();   // until real motion data arrives

  shakeBtn.addEventListener("click", () => simulateShake());
  canvas.addEventListener("pointerdown", (e) => {
    if (!(state === "READY" || state === "FEEDING")) return;
    drag.active = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => { if (drag.active && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; } });
  const end = (e) => { if (e.pointerId === drag.id) drag.active = false; };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  window.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (k && (state === "READY" || state === "FEEDING")) { creature.vx += k[0] * 260; creature.vy += k[1] * 260; e.preventDefault(); }
  });
  $("replayBtn").addEventListener("click", () => { newRound(); });
  $("saveBtn").addEventListener("click", () => window.print());
  window.addEventListener("resize", resize);
}

function simulateShake() {
  if (!(state === "READY" || state === "FEEDING")) return;
  const a = Math.random() * Math.PI * 2, s = 380 + Math.random() * 260;
  creature.vx += Math.cos(a) * s; creature.vy += Math.sin(a) * s;
}

// ---------- simulation ----------
function clampCreature() {
  const r = creature.r;
  const minX = Math.min(r, W / 2), maxX = Math.max(W - r, W / 2);
  const minY = Math.min(r, H / 2), maxY = Math.max(H - r, H / 2);
  if (creature.x < minX) { creature.x = minX; creature.vx = Math.abs(creature.vx) * 0.5; }
  if (creature.x > maxX) { creature.x = maxX; creature.vx = -Math.abs(creature.vx) * 0.5; }
  if (creature.y < minY) { creature.y = minY; creature.vy = Math.abs(creature.vy) * 0.5; }
  if (creature.y > maxY) { creature.y = maxY; creature.vy = -Math.abs(creature.vy) * 0.5; }
}

function radiusFor(n) {
  const t = Math.min(1, n / target);
  return CREATURE_R0 + (maxRadius() - CREATURE_R0) * Math.pow(t, 0.75);
}

function stepFeeding(dt) {
  const c = creature;
  // shake → force (m/s² scaled to px/s²), bounded
  const gain = 240;
  let fx = acc.x * gain, fy = acc.y * gain;
  const fm = Math.hypot(fx, fy), fmax = 6000;
  if (fm > fmax) { fx *= fmax / fm; fy *= fmax / fm; }
  acc.x *= Math.pow(0.02, dt); acc.y *= Math.pow(0.02, dt);   // decay between events
  if (drag.active) { fx += (drag.x - c.x) * 40 - c.vx * 8; fy += (drag.y - c.y) * 40 - c.vy * 8; }
  c.vx += fx * dt; c.vy += fy * dt;
  const damp = Math.pow(0.12, dt);                             // time-based damping
  c.vx *= damp; c.vy *= damp;
  const vmax = 1400, vm = Math.hypot(c.vx, c.vy);
  if (vm > vmax) { c.vx *= vmax / vm; c.vy *= vmax / vm; }
  c.x += c.vx * dt; c.y += c.vy * dt;
  clampCreature();
  if (vm > 30 && state === "READY") { state = "FEEDING"; }

  // collisions: count each glyph once
  for (const g of glyphs) {
    if (g.color) continue;
    if (Math.hypot(g.x - c.x, g.y - c.y) < c.r + HIT_R) {
      const col = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      g.color = col.hex;
      colorCounts.set(col.hex, (colorCounts.get(col.hex) || 0) + 1);
      collected++;
      c.r = Math.max(c.r, radiusFor(collected));               // monotonic growth
    }
  }
  if (c.r >= maxRadius() - 0.5 || collected >= target) {
    c.r = maxRadius();
    startOverload();
  }
  // eyes look along motion
  const lx = vm > 20 ? c.vx / vm : 0, ly = vm > 20 ? c.vy / vm : 0;
  c.look.x += (lx - c.look.x) * Math.min(1, dt * 8); c.look.y += (ly - c.look.y) * Math.min(1, dt * 8);
}

function startOverload() {
  state = "STRAIN"; overloadStart = performance.now(); drag.active = false;
  creature.vx = creature.vy = 0; creature.from = { x: creature.x, y: creature.y };
  setHint();
}

function stepOverload(now) {
  const t = now - overloadStart;
  const c = creature;
  // recenter within the first 400 ms so the 24 px clearance is visually even
  const k = Math.min(1, t / 400), e = 1 - Math.pow(1 - k, 3);
  c.x = c.from.x + (W / 2 - c.from.x) * e; c.y = c.from.y + (H / 2 - c.from.y) * e;
  c.r = maxRadius();
  if (t >= STRAIN_MS && state === "STRAIN") state = "OVERLOAD";
  if (t >= OVERLOAD_MS) startExplosion(now);
}

function startExplosion(now) {
  state = "EXPLOSION";
  const accent = pickAccent();
  posterScreen.style.transition = "none";
  posterScreen.hidden = false; posterScreen.style.opacity = 0;   // laid out but invisible
  renderPoster(face, accent);                                    // fit text to the fixed slots
  const rect = $("poster").getBoundingClientRect();
  const cx = W / 2, cy = H / 2;
  const n = glyphs.length;
  const cols = Math.max(1, Math.round(Math.sqrt(n * rect.width / rect.height)));
  const rows = Math.ceil(n / cols);
  const order = glyphs.map((g, i) => i).sort(() => Math.random() - 0.5);
  order.forEach((gi, k) => {
    const g = glyphs[gi];
    const col = k % cols, row = Math.floor(k / cols);
    g.sx = g.x; g.sy = g.y;
    const a = Math.atan2(g.y - cy, g.x - cx) + (Math.random() - 0.5) * 0.6;
    const d = 60 + Math.random() * 160;
    g.mx = g.x + Math.cos(a) * d; g.my = g.y + Math.sin(a) * d;
    g.tx = rect.left + (col + 0.5) * rect.width / cols;
    g.ty = rect.top + (row + 0.5) * rect.height / rows;
  });
  burst = { t0: now, bits: Array.from({ length: 16 }, (_, i) => ({ a: (i / 16) * Math.PI * 2 + Math.random() * 0.3, v: 300 + Math.random() * 300 })) };
}

function stepExplosion(now) {
  const t = now - burst.t0;
  const dur = reduceMotion ? 0 : BURST_MS;
  const k = dur ? Math.min(1, t / dur) : 1;
  for (const g of glyphs) {
    // positions only: scatter (first 35 %), then regroup toward the poster area
    if (k < 0.35) {
      const u = k / 0.35, e = 1 - Math.pow(1 - u, 3);
      g.x = g.sx + (g.mx - g.sx) * e; g.y = g.sy + (g.my - g.sy) * e;
    } else {
      const u = (k - 0.35) / 0.65, e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      g.x = g.mx + (g.tx - g.mx) * e; g.y = g.my + (g.ty - g.my) * e;
    }
  }
  if (k >= 1 && state === "EXPLOSION") {
    state = "POSTER";
    // switch to the separate static poster composition (cross-fade; no scaling)
    gameEl.style.transition = posterScreen.style.transition = `opacity ${reduceMotion ? 150 : 300}ms linear`;
    requestAnimationFrame(() => { gameEl.style.opacity = 0; posterScreen.style.opacity = 1; });
    setTimeout(() => { if (state === "POSTER") gameEl.hidden = true; }, 360);
    $("replayBtn").focus({ preventScroll: true });
  }
}

function pickAccent() {
  let best = PALETTE[0].hex, n = -1;
  for (const p of PALETTE) { const c = colorCounts.get(p.hex) || 0; if (c > n) { n = c; best = p.hex; } }
  return best;
}

// ---------- drawing ----------
function drawGlyphs() {
  ctx.font = `400 ${GLYPH_PX}px "${face.css}"`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const g of glyphs) {
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.rot);
    if (g.color) {
      ctx.fillStyle = g.color; ctx.beginPath(); ctx.arc(0, 0, DISC_R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
    } else ctx.fillStyle = "#000";
    ctx.fillText(g.ch, 0, 1);
    ctx.restore();
  }
}

function drawCreature(now) {
  const c = creature;
  let x = c.x, y = c.y;
  if ((state === "STRAIN" || state === "OVERLOAD") && !reduceMotion) {
    const amp = state === "OVERLOAD" ? 4 : 2.5;
    x += (Math.random() - 0.5) * 2 * amp; y += (Math.random() - 0.5) * 2 * amp;
  }
  ctx.fillStyle = "#000";
  ctx.beginPath(); ctx.arc(x, y, c.r, 0, Math.PI * 2); ctx.fill();

  const eyeGap = Math.max(7, c.r * 0.3), eyeR = Math.max(5, c.r * 0.16);
  const ey = y - c.r * 0.08;
  ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2.5, eyeR * 0.45);
  for (const side of [-1, 1]) {
    const ex = x + side * eyeGap;
    if (state === "STRAIN") {                       // >  <
      const s = eyeR * 0.9;
      ctx.beginPath();
      ctx.moveTo(ex + side * s * 0.6, ey - s); ctx.lineTo(ex - side * s * 0.6, ey); ctx.lineTo(ex + side * s * 0.6, ey + s);
      ctx.stroke();
    } else if (state === "OVERLOAD") {              // ×  ×
      const s = eyeR * 0.75;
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
  const r0 = creature.r;
  ctx.fillStyle = "#000";
  for (const b of burst.bits) {
    const d = r0 * 0.6 + b.v * t, rr = Math.max(0, 10 * (1 - t / 0.45));
    ctx.beginPath(); ctx.arc(W / 2 + Math.cos(b.a) * d, H / 2 + Math.sin(b.a) * d, rr, 0, Math.PI * 2); ctx.fill();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state === "READY" || state === "FEEDING") stepFeeding(dt);
  else if (state === "STRAIN" || state === "OVERLOAD") stepOverload(now);
  else if (state === "EXPLOSION" || state === "POSTER") { if (burst) stepExplosion(now); }

  ctx.clearRect(0, 0, W, H);
  if (state !== "LOADING" && face) {
    drawGlyphs();
    if (state === "EXPLOSION" || state === "POSTER") drawBurst(now);
    else drawCreature(now);
  }
  raf = requestAnimationFrame(frame);
}

// ---------- boot ----------
(async function boot() {
  resize();
  setupInput();
  raf = requestAnimationFrame(frame);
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
window.__tp = { get state() { return state; }, get face() { return face && face.name; }, get collected() { return collected; }, get target() { return target; }, glyphPx: GLYPH_PX,
  feedAll() { for (const g of glyphs) if (!g.color) { creature.x = g.x; creature.y = g.y; stepFeeding(0.001); if (state !== "READY" && state !== "FEEDING") break; } } };
