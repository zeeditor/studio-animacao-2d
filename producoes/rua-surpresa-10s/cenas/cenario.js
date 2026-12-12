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
  <pattern id="ripasG" width="60" height="45" patternUnits="userSpaceOnUse"><rect width="60" height="45" fill="#e7dcc6"/><rect y="36" width="60" height="9" fill="#c9bb9f"/></pattern>
  <linearGradient id="gAsfaltoT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f4f57"/><stop offset="1" stop-color="#3f3f47"/></linearGradient>
  <pattern id="asfaltoP" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="url(#gAsfalto)"/><circle cx="12" cy="18" r="1.6" fill="#77777f"/><circle cx="52" cy="44" r="1.3" fill="#2f2f36"/><circle cx="66" cy="12" r="1.2" fill="#7c7c86"/><circle cx="30" cy="66" r="1.5" fill="#33333b"/></pattern>
  <filter id="desfoque" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="desfoqueF" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>`;
}

// ---------- camadas (TODAS AS MEDIDAS EM METROS: ver mundo.js e lib/web/escala.js) ----------
// Cada camada é autorada na escala do plano de referência (300 px/m, chão em y = 0) e posta na sua profundidade
// pelo main.js com MUNDO.camada(cam, p): tamanho, paralaxe e linha do chão saem da mesma conta de perspectiva.
const K = 300;
const M = v => v * K;            // metros → px de mundo
const A = h => -h * K;           // altura acima do chão → y do SVG
/** retângulo em metros: x0, base (m acima do chão), largura, altura */
const R = (x, base, w, h, fill, o = '') => rect(M(x), A(base + h), M(w), M(h), fill, o);

export const LAYOUT = {
  portao: { x0: 5.40, x1: 6.50, altura: 2.10 },        // portão de pedestre da casa Nº 127
  muroD: { x0: 4.80, x1: 14.0, altura: 1.90 },
  brilho: { x: 5.95, h: 1.95 },                         // objeto misterioso no jardim (camada quintal)
  gato: { x: 7.75, h: 1.90 },
  ipe: { x: 0.55 },
  mercadinho: { x0: 1.20, x1: 4.80, altura: 6.2 },
  varal: { x0: 1.45, x1: 4.55, h: 4.35 },
  arbusto: { x: 6.3, h: 0.0 },
  postes: [1.45],
};

export function construir() {
  paper.setup(new paper.Size(10, 10));
  const L = {};

  // NUVENS (pintadas, infinito)
  let s = '';
  for (let i = 0; i < 7; i++) {
    const cx = -200 + i * 520 + rr(-80, 80), cy = rr(-1500, -1250), w = rr(280, 460);
    const d = blob(cx, cy, w, w * 0.32, 9, 300 + i, .22, .34);
    s += pth(d, '#ffffff', 'opacity=".92"') + pth(d, '#f7e2c8', `opacity=".55" transform="translate(-10 14)"`) + pth(d, '#ffffff', `opacity=".9" transform="translate(8 -6) scale(1)"`);
  }
  L.nuvens = s;

  // MORRO com casinhas (pintado a ~600 m: casas de 26–48 px ≈ 5–8 m nessa distância). Base autorada em y = -300.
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

  // BAIRRO ALTO ao fundo (metros, a 60 m e 14 m acima da nossa rua): árvores de 7–10 m e torre de igreja de 20 m
  s = '';
  const ELEV = 14;
  s += `<g transform="translate(${M(9)} ${A(ELEV)})">` + R(-1.6, 0, 3.2, 17, '#efe6d6', st(6, '#8a7d70')) + pth(`M${M(-2.1)} ${A(17)} L0 ${A(21)} L${M(2.1)} ${A(17)}Z`, '#c46d4a', st(6, '#8a7d70')) +
    R(-0.55, 13, 1.1, 1.9, '#7a8e9e') + `<path d="M0 ${A(21)}v${-M(1.6)}M${M(-0.55)} ${A(22.1)}h${M(1.1)}" stroke="#8a7d70" stroke-width="14"/></g>`;
  for (let i = 0; i < 26; i++) {
    const x = M(-30 + i * 3.6 + rr(-1, 1)), hh = rr(7, 10), w = M(hh * rr(.7, .95));
    s += `<path d="M${f(x)} ${A(ELEV)}v${f(-M(hh) * .45)}" stroke="#6d5a4b" stroke-width="40"/>` + pth(blob(x, A(ELEV) - M(hh) * .62, w, M(hh) * .7, 9, 700 + i), pick(['#5f9a57', '#6aa65f', '#548d4c']), st(8, '#46703f'));
  }
  s += R(-40, ELEV - 2, 100, 2.2, '#86a77c');
  L.distante = s;

  // CASAS TÉRREAS (recuo 4,6 m): B salmão e D amarela (a da surpresa)
  s = '';
  // B: casa salmão — paredes 3,2 m, telhado 1,3 m
  s += R(-4.6, 0, 5.4, 3.2, '#f2a98c', st(4)) + textura(M(-4.6), A(3.2), M(5.4), M(3.2), '#b05a3c', 40, 12) + roof(M(-4.6), A(4.5), M(5.4), M(1.3), M(0.45)) +
    window_(M(-3.7), A(2.25), M(1.2), M(1.2), { plant: true }) + window_(M(-1.4), A(2.25), M(1.2), M(1.2), { shutter: '#3f8f6f' }) +
    caixaDagua(M(-1.0), A(4.05), 2.4) + `<path d="M${M(-3.2)} ${A(4.3)} v${-M(1.6)} M${M(-3.55)} ${A(5.9)} h${M(0.7)} M${M(-3.35)} ${A(5.75)} l${M(0.15)} ${-M(0.35)} l${M(0.15)} ${M(0.35)}" stroke="#555" stroke-width="10" fill="none"/>`;
  // D: casa amarela com varanda — paredes 3,3 m, telhado 1,4 m, porta de 2,10 m alinhada ao portão
  s += R(4.2, 0, 9.0, 3.3, '#f6d36b', st(4)) + textura(M(4.2), A(3.3), M(9.0), M(3.3), '#b68a1e', 60, 13) + roof(M(4.2), A(4.7), M(9.0), M(1.4), M(0.5)) +
    window_(M(4.5), A(2.35), M(1.2), M(1.3), { shutter: '#3e8a5a', grade: true }) + door(M(5.5), A(2.1), M(0.9), M(2.1), '#3e8a5a') +
    window_(M(7.4), A(2.35), M(1.2), M(1.3), { shutter: '#3e8a5a', plant: true }) + window_(M(10.2), A(2.35), M(1.2), M(1.3), { shutter: '#3e8a5a' }) +
    R(4.25, 2.65, 8.9, 0.22, '#efe6d6', st(4)) + R(4.35, 0, 0.16, 2.65, '#efe6d6', st(4)) + R(12.9, 0, 0.16, 2.65, '#efe6d6', st(4)) +
    caixaDagua(M(6.2), A(4.12), 2.4) + `<g transform="translate(${M(11.6)} ${A(5.2)}) scale(2.2)"><ellipse cx="0" cy="0" rx="40" ry="46" fill="#ddd" ${st(3)} transform="rotate(-25)"/><path d="M0 0 L30 20" stroke="#555" stroke-width="5"/></g>`;
  L.casas = s;

  // SOBRADO azul (recuo 3,2 m): 2 pavimentos, 6,4 m
  s = `<g>` + R(-11.6, 0, 6.8, 6.4, '#9ec9de', st(4)) + textura(M(-11.6), A(6.4), M(6.8), M(6.4), '#4a7f99', 50, 11) +
    roofFlat(M(-11.6), A(7.0), M(6.8), M(0.6), M(0.4)) + window_(M(-10.8), A(5.6), M(1.2), M(1.3), { grade: false, shutter: '#4f7fa8' }) + window_(M(-7.4), A(5.6), M(1.2), M(1.3), { grade: false, shutter: '#4f7fa8', plant: true }) +
    R(-11.7, 3.0, 7.0, 0.15, '#e8e1d2', st(4)) + grade(M(-11.6), A(3.95), M(6.8), M(0.95)) +
    window_(M(-10.6), A(2.3), M(1.4), M(1.3), { plant: true }) + door(M(-7.6), A(2.1), M(0.9), M(2.1)) + caixaDagua(M(-9.2), A(7.3), 3.0) + `</g>`;
  L.sobrado = s;

  // QUINTAL da casa D (3,0 m): mangueira e arbusto atrás do portão (o brilho é desenhado aqui pelo main.js)
  s = `<g id="jardimD">` + `<path d="M${M(10.6)} 0 C${M(10.55)} ${A(1.6)} ${M(10.75)} ${A(2.8)} ${M(10.65)} ${A(3.6)}" stroke="#6b4a33" stroke-width="${M(0.32)}" fill="none"/>` +
    pth(blob(M(10.65), A(4.6), M(4.6), M(2.8), 16, 901, .2, .3), '#3f8f45', st(6, '#2a5c2e')) + pth(blob(M(10.8), A(4.9), M(3.3), M(1.9), 10, 902, .2, .3), '#58a956', 'opacity=".8"') + `</g>`;
  s += `<g id="arbustoD">` + pth(blob(M(LAYOUT.arbusto.x), A(0.75), M(2.6), M(1.5), 14, 903, .22, .34), '#3f8f45', st(6, '#2a5c2e')) +
    pth(blob(M(LAYOUT.arbusto.x + 0.1), A(0.9), M(1.9), M(1.0), 9, 904, .2, .3), '#5bb05a', 'opacity=".85"') + `</g>`;
  s += `<g id="brilho"></g>`;
  L.quintal = s;

  // MUROS E FACHADAS no alinhamento dos lotes (1,6 m)
  s = '';
  // lote A: mureta 1,1 m + grade até 2,1 m, portão de garagem 2,6 × 2,3 m
  s += R(-7.4, 0, 4.2, 1.1, '#7fb3cc', st(4)) + textura(M(-7.4), A(1.1), M(4.2), M(1.1), '#2f5f77', 20, 21) + R(-7.45, 1.1, 4.3, 0.08, '#e7e0d1', st(4)) +
    grade(M(-7.4), A(2.1), M(4.2), M(1.0)) + fissuras(M(-7.4), A(1.1), M(4.2), M(1.1), 1);
  s += R(-3.2, 0, 2.6, 2.3, 'url(#ripasG)', st(4)) + R(-3.2, 2.22, 2.6, 0.08, '#b9a886', st(4)) + `<circle cx="${M(-0.85)}" cy="${A(1.05)}" r="14" fill="#555"/>` +
    `<text x="${M(-1.9)}" y="${A(1.7)}" font-family="Fredoka" font-weight="600" font-size="${M(0.16)}" fill="#a2402f" text-anchor="middle" opacity=".8">NÃO ESTACIONE</text>`;
  // muro de 2,0 m com buganvília (lote B)
  s += R(-0.6, 0, 1.8, 2.0, '#f0e3c8', st(4)) + textura(M(-0.6), A(2.0), M(1.8), M(2.0), '#a08a5a', 16, 22) + R(-0.65, 2.0, 1.9, 0.08, '#ddd0b2', st(4)) + fissuras(M(-0.6), A(2.0), M(1.8), M(2.0), 2);
  s += `<g id="bugan">` + pth(blob(M(0.3), A(2.35), M(2.4), M(1.2), 14, 905, .2, .3), '#3d8a40', st(5, '#2a5c2e'));
  for (let i = 0; i < 110; i++) s += `<circle cx="${f(M(rr(-0.75, 1.35)))}" cy="${f(A(rr(1.85, 2.9)))}" r="${f(rr(9, 15))}" fill="${pick(['#e0457b', '#f06a9b', '#c9306a'])}" stroke="#8f1f4a" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) { const x = M(rr(-0.5, 1.1)); const len = M(rr(0.5, 0.9)); s += `<path d="M${f(x)} ${A(2.0)} q ${f(rr(-25, 25))} ${f(len * .45)} ${f(rr(-12, 12))} ${f(len)}" stroke="#3d8a40" stroke-width="7" fill="none"/>` + `<circle cx="${f(x)}" cy="${f(A(2.0) + len)}" r="12" fill="#e0457b"/>`; }
  s += `</g>`;
  // MERCADINHO (sobrado comercial de 6,2 m; vão da loja com 2,7 m)
  const mx0 = LAYOUT.mercadinho.x0, mw = LAYOUT.mercadinho.x1 - mx0;
  s += R(mx0, 0, mw, 6.2, '#e9e4da', st(4)) + textura(M(mx0), A(6.2), M(mw), M(6.2), '#8f8676', 40, 23) +
    window_(M(mx0 + 0.55), A(5.55), M(1.0), M(1.25), { grade: false, shutter: '#c45a3b' }) + window_(M(mx0 + 2.05), A(5.55), M(1.0), M(1.25), { grade: false, shutter: '#c45a3b' }) +
    `<g id="varal"></g>` +
    R(mx0 + 0.05, 2.95, mw - 0.1, 0.62, '#c43b2f', st(4)) + `<text x="${M(mx0 + mw / 2)}" y="${A(3.18)}" font-family="Fredoka" font-weight="700" font-size="${M(0.3)}" fill="#fff6dc" text-anchor="middle" letter-spacing="3">MERCADINHO</text>` +
    `<text x="${M(mx0 + mw / 2)}" y="${A(3.02)}" font-family="Fredoka" font-weight="600" font-size="${M(0.12)}" fill="#ffd66b" text-anchor="middle">BOM DIA • FRUTAS • PÃO</text>`;
  { let aw = ''; const n = 10, wq = mw / n; for (let i = 0; i < n; i++) aw += pth(`M${f(M(mx0 + i * wq))} ${A(2.95)} h${f(M(wq))} l${f(-M(0.03))} ${M(0.36)} q${f(-M(wq) / 2 + M(0.03))} ${M(0.09)} ${f(-M(wq) + M(0.06))} 0 Z`, i % 2 ? '#ffffff' : '#d9473b', st(3)); s += aw; }
  s += R(mx0 + 0.25, 0, mw - 0.5, 2.7, 'url(#gInterior)', st(4)) + R(mx0 + 0.25, 2.42, mw - 0.5, 0.28, 'url(#ondulada)', st(3));
  for (let k = 0; k < 4; k++) {
    const hy = 0.45 + k * 0.5; s += R(mx0 + 0.35, hy, mw - 0.7, 0.04, '#8c6a4f');
    for (let i = 0; i < 22; i++) { const hh = rr(0.11, 0.2); s += R(mx0 + 0.4 + i * 0.132, hy + 0.04, 0.085, hh, pick(['#e63946', '#f1c40f', '#2a9d8f', '#e9c46a', '#fff', '#457b9d', '#f4a261']), 'stroke="#2a201b" stroke-width="1.5"'); }
  }
  // balança/expositor e caixotes de frutas (0,5 × 0,32 m) diante da loja
  s += `<g transform="translate(${M(mx0 + mw - 0.55)} 0) scale(1.7)"><path d="M0 -130 q0 -60 24 -60 q24 0 24 60 M-4 -130 h56 v20 h-56z M0 -110 v110 M48 -110 v110" stroke="${OL}" stroke-width="4" fill="#f1f1f1"/></g>`;
  for (const [cx, frut] of [[mx0 + 0.55, '#f39c12'], [mx0 + 1.15, '#f4d03f'], [mx0 + 1.75, '#c0392b']]) {
    s += R(cx - 0.25, 0, 0.5, 0.32, '#c48a52', st(4)) + `<path d="M${M(cx - 0.25)} ${A(0.21)}h${M(0.5)}M${M(cx - 0.25)} ${A(0.11)}h${M(0.5)}" stroke="#8a5a30" stroke-width="4"/>`;
    for (let i = 0; i < 9; i++) s += `<circle cx="${f(M(cx - 0.2 + (i % 5) * 0.1) + rr(-4, 4))}" cy="${f(A(0.36 + Math.floor(i / 5) * 0.07) + rr(-3, 3))}" r="${M(0.05)}" fill="${frut}" ${st(2.5)}/>`;
  }
  // muro da casa D (1,9 m) + pilares de 2,35 m + portão ornamental de 2,10 m
  const pt = LAYOUT.portao, md = LAYOUT.muroD;
  s += R(md.x0, 0, pt.x0 - 0.18 - md.x0, md.altura, '#e7b84a', st(4)) + textura(M(md.x0), A(md.altura), M(pt.x0 - md.x0), M(md.altura), '#8f6a14', 8, 24) + R(md.x0 - 0.04, md.altura, pt.x0 - 0.18 - md.x0 + 0.08, 0.08, '#efe2bb', st(4));
  s += R(pt.x1 + 0.18, 0, md.x1 - pt.x1 - 0.18, md.altura, '#e7b84a', st(4)) + textura(M(pt.x1 + 0.18), A(md.altura), M(md.x1 - pt.x1), M(md.altura), '#8f6a14', 30, 25) + R(pt.x1 + 0.14, md.altura, md.x1 - pt.x1 - 0.1, 0.08, '#efe2bb', st(4)) + fissuras(M(8.5), A(1.9), M(2.0), M(1.9), 3);
  s += R(pt.x0 - 0.18, 0, 0.18, 2.35, '#efe2bb', st(4)) + R(pt.x1, 0, 0.18, 2.35, '#efe2bb', st(4)) + R(pt.x0 - 0.22, 2.35, 0.26, 0.08, '#ddd0a6', st(4)) + R(pt.x1 - 0.04, 2.35, 0.26, 0.08, '#ddd0a6', st(4));
  s += `<g id="portao">`;
  { const n = 11, wq = (pt.x1 - pt.x0) / n;
    for (let i = 0; i <= n; i++) { const x = M(pt.x0 + i * wq); const top = A(pt.altura - 0.18 * Math.pow((i - n / 2) / (n / 2), 2)); s += `<path d="M${f(x)} ${f(top)}V0" stroke="#23232a" stroke-width="7"/><path d="M${f(x - 8)} ${f(top + 6)} l8 -20 l8 20z" fill="#23232a"/>`; }
    s += `<path d="M${M(pt.x0)} ${A(1.85)} Q${M((pt.x0 + pt.x1) / 2)} ${A(2.12)} ${M(pt.x1)} ${A(1.85)}" stroke="#23232a" stroke-width="9" fill="none"/><path d="M${M(pt.x0)} ${A(1.25)}h${M(pt.x1 - pt.x0)}M${M(pt.x0)} ${A(0.45)}h${M(pt.x1 - pt.x0)}" stroke="#23232a" stroke-width="9"/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="${f(M(pt.x0 + 0.13 + i * 0.21))}" cy="${A(0.85)}" r="${M(0.065)}" fill="none" stroke="#23232a" stroke-width="7"/>`;
    s += R(pt.x0 + 0.42, 1.12, 0.12, 0.09, '#d4af37', st(3)); }
  s += `</g>`;
  s += `<text x="${M(7.4)}" y="${A(1.25)}" font-family="Fredoka" font-weight="600" font-size="${M(0.2)}" fill="#7a4e10" text-anchor="middle" opacity=".75">Nº 127</text>`;
  s += `<g id="gatoG"></g>`;
  L.muros = s;

  // IPÊ-AMARELO no canteiro junto ao muro (1,0 m): tronco até a forquilha em 3,1 m; copa animada à parte
  const ix = M(LAYOUT.ipe.x);
  s = R(LAYOUT.ipe.x - 0.45, -0.02, 0.9, 0.1, '#6d5a3f', st(3)) + `<ellipse cx="${ix}" cy="${A(0.05)}" rx="${M(0.4)}" ry="${M(0.035)}" fill="#5e9a45"/>`;
  s += `<path d="M${ix} 0 C${ix - 15} ${A(1.2)} ${ix + 25} ${A(2.3)} ${ix} ${A(3.1)} M${ix + 3} ${A(2.6)} C${ix + 110} ${A(2.95)} ${ix + 170} ${A(3.3)} ${ix + 230} ${A(3.9)} M${ix} ${A(2.9)} C${ix - 100} ${A(3.2)} ${ix - 160} ${A(3.5)} ${ix - 220} ${A(4.0)}" stroke="#6b4a33" stroke-width="${M(0.16)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${ix} 0 C${ix - 15} ${A(1.2)} ${ix + 25} ${A(2.3)} ${ix} ${A(3.1)}" stroke="#8a6448" stroke-width="${M(0.05)}" fill="none" opacity=".7" transform="translate(${M(0.04)} 0)"/>`;
  L.arvore = s;
  // copa (3,8 – 6,5 m): acima do letreiro do mercadinho
  s = pth(blob(ix, A(5.15), M(4.0), M(2.6), 22, 906, .16, .26), '#e8b81f', st(6, '#9a7210'));
  s += pth(blob(ix + M(0.15), A(5.35), M(3.1), M(1.9), 16, 907, .14, .22), '#f6d03a', 'opacity=".9"');
  s += pth(blob(ix + M(0.3), A(5.6), M(1.9), M(1.1), 10, 908, .14, .22), '#ffe36b', 'opacity=".75"');
  for (let i = 0; i < 140; i++) s += `<circle cx="${f(ix + M(rr(-1.7, 1.7)))}" cy="${f(A(rr(4.1, 6.3)))}" r="${f(rr(7, 14))}" fill="${pick(['#fff1a8', '#d79d10', '#ffe066'])}" opacity=".9"/>`;
  L.copa = s;

  // FRENTE (junto à guia, −1,2 m): poste de concreto de 10 m com luminária, transformador, fios
  s = '';
  for (const x of LAYOUT.postes) {
    const px = M(x);
    s += R(x - 0.14, 0, 0.28, 10, '#a7a39c', st(4)) + R(x - 0.14, 0, 0.08, 10, '#c9c5be') + R(x + 0.04, 0, 0.1, 10, '#8a867f') +
      R(x - 0.8, 9.3, 1.6, 0.14, '#8d8a84', st(4)) + `<path d="M${px - M(0.7)} ${A(9.44)}v-26M${px - M(0.3)} ${A(9.44)}v-26M${px + M(0.3)} ${A(9.44)}v-26M${px + M(0.7)} ${A(9.44)}v-26" stroke="#eee" stroke-width="14"/>` +
      `<ellipse cx="${px}" cy="0" rx="${M(0.3)}" ry="${M(0.04)}" fill="rgba(0,0,0,.25)"/>` + R(x - 0.2, 0.55, 0.4, 0.06, '#f2c94c', st(3)) + R(x - 0.2, 0.75, 0.4, 0.06, '#f2c94c', st(3)) +
      `<g transform="translate(${px} ${A(8.2)}) scale(1.7)">` + rect(-60, 0, 120, 140, '#7d8288', st(3)) + rect(-60, 0, 40, 140, '#999ea4') + rect(-70, -10, 140, 18, '#5f6368', st(3)) + `</g>` +
      `<g transform="translate(${px} ${A(6.6)}) scale(2.2)"><path d="M-20 -6 Q 40 -30 90 -10" stroke="#5f6368" stroke-width="8" fill="none"/>` + pth('M80 -24 h46 l-8 20 h-30z', '#5f6368', st(2.5)) + `<ellipse cx="103" cy="-2" rx="16" ry="6" fill="#fff3c4"/></g>`;
    // cabos de telecom (4,6–5,3 m) e ramais de entrada descendo para os imóveis
    for (const [h0, sag, w, x1] of [[5.3, 0.55, 7, 30], [5.05, 0.7, 9, 30], [4.85, 0.45, 6, 30], [5.2, 0.5, 6, -30]])
      s += `<path d="M${px} ${A(h0)} Q${M((x + x1) / 2)} ${A(h0 - sag * 2)} ${M(x1)} ${A(h0)}" stroke="#1f1f24" stroke-width="${w}" fill="none"/>`;
    s += `<path d="M${px} ${A(6.0)} Q${M(x + 2.2)} ${A(4.9)} ${M(4.2)} ${A(4.6)}" stroke="#1f1f24" stroke-width="6" fill="none"/>`;
    s += `<path d="M${px} ${A(5.9)} Q${M(x + 4.5)} ${A(4.6)} ${M(9.5)} ${A(4.2)}" stroke="#1f1f24" stroke-width="6" fill="none"/>`;
    // tênis pendurados no cabo
    s += `<g transform="translate(${M(x + 2.6)} ${A(4.55)}) scale(2.2)"><path d="M0 0 v40 M14 0 v52" stroke="#222" stroke-width="2"/><rect x="-14" y="40" width="26" height="14" rx="5" fill="#f1f1f1" stroke="#333" stroke-width="2"/><rect x="2" y="52" width="26" height="14" rx="5" fill="#f1f1f1" stroke="#333" stroke-width="2"/></g>`;
  }
  L.frente = s;
  return L;
}

/**
 * Chão em perspectiva (dinâmico): calçada, guia, sarjeta, asfalto e faixa, desenhados em coordenadas de TELA
 * a partir de pontos no chão (x em metros, d = profundidade). As juntas transversais da calçada convergem para
 * o ponto de fuga, como numa foto; nada de padrão inclinado fixo.
 */
export function chao(mundo, cam, W, H) {
  const T = (x, d, h = 0) => mundo.paraTela({ x: M(x), y: A(h) }, cam, mundo.p(d));
  const poly = (pts, fill, o = '') => `<path d="M${pts.map(q => `${f(q.x)} ${f(q.y)}`).join(' L')} Z" fill="${fill}" ${o}/>`;
  // faixa visível em x (m) — margem generosa
  const xc = cam.x / K, span = (W / cam.z) / K * 1.6 + 6;
  const x0 = Math.floor(xc - span), x1 = Math.ceil(xc + span);
  const dW = 1.6, dG = -1.4, dS = -1.75, dF = -8.4;
  let s = '';
  // asfalto
  s += poly([T(x0, dS), T(x1, dS), T(x1, dF), T(x0, dF)], 'url(#gAsfaltoT)');
  // faixa de pedestre? não — faixa central tracejada (3 m de traço, 5 m de vão, 12 cm de largura) no meio da rua
  const dc = -4.9;
  for (let x = Math.floor(x0 / 8) * 8; x < x1; x += 8) s += poly([T(x, dc + 0.06), T(x + 3, dc + 0.06), T(x + 3, dc - 0.06), T(x, dc - 0.06)], '#f2efe6', 'opacity=".8"');
  // tampa de bueiro
  { const c = T(3.2, -3.0), e = T(3.8, -3.0), pz = mundo.chaoDy(-3.0) * cam.z * 0.6; const rx = (e.x - c.x);
    s += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(rx)}" ry="${f(pz / 2)}" fill="#4a4a52" stroke="#2b2b31" stroke-width="${f(2 * cam.z)}"/>`; }
  // sombra da sarjeta
  s += poly([T(x0, dG), T(x1, dG), T(x1, dS + 0.05), T(x0, dS + 0.05)], 'rgba(0,0,0,.22)');
  // guia (face vertical de 15 cm) + sarjeta
  s += poly([T(x0, dG, 0), T(x1, dG, 0), T(x1, dG, -0.15), T(x0, dG, -0.15)], '#b8b0a2', `stroke="${OL}" stroke-width="${f(1.5 * cam.z)}"`);
  // calçada (topo) + borda da guia
  s += poly([T(x0, dW), T(x1, dW), T(x1, dG), T(x0, dG)], '#d8d0c2');
  s += poly([T(x0, dG + 0.15), T(x1, dG + 0.15), T(x1, dG), T(x0, dG)], '#ece6da', `stroke="${OL}" stroke-width="${f(1.2 * cam.z)}" stroke-opacity=".5"`);
  // juntas: longitudinais (constantes) e transversais a cada 0,6 m (convergem)
  for (const d of [1.0, 0.4, -0.2, -0.8]) s += `<path d="M${f(T(x0, d).x)} ${f(T(x0, d).y)} L${f(T(x1, d).x)} ${f(T(x1, d).y)}" stroke="#b6ad9e" stroke-width="${f(1.6 * cam.z)}"/>`;
  for (let x = Math.floor(x0 / 0.6) * 0.6; x < x1; x += 0.6) { const a = T(x, dW), b = T(x, dG + 0.15); s += `<path d="M${f(a.x)} ${f(a.y)} L${f(b.x)} ${f(b.y)}" stroke="#b6ad9e" stroke-width="${f(1.6 * cam.z)}"/>`; }
  for (let x = Math.floor(x0 / 2) * 2; x < x1; x += 2) { const a = T(x, dG + 0.15), b = T(x, dG, -0.15); s += `<path d="M${f(a.x)} ${f(a.y)} L${f(b.x)} ${f(b.y)}" stroke="${OL}" stroke-width="${f(1 * cam.z)}" opacity=".35"/>`; }
  // sombra de contato na base do muro
  s += poly([T(x0, dW), T(x1, dW), T(x1, dW - 0.12), T(x0, dW - 0.12)], 'rgba(60,40,30,.22)');
  // tufos de grama nas juntas (determinísticos)
  { const g = rng(4242); for (let i = 0; i < 60; i++) { const x = -12 + g() * 30, d = dW - 0.02 - g() * 0.05; if (x < x0 || x > x1) continue; const q = T(x, d), k = mundo.p(d) * cam.z;
    s += `<path d="M${f(q.x)} ${f(q.y)} q ${f(6 * k)} ${f(-26 * k)} ${f(12 * k)} 0 q ${f(4 * k)} ${f(-20 * k)} ${f(10 * k)} 0" fill="#5e9a45" stroke="#3f6e2f" stroke-width="${f(1.5 * k)}"/>`; } }
  return s;
}
