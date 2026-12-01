import { SPECIMEN } from "./content.js";

const $ = (id) => document.getElementById(id);

// Step a CSS size variable down (within the spec's allowed range) until the element fits.
function fitVar(el, prop, max, min, step, overflows) {
  let v = max;
  el.style.setProperty(prop, v);
  while (overflows(el) && v - step >= min - 1e-6) { v = +(v - step).toFixed(3); el.style.setProperty(prop, v); }
  return { value: v, ok: !overflows(el) };
}
const overX = (el) => el.scrollWidth > el.clientWidth + 0.5;
const overY = (el) => el.scrollHeight > el.clientHeight + 0.5;
const overXY = (el) => overX(el) || overY(el);

// Optical fitting of the expressive compositions (static poster only): shrink the whole
// group uniformly until every glyph sits inside its fixed slot.
function fitComposition(slot) {
  const spans = [...slot.querySelectorAll("span")];
  const fits = () => {
    const r = slot.getBoundingClientRect();
    return spans.every((s) => { const b = s.getBoundingClientRect(); return b.left >= r.left - 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5 && b.bottom <= r.bottom + 0.5; });
  };
  let f = 1; slot.style.setProperty("--fit", f);
  while (!fits() && f > 0.5) { f = +(f - 0.03).toFixed(2); slot.style.setProperty("--fit", f); }
  return f;
}

export function renderPoster(face, accent) {
  const sheet = document.querySelector(".sheet");
  sheet.style.setProperty("--face", `"${face.css}"`);
  sheet.style.setProperty("--accent", accent);

  const spec = $("pSpecimen");
  spec.innerHTML = "";
  for (const line of [SPECIMEN.upper, SPECIMEN.lower, SPECIMEN.digits, SPECIMEN.punct]) {
    const d = document.createElement("div"); d.textContent = line; spec.appendChild(d);
  }
  $("pTitle").textContent = face.classification;
  $("pSub").textContent = face.name;
  $("pHistory").textContent = face.history;
  $("pApps").textContent = face.applications;

  const report = {
    specimen: fitVar(spec, "--fs", 11, 9, 0.25, overX),
    title: fitVar($("pTitle"), "--fs", 48, 42, 0.5, overX),
    subtitle: fitVar($("pSub"), "--fs", 30, 25, 0.5, overX),
    history: fitVar(document.querySelector(".p-history"), "--fs", 10, 9, 0.25, overY),
    applications: fitVar(document.querySelector(".p-apps"), "--fs", 8, 7, 0.25, overY),
    compA: fitComposition($("pCompA")),
    compB: fitComposition($("pCompB")),
  };
  window.__posterFit = report;
  return report;
}
