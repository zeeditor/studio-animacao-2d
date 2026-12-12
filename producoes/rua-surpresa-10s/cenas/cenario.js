// Cenário: rua residencial brasileira ao fim da tarde (luz quente vinda da direita).
// Camadas com paralaxe: céu, nuvens, pipa, morro, árvores distantes, casas, rua (muros/calçada), frente (postes/fios).
import { P, rng, lerp, f, closedPath, openPath, deg } from './util.js';

const OL = '#3a2a24';
const r = rng(2024);
const rr = (a, b) => a + (b - a) * r();
const pick = arr => arr[Math.floor(r() * arr.length)];

// ---------- helpers ----------
const rect = (x, y, w, h, fill, o = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${o}/>`;
const st = (w = 3, c = OL) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`;
const pth = (d, fill, o = '') => `<path d="${d}" fill="${fill}" ${o}/>`;

/** Folhagem orgânica (Paper.js: união de círculos) → path */
function blob(cx, cy, w, h, n, seed, rmin = 0.18, rmax = 0.32) {
  const R = rng(seed); paper.project.activeLayer.removeChildren();
  let u = null;
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.5;
    const rad = (rmin + R() * (rmax - rmin)) * Math.min(w, h);
    const c = new paper.Path.Circle(new paper.Point(cx + Math.cos(a) * d * w, cy + Math.sin(a) * d * h * 0.8), rad);
    if (!u) u = c; else { const nn = u.unite(c); u.remove(); c.remove(); u = nn; }
  }
  const d = u.pathData; u.remove(); return d;
}

/** Telhado de telha colonial (padrão) */
function roof(x, y, w, h, over = 30, cor = '#b5532f') {
  const d = `M${x - over} ${y + h} L${x + w * 0.5} ${y} L${x + w + over} ${y + h} Z`;
  return pth(d, 'url(#telha)', st(3)) + pth(d, cor, 'opacity=".25"') +
    `<path d="M${x - over} ${y + h} L${x + w + over} ${y + h}" stroke="#7a2f18" stroke-width="10"/>` +
    rect(x - over, y + h + 4, w + over * 2, 22, 'rgba(40,20,10,.28)');
}
function roofFlat(x, y, w, h, over = 26) {   // telhado de uma água visto de frente
  const d = `M${x - over} ${y + h} L${x - over * 0.4} ${y} L${x + w + over * 0.4} ${y} L${x + w + over} ${y + h} Z`;
  return pth(d, 'url(#telha)', st(3)) + `<path d="M${x - over} ${y + h} L${x + w + over} ${y + h}" stroke="#7a2f18" stroke-width="9"/>` +
    rect(x - over * .6, y + h + 4, w + over * 1.2, 20, 'rgba(40,20,10,.28)');
}
function window_(x, y, w, h, { grade = true, frame = '#f4efe6', glass = '#7fb2c9', shutter = null, sill = true, plant = false } = {}) {
  let s = '';
  if (shutter) { s += rect(x - w * 0.42, y, w * 0.38, h, shutter, st(3)) + rect(x + w + w * 0.04, y, w * 0.38, h, shutter, st(3));
    for (let i = 1; i < 6; i++) { s += `<path d="M${x - w * .4} ${y + i * h / 6}h${w * .34}M${x + w + w * .06} ${y + i * h / 6}h${w * .34}" stroke="${OL}" stroke-width="2" opacity=".5"/>`; } }
  s += rect(x - 8, y - 8, w + 16, h + 16, frame, st(3));
  s += rect(x, y, w, h, glass, st(2.5));
  s += `<path d="M${x} ${y + h * .55}L${x + w * .55} ${y}L${x + w * .8} ${y}L${x} ${y + h * .85}Z" fill="#fff" opacity=".22"/>`;
  s += rect(x, y, w, 14, 'rgba(0,0,0,.18)');
  s += `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${frame}" stroke-width="7"/>`;
  if (grade) { for (let i = 1; i < 6; i++) s += `<path d="M${x + i * w / 6} ${y - 4}v${h + 8}" stroke="#2f2f35" stroke-width="4"/>`;
    s += `<path d="M${x - 4} ${y + h * .25}h${w + 8}M${x - 4} ${y + h * .75}h${w + 8}" stroke="#2f2f35" stroke-width="4"/>`; }
  if (sill) s += rect(x - 16, y + h + 6, w + 32, 14, '#e9e2d4', st(3));
  if (plant) { for (let i = 0; i < 3; i++) { const px = x + w * (0.2 + i * 0.3);
    s += pth(`M${px - 18} ${y + h + 6}l6 26h24l6 -26z`, '#c0623b', st(2.5));
    s += pth(blob(px, y + h - 10, 50, 40, 6, 100 + i + x | 0, .25, .4), pick(['#4f8a3c', '#5e9e44', '#3f7a35']), st(2.5));
    if (r() > .4) for (let k = 0; k < 4; k++) s += `<circle cx="${f(px + rr(-16, 16))}" cy="${f(y + h - 10 + rr(-14, 10))}" r="5" fill="${pick(['#e8475f', '#f6c445', '#ffffff'])}"/>`; } }
  return s;
}
function door(x, y, w, h, cor = '#7a4b2a') {
  let s = rect(x - 10, y - 10, w + 20, h + 10, '#efe8da', st(3)) + rect(x, y, w, h, cor, st(3));
  s += rect(x + 14, y + 16, w - 28, h * .38, 'rgba(0,0,0,.14)', st(2)) + rect(x + 14, y + h * .5, w - 28, h * .42, 'rgba(0,0,0,.14)', st(2));
  s += `<circle cx="${x + w - 18}" cy="${y + h * .52}" r="6" fill="#e2c46a" ${st(2)}/>`;
  return s;
}
function caixaDagua(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` + rect(-70, 20, 140, 16, '#8d8d8d', st(3)) +
    pth('M-62 20 L-54 -60 Q0 -74 54 -60 L62 20 Z', '#2f78c4', st(3.5)) + pth('M-54 -60 Q0 -74 54 -60 Q0 -48 -54 -60Z', '#5aa2e6', st(3)) +
    pth('M20 -58 L28 16 L44 16 L40 -56Z', '#fff', 'opacity=".18"') + `<path d="M-60 -10 Q0 0 60 -10" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".5"/></g>`;
}
function grade(x, y, w, h, ornate = false) {
  let s = `<path d="M${x} ${y}h${w}M${x} ${y + h}h${w}" stroke="#26262c" stroke-width="7"/>`;
  for (let i = 0; i <= Math.floor(w / 26); i++) {
    const px = x + i * 26;
    s += `<path d="M${px} ${y}v${h}" stroke="#26262c" stroke-width="5"/>`;
    s += `<path d="M${px - 6} ${y + 6} l6 -14 l6 14" fill="#26262c"/>`;
    if (ornate && i % 2) s += `<circle cx="${px + 13}" cy="${y + h * .5}" r="9" fill="none" stroke="#26262c" stroke-width="4"/>`;
  }
  return s;
}
function textura(x, y, w, h, cor, n = 40, seed = 1) {   // manchas sutis de reboco
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += `<ellipse cx="${f(x + R() * w)}" cy="${f(y + R() * h)}" rx="${f(10 + R() * 40)}" ry="${f(4 + R() * 14)}" fill="${cor}" opacity="${f(.05 + R() * .08)}"/>`;
  return s;
}
function fissuras(x, y, w, h, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < 3; i++) { let px = x + R() * w, py = y + R() * h * .5; let d = `M${f(px)} ${f(py)}`;
    for (let k = 0; k < 4; k++) { px += (R() - .5) * 30; py += 10 + R() * 18; d += `L${f(px)} ${f(py)}`; }
    s += `<path d="${d}" stroke="${OL}" stroke-width="1.6" fill="none" opacity=".35"/>`; }
  return s;
}

// ---------- defs (padrões e gradientes) ----------
export function defs() {
  return `
  <linearGradient id="gCeu" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d8fd6"/><stop offset=".45" stop-color="#79b9e6"/><stop offset=".78" stop-color="#f6d9a6"/><stop offset="1" stop-color="#ffc98a"/></linearGradient>
  <radialGradient id="gSol" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7d6" stop-opacity="1"/><stop offset=".25" stop-color="#ffe7a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  <radialGradient id="gBrilho" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe6"/><stop offset=".18" stop-color="#9ff7e8" stop-opacity=".95"/><stop offset=".5" stop-color="#3fd6c8" stop-opacity=".35"/><stop offset="1" stop-color="#3fd6c8" stop-opacity="0"/></radialGradient>
  <radialGradient id="gSombra" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a1f30" stop-opacity=".55"/><stop offset="1" stop-color="#2a1f30" stop-opacity="0"/></radialGradient>
  <linearGradient id="gAsfalto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57575f"/><stop offset="1" stop-color="#3f3f47"/></linearGradient>
  <linearGradient id="gNevoa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bcd8ee" stop-opacity="0"/><stop offset="1" stop-color="#f3dcc0" stop-opacity=".75"/></linearGradient>
  <linearGradient id="gInterior" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f2a"/><stop offset="1" stop-color="#6a5446"/></linearGradient>
  <pattern id="telha" width="44" height="30" patternUnits="userSpaceOnUse">
    <rect width="44" height="30" fill="#c4643a"/><path d="M0 30 Q11 12 22 30 Q33 12 44 30" fill="#a9512c"/><path d="M0 30 Q11 12 22 30" fill="none" stroke="#7d3519" stroke-width="2"/><path d="M22 30 Q33 12 44 30" fill="none" stroke="#7d3519" stroke-width="2"/><path d="M4 26 Q11 16 18 24" fill="none" stroke="#e08a5c" stroke-width="2.5" opacity=".7"/></pattern>
  <pattern id="calcada" width="150" height="70" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)">
    <rect width="150" height="70" fill="#d8d0c2"/><path d="M0 0H150M0 0V70" stroke="#b6ad9e" stroke-width="3"/><circle cx="40" cy="30" r="2" fill="#a59c8c"/><circle cx="110" cy="52" r="1.6" fill="#a59c8c"/></pattern>
  <pattern id="pedra" width="60" height="40" patternUnits="userSpaceOnUse">
    <rect width="60" height="40" fill="#cfc4b0"/><path d="M0 20h60M30 0v20M0 20v20M60 20v20" stroke="#b1a690" stroke-width="2"/></pattern>
  <pattern id="ondulada" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#b9bcc2"/><rect width="24" height="7" fill="#9a9ea6"/><rect y="7" width="24" height="3" fill="#d7dade"/></pattern>
  <pattern id="ripas" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#e7dcc6"/><rect y="24" width="30" height="6" fill="#c9bb9f"/></pattern>
  <pattern id="asfaltoP" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="url(#gAsfalto)"/><circle cx="12" cy="18" r="1.6" fill="#77777f"/><circle cx="52" cy="44" r="1.3" fill="#2f2f36"/><circle cx="66" cy="12" r="1.2" fill="#7c7c86"/><circle cx="30" cy="66" r="1.5" fill="#33333b"/></pattern>
  <filter id="desfoque" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="desfoqueF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>`;
}

// ---------- camadas ----------
export function construir() {
  paper.setup(new paper.Size(10, 10));
  const L = {};

  // NUVENS (paralaxe 0.08)
  let s = '';
  for (let i = 0; i < 7; i++) {
    const cx = -200 + i * 520 + rr(-80, 80), cy = rr(-1500, -1250), w = rr(280, 460);
    const d = blob(cx, cy, w, w * 0.32, 9, 300 + i, .22, .34);
    s += pth(d, '#ffffff', 'opacity=".92"') + pth(d, '#f7e2c8', `opacity=".55" transform="translate(-10 14)"`) + pth(d, '#ffffff', `opacity=".9" transform="translate(8 -6) scale(1)"`);
  }
  L.nuvens = s;

  // MORRO com casinhas (0.25)
  s = '';
  const morro = openPath([P(-600, -760), P(-200, -900), P(300, -1060), P(800, -1130), P(1300, -1060), P(1800, -1180), P(2300, -1100), P(2800, -960), P(3300, -1020), P(3800, -880)]) + ' L3800 -300 L-600 -300 Z';
  s += pth(morro, '#7fa77a');
  for (let i = 0; i < 260; i++) {
    const x = rr(-500, 3700); const top = -1150 + Math.abs(Math.sin(x / 700)) * 90 + 60;
    const y = rr(top + 20, -720); const w = rr(26, 48), h = rr(22, 40);
    s += rect(x, y, w, h, pick(['#e9c46a', '#f4a261', '#e76f51', '#a8dadc', '#f1faee', '#cdb4db', '#ffb4a2', '#b5e48c']), `stroke="#6f6f6f" stroke-width="1.5"`);
    s += rect(x + w * .3, y + h * .35, w * .22, h * .3, '#5b6b7a');
    if (r() > .6) s += rect(x + w * .2, y - 8, w * .3, 8, '#3d7fc2');
  }
  for (let i = 0; i < 40; i++) s += pth(blob(rr(-500, 3700), rr(-1080, -760), 70, 50, 5, 500 + i), pick(['#5e8f55', '#6c9d5c', '#4f7f49']));
  s += rect(-600, -1300, 4400, 1000, 'url(#gNevoa)');
  L.morro = s;

  // ÁRVORES DISTANTES + torre de igreja (0.5)
  s = '';
  s += `<g transform="translate(900 -760)">` + rect(-40, -380, 80, 380, '#efe6d6', st(2.5, '#8a7d70')) + pth('M-52 -380 L0 -470 L52 -380Z', '#c46d4a', st(2.5, '#8a7d70')) +
    rect(-14, -330, 28, 50, '#7a8e9e') + `<path d="M0 -470v-40M-14 -496h28" stroke="#8a7d70" stroke-width="5"/></g>`;
  for (let i = 0; i < 22; i++) {
    const x = -400 + i * 180 + rr(-40, 40), y = rr(-760, -700), w = rr(160, 260);
    s += `<path d="M${x} ${y}v${-w * .5}" stroke="#6d5a4b" stroke-width="10"/>` + pth(blob(x, y - w * .62, w, w * .7, 9, 700 + i), pick(['#5f9a57', '#6aa65f', '#548d4c']), st(2.5, '#46703f'));
  }
  s += rect(-600, -1100, 4400, 420, 'url(#gNevoa)', 'opacity=".55"');
  L.distante = s;

  // CASAS (0.88) — fachadas por trás dos muros
  s = '';
  // A: sobrado azul
  s += `<g>` + rect(-420, -1180, 820, 1120, '#9ec9de', st(3)) + textura(-420, -1180, 820, 1120, '#4a7f99', 50, 11) +
    roofFlat(-420, -1290, 820, 110) + window_(-330, -1080, 170, 190, { grade: false, shutter: '#4f7fa8' }) + window_(80, -1080, 170, 190, { grade: false, shutter: '#4f7fa8', plant: true }) +
    rect(-430, -860, 840, 22, '#e8e1d2', st(3)) + grade(-410, -980, 800, 120) +
    window_(-300, -720, 200, 230, { plant: true }) + door(60, -760, 150, 300) + rect(-210, -1250, 120, 70, '#d0d4d8', st(3)) + `</g>`;
  s += caixaDagua(260, -1310, .9);
  // B: casa salmão térrea
  s += rect(430, -880, 900, 820, '#f2a98c', st(3)) + textura(430, -880, 900, 820, '#b05a3c', 40, 12) + roof(400, -1180, 960, 300) +
    window_(560, -760, 220, 200, { plant: true }) + window_(980, -760, 220, 200, { shutter: '#3f8f6f' }) + caixaDagua(1180, -1140, .85) +
    `<path d="M700 -1180 v-120 M660 -1300 h80 M680 -1290 l20 -40 l20 40" stroke="#555" stroke-width="5" fill="none"/>`;
  // D: casa amarela (a da surpresa) com varanda
  s += rect(1980, -980, 1040, 920, '#f6d36b', st(3)) + textura(1980, -980, 1040, 920, '#b68a1e', 60, 13) + roof(1950, -1300, 1100, 320, 40) +
    window_(2080, -840, 220, 230, { shutter: '#3e8a5a', grade: true }) + door(2420, -900, 170, 320, '#3e8a5a') + window_(2700, -840, 220, 230, { shutter: '#3e8a5a', plant: true }) +
    rect(1990, -600, 1020, 26, '#efe6d6', st(3)) + rect(2010, -574, 22, 520, '#efe6d6', st(3)) + rect(2980, -574, 22, 520, '#efe6d6', st(3)) +
    caixaDagua(2240, -1260, .9) + `<g transform="translate(2850 -1200)"><ellipse cx="0" cy="0" rx="40" ry="46" fill="#ddd" ${st(3)} transform="rotate(-25)"/><path d="M0 0 L30 20" stroke="#555" stroke-width="5"/></g>`;
  L.casas = s;

  // RUA (1.0): muros, mercadinho, calçada, guia, asfalto, árvores
  s = '';
  // jardim da casa D atrás do muro (arbustos e mangueira)
  s += `<g id="jardimD">` + `<path d="M2780 -330 C2770 -700 2800 -900 2790 -1040" stroke="#6b4a33" stroke-width="40" fill="none"/>` +
    pth(blob(2790, -1180, 520, 420, 16, 901, .2, .3), '#3f8f45', st(3, '#2a5c2e')) + pth(blob(2820, -1220, 380, 280, 10, 902, .2, .3), '#58a956', 'opacity=".8"') + `</g>`;
  s += `<g id="arbustoD">` + pth(blob(2440, -360, 420, 220, 14, 903, .22, .34), '#3f8f45', st(3, '#2a5c2e')) +
    pth(blob(2460, -390, 300, 150, 9, 904, .2, .3), '#5bb05a', 'opacity=".85"') + `</g>`;
  // muro A (azul) + grade
  s += rect(-500, -380, 1020, 320, '#7fb3cc', st(3)) + textura(-500, -380, 1020, 320, '#2f5f77', 20, 21) + rect(-510, -392, 1040, 22, '#e7e0d1', st(3)) + grade(-500, -620, 1020, 230) + fissuras(-500, -380, 1020, 320, 1);
  // portão de garagem (ripas)
  s += rect(520, -620, 400, 560, 'url(#ripas)', st(3)) + rect(520, -620, 400, 24, '#b9a886', st(3)) + `<circle cx="890" cy="-330" r="7" fill="#555"/>` +
    `<text x="720" y="-480" font-family="Fredoka" font-weight="600" font-size="34" fill="#a2402f" text-anchor="middle" opacity=".8">NÃO ESTACIONE</text>`;
  // muro com buganvília
  s += rect(920, -420, 400, 360, '#f0e3c8', st(3)) + textura(920, -420, 400, 360, '#a08a5a', 16, 22) + rect(910, -432, 420, 22, '#ddd0b2', st(3)) + fissuras(920, -420, 400, 360, 2);
  s += `<g id="bugan">` + pth(blob(1100, -520, 460, 260, 14, 905, .2, .3), '#3d8a40', st(3, '#2a5c2e'));
  for (let i = 0; i < 90; i++) s += `<circle cx="${f(rr(890, 1320))}" cy="${f(rr(-640, -380))}" r="${f(rr(6, 11))}" fill="${pick(['#e0457b', '#f06a9b', '#c9306a'])}" stroke="#8f1f4a" stroke-width="1.5"/>`;
  for (let i = 0; i < 10; i++) { const x = rr(940, 1300); s += `<path d="M${f(x)} -430 q ${f(rr(-20, 20))} 80 ${f(rr(-10, 10))} ${f(rr(120, 200))}" stroke="#3d8a40" stroke-width="5" fill="none"/>` + `<circle cx="${f(x)}" cy="${f(-430 + rr(110, 200))}" r="9" fill="#e0457b"/>`; }
  s += `</g>`;
  // MERCADINHO
  s += rect(1320, -1250, 580, 1190, '#e9e4da', st(3)) + textura(1320, -1250, 580, 1190, '#8f8676', 40, 23) +
    window_(1420, -1160, 140, 160, { grade: false, shutter: '#c45a3b' }) + window_(1680, -1160, 140, 160, { grade: false, shutter: '#c45a3b' }) +
    `<g id="varal"><path d="M1340 -960 Q1610 -925 1880 -960" stroke="#555" stroke-width="2.5" fill="none"/></g>` +
    rect(1330, -880, 560, 110, '#c43b2f', st(3)) + `<text x="1610" y="-806" font-family="Fredoka" font-weight="700" font-size="56" fill="#fff6dc" text-anchor="middle" letter-spacing="2">MERCADINHO</text>` +
    `<text x="1610" y="-778" font-family="Fredoka" font-weight="600" font-size="24" fill="#ffd66b" text-anchor="middle">BOM DIA • FRUTAS • PÃO</text>`;
  { let aw = ''; for (let i = 0; i < 10; i++) aw += pth(`M${1320 + i * 58} -770 h58 l-6 70 q-23 18 -46 0 Z`, i % 2 ? '#ffffff' : '#d9473b', st(2.5)); s += aw; }
  s += rect(1360, -700, 500, 640, 'url(#gInterior)', st(3)) + rect(1360, -700, 500, 70, 'url(#ondulada)', st(2.5));
  for (let k = 0; k < 4; k++) { s += rect(1380, -600 + k * 110, 460, 10, '#8c6a4f');
    for (let i = 0; i < 18; i++) s += rect(1388 + i * 25, -640 + k * 110, 18, rr(26, 38), pick(['#e63946', '#f1c40f', '#2a9d8f', '#e9c46a', '#fff', '#457b9d', '#f4a261']), 'stroke="#2a201b" stroke-width="1.2"'); }
  // caixotes de frutas na calçada
  for (const [cx, frut] of [[1420, '#f39c12'], [1540, '#f4d03f'], [1690, '#c0392b']]) {
    s += rect(cx - 55, -170, 110, 90, '#c48a52', st(3)) + `<path d="M${cx - 55} -140h110M${cx - 55} -110h110" stroke="#8a5a30" stroke-width="3"/>`;
    for (let i = 0; i < 9; i++) s += `<circle cx="${f(cx - 44 + (i % 5) * 22 + rr(-3, 3))}" cy="${f(-176 - Math.floor(i / 5) * 16 + rr(-3, 3))}" r="13" fill="${frut}" ${st(2)}/>`;
  }
  s += `<path d="M1800 -220 q0 -60 24 -60 q24 0 24 60 M1796 -220 h56 v20 h-56z M1800 -200 v110 M1848 -200 v110" stroke="${OL}" stroke-width="4" fill="#f1f1f1"/>`;
  // muro da casa D (amarelo) + portão ornamental
  s += rect(1900, -330, 380, 270, '#e7b84a', st(3)) + textura(1900, -330, 380, 270, '#8f6a14', 14, 24) + rect(1890, -342, 400, 22, '#efe2bb', st(3)) + fissuras(1900, -330, 380, 270, 3);
  s += rect(2600, -330, 520, 270, '#e7b84a', st(3)) + textura(2600, -330, 520, 270, '#8f6a14', 18, 25) + rect(2590, -342, 540, 22, '#efe2bb', st(3));
  s += rect(2262, -560, 40, 500, '#efe2bb', st(3)) + rect(2584, -560, 40, 500, '#efe2bb', st(3)) + rect(2254, -578, 56, 22, '#ddd0a6', st(3)) + rect(2576, -578, 56, 22, '#ddd0a6', st(3));
  s += `<g id="portao">`;
  for (let i = 0; i <= 11; i++) { const x = 2310 + i * 24.5; const top = -540 + Math.pow((i - 5.5) / 5.5, 2) * 60; s += `<path d="M${f(x)} ${f(top)}V-64" stroke="#23232a" stroke-width="6"/><path d="M${f(x - 6)} ${f(top + 4)} l6 -16 l6 16z" fill="#23232a"/>`; }
  s += `<path d="M2302 -480 Q2443 -560 2584 -480" stroke="#23232a" stroke-width="7" fill="none"/><path d="M2302 -300h282M2302 -120h282" stroke="#23232a" stroke-width="7"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${2330 + i * 58}" cy="-210" r="16" fill="none" stroke="#23232a" stroke-width="5"/>`;
  s += `<rect x="2410" y="-300" width="30" height="20" fill="#d4af37" ${st(2)}/></g>`;
  s += `<text x="2120" y="-200" font-family="Fredoka" font-weight="600" font-size="46" fill="#7a4e10" text-anchor="middle" opacity=".75">Nº 127</text>`;
  // calçada, guia e asfalto
  s += rect(-600, -64, 4400, 220, 'url(#calcada)') + rect(-600, -64, 4400, 10, 'rgba(60,40,30,.25)');
  for (let i = 0; i < 46; i++) { const x = rr(-500, 3700); s += `<path d="M${f(x)} -60 q 6 -26 12 0 q 4 -20 10 0" fill="#5e9a45" stroke="#3f6e2f" stroke-width="1.5"/>`; }
  s += rect(-600, 150, 4400, 16, '#ece6da', st(2.5)) + rect(-600, 166, 4400, 34, '#b8b0a2', st(2.5));
  for (let x = -600; x < 3800; x += 200) s += `<path d="M${x} 150 v50" stroke="${OL}" stroke-width="2" opacity=".35"/>`;
  s += rect(-600, 200, 4400, 300, 'url(#asfaltoP)');
  s += rect(-600, 200, 4400, 26, 'rgba(0,0,0,.25)');
  for (let x = -560; x < 3800; x += 300) s += rect(x, 330, 150, 12, '#f2efe6', 'opacity=".75"');
  s += `<ellipse cx="1250" cy="270" rx="70" ry="16" fill="#4a4a52" ${st(2.5, '#2b2b31')}/><path d="M1190 270h120M1250 255v30" stroke="#2b2b31" stroke-width="2.5"/>`;
  // IPÊ-AMARELO na calçada (copa animada separadamente)
  s += `<path d="M1150 -40 C1140 -300 1170 -520 1150 -760 M1152 -560 C1220 -640 1260 -700 1300 -800 M1150 -650 C1080 -720 1040 -780 1000 -860" stroke="#6b4a33" stroke-width="34" fill="none" stroke-linecap="round"/>` +
    `<path d="M1150 -40 C1140 -300 1170 -520 1150 -760" stroke="#8a6448" stroke-width="10" fill="none" opacity=".7" transform="translate(8 0)"/>` +
    rect(1080, -64, 140, 40, '#6d5a3f', st(2.5)) + `<ellipse cx="1150" cy="-46" rx="60" ry="10" fill="#5e9a45"/>`;
  L.rua = s;

  // copa do ipê (animada)
  s = pth(blob(1150, -1080, 780, 560, 22, 906, .16, .26), '#e8b81f', st(3, '#9a7210'));
  s += pth(blob(1180, -1130, 620, 400, 16, 907, .14, .22), '#f6d03a', 'opacity=".9"');
  s += pth(blob(1210, -1170, 380, 240, 10, 908, .14, .22), '#ffe36b', 'opacity=".75"');
  for (let i = 0; i < 120; i++) s += `<circle cx="${f(rr(800, 1520))}" cy="${f(rr(-1340, -860))}" r="${f(rr(4, 8))}" fill="${pick(['#fff1a8', '#d79d10', '#ffe066'])}" opacity=".9"/>`;
  L.copa = s;

  // FRENTE (1.0, à frente do personagem): postes, fios, transformador
  s = '';
  const postes = [380, 1380, 3050];
  for (const x of postes) {
    s += rect(x - 20, -1260, 40, 1400, '#a7a39c', st(3)) + rect(x - 20, -1260, 12, 1400, '#c9c5be') + rect(x + 6, -1260, 14, 1400, '#8a867f') +
      rect(x - 110, -1180, 220, 22, '#8d8a84', st(3)) + `<path d="M${x - 96} -1180v-18M${x - 40} -1180v-18M${x + 40} -1180v-18M${x + 96} -1180v-18" stroke="#eee" stroke-width="10"/>` +
      `<ellipse cx="${x}" cy="140" rx="40" ry="10" fill="rgba(0,0,0,.25)"/>` + rect(x - 30, 60, 60, 12, '#f2c94c', st(2)) + rect(x - 30, 90, 60, 12, '#f2c94c', st(2));
  }
  s += `<g transform="translate(1380 -1060)">` + rect(-60, 0, 120, 140, '#7d8288', st(3)) + rect(-60, 0, 40, 140, '#999ea4') + rect(-70, -10, 140, 18, '#5f6368', st(3)) + `</g>`;
  s += `<g transform="translate(1380 -880)"><path d="M-20 -6 Q 40 -30 90 -10" stroke="#5f6368" stroke-width="8" fill="none"/>` + pth('M80 -24 h46 l-8 20 h-30z', '#5f6368', st(2.5)) + `<ellipse cx="103" cy="-2" rx="16" ry="6" fill="#fff3c4"/></g>`;
  // fios (catenárias, vários níveis — típico emaranhado)
  for (let i = 0; i < postes.length - 1; i++) {
    const a = postes[i], b = postes[i + 1];
    for (const [ya, sag, w] of [[-1196, 110, 3], [-1196, 140, 3], [-1120, 90, 4.5], [-1040, 70, 3.5], [-1000, 120, 2.5]]) {
      const ox = rr(-96, 96);
      s += `<path d="M${a + ox} ${ya} Q${(a + b) / 2} ${ya + sag * 2} ${b + ox} ${ya}" stroke="#1f1f24" stroke-width="${w}" fill="none"/>`;
    }
  }
  s += `<path d="M1380 -1000 Q1250 -900 1180 -1060" stroke="#1f1f24" stroke-width="3" fill="none"/><path d="M1380 -980 Q1700 -860 1880 -980" stroke="#1f1f24" stroke-width="3" fill="none"/>`;
  s += `<path d="M380 -1040 Q 600 -980 700 -1160" stroke="#1f1f24" stroke-width="3" fill="none"/>`;
  // tênis pendurados no fio (detalhe urbano)
  s += `<g transform="translate(1010 -1010)"><path d="M0 0 v40 M14 0 v52" stroke="#222" stroke-width="2"/><rect x="-14" y="40" width="26" height="14" rx="5" fill="#f1f1f1" stroke="#333" stroke-width="2"/><rect x="2" y="52" width="26" height="14" rx="5" fill="#f1f1f1" stroke="#333" stroke-width="2"/></g>`;
  L.frente = s;
  return L;
}
