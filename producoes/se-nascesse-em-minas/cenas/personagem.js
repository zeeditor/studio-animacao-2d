// Personagens no estilo da skill alpha-beta-4-0: cartoon 2D frontal, cabeça grande, contorno escuro grosso,
// cores chapadas com sombra cel desenhada (luz definida por cena), olhos grandes expressivos e mãos de luva.
// Rig procedural em SVG. Unidades do rig: altura total ≈ 1000 (pés em y = 0, para cima = negativo).
// Pernas: ikPerna (joelho sempre à frente) de /lib/web/locomocao.js. Braços: ik2Lado (cotovelo para fora/para trás).
import { P, add, sub, mul, len, rot, mix, lerp, clamp, deg, f, closedPath, openPath, limb, capsule, fs } from './util.js';
import { ikPerna, ik2Lado } from '/lib/web/locomocao.js';

export const OL = '#16131c';
const OW = 7.5;
let LUZ = P(-12, -9);                       // deslocamento do lado iluminado (sombra fica do lado oposto)
export const setLuz = (x, y) => { LUZ = P(x, y); };

/** Medidas do rig (usadas pela locomoção e pela escala) */
export const RIG = {
  altura: 1040, hipY: -400, hipX: 50, coxa: 200, canela: 186,
  pe: { calcanhar: P(-30, 22), ponta: P(84, 22), alturaTornozelo: 22 },
  ombroY: -640, ombroX: 112, braco: 150, antebraco: 138, pescoco: -668, cabecaY: -812,
};
export const JUNTAS = {};

let uid = 0;
const id = p => `${p}${uid++}`;
export const resetIds = () => { uid = 0; };

/** Forma com sombra cel: preenche com a sombra e sobrepõe a forma deslocada para a luz (recortada) */
function shaded(d, base, shadow, { light = null, extra = '', hi = null } = {}) {
  const L = light || LUZ, c = id('c');
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><path d="${d}" fill="${shadow}"/>` +
    `<path d="${d}" fill="${base}" transform="translate(${f(L.x)} ${f(L.y)})"/>` +
    (hi ? `<path d="${d}" fill="${hi}" opacity=".5" transform="translate(${f(L.x * 2.4)} ${f(L.y * 2.4)})"/>` : '') + extra + `</g>`;
}
/** Grupo com contorno unificado: contornos atrás, preenchimentos na frente (juntas sem linha) */
function group(shapes, ow = OW) {
  let o = '', fl = '';
  for (const s of shapes) {
    o += `<path d="${s.d}" fill="${OL}" stroke="${OL}" stroke-width="${f(ow * 2)}" stroke-linejoin="round"/>`;
    fl += s.flat ? `<path d="${s.d}" fill="${s.fill}"/>` + (s.extra || '') : shaded(s.d, s.fill, s.shadow || s.fill, { light: s.light, extra: s.extra || '', hi: s.hi });
  }
  return o + fl;
}
const line = (pts, w = 4, col = OL, op = 1) => `<path d="${openPath(pts)}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

// ------------------------------------------------------------ ESTILOS ------------------------------------------------------------
/** Protagonista oficial da skill: cabelo castanho bagunçado, olhos azuis, moletom verde-azulado, calça escura, tênis escuros */
export const PROTAGONISTA = {
  nome: 'protagonista', pele: '#f3c79a', peleS: '#dc9f74', blush: '#f08a7a',
  cabelo: { tipo: 'bagunçado', cor: '#7a4320', corS: '#4d2711', corL: '#a8642f' },
  olhos: { iris: '#2f8fe0', irisS: '#1b5fb3', irisL: '#7cc8ff', grande: 1, palpebra: 0.30 },
  roupa: { tipo: 'moletom', cor: '#1f93a8', corS: '#136d80', corL: '#3fb7c9', cordao: '#f4f4f0' },
  calca: { cor: '#1f2a44', corS: '#141b2e' }, tenis: { cor: '#22304d', corS: '#151e33', sola: '#f2f2ee' },
  largura: 1, altura: 1,
};
export function estilo(base, mudancas) {
  const o = JSON.parse(JSON.stringify(base));
  for (const k in mudancas) o[k] = (typeof mudancas[k] === 'object' && !Array.isArray(mudancas[k])) ? { ...o[k], ...mudancas[k] } : mudancas[k];
  return o;
}

// ------------------------------------------------------------ MÃOS ------------------------------------------------------------
export const MAOS = {
  relax: { curl: [0.62, 0.66, 0.7, 0.74], spread: 0.1, thumb: 0.35, thumbCurl: 0.4 },
  aberta: { curl: [0.02, 0.0, 0.04, 0.08], spread: 1, thumb: 1.0, thumbCurl: 0.05 },
  aponta: { curl: [0, 0.98, 1, 1], spread: 0.1, thumb: 0.5, thumbCurl: 0.8 },
  joia: { curl: [1, 1, 1, 1], spread: 0, thumb: 1.75, thumbCurl: 0 },
  punho: { curl: [1, 1, 1, 1], spread: 0, thumb: 0.5, thumbCurl: 0.9 },
  segura: { curl: [0.78, 0.8, 0.82, 0.85], spread: 0.05, thumb: 0.75, thumbCurl: 0.35 },
};
export function mixMao(a, b, k) {
  const A = MAOS[a] || a, B = MAOS[b] || b;
  return { curl: A.curl.map((c, i) => lerp(c, B.curl[i], k)), spread: lerp(A.spread, B.spread, k), thumb: lerp(A.thumb, B.thumb, k), thumbCurl: lerp(A.thumbCurl, B.thumbCurl, k) };
}
/** Mão de luva cartoon: punho na origem, dedos para +x; side=+1 polegar em −y */
function mao(h, side, pele, peleS) {
  h = MAOS[h] || h;
  // luva cartoon: punho/palma arredondada; dedos estendidos (curl < 0.6) viram cápsulas grossas, os dobrados formam o punho
  const R = 15;
  const pl = pts => pts.map((p, i) => (i ? 'L' : 'M') + f(p.x) + ' ' + f(p.y)).join('');
  const palma = closedPath([P(-8, -20 * side), P(20, -27 * side), P(44, -20 * side), P(52, 0), P(46, 22 * side), P(20, 28 * side), P(-8, 20 * side)], 0.95);
  const dedos = [], dobrados = [];
  const base = [P(40, -16), P(46, -4), P(44, 8), P(38, 18)];
  base.forEach((b, i) => {
    const c = h.curl[i];
    if (c < 0.6) {
      const a = ((i - 1.3) * 0.26 * h.spread + c * 0.9) * side;
      const p0 = P(b.x - 8, b.y * side), p1 = add(p0, rot(P(30 - i * 2, 0), a)), p2 = add(p1, rot(P(i === 3 ? 14 : 18, 0), a + c * 0.8 * side));
      dedos.push({ pts: [p0, p1, p2], r: i === 3 ? R * 0.82 : R * 0.92 });
    } else dobrados.push(i);
  });
  const tb = P(14, -18 * side), ta = -h.thumb * side;
  const t1 = add(tb, rot(P(20, 0), ta)), t2 = add(t1, rot(P(14, 0), ta - h.thumbCurl * deg(70) * side));
  const pol = { pts: [tb, t1, t2], r: R };
  let o = `<path d="${palma}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  for (const s of [...dedos, pol]) o += `<path d="${pl(s.pts)}" fill="none" stroke="${OL}" stroke-width="${f(s.r * 2 + OW * 2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const s of dedos) o += `<path d="${pl(s.pts)}" fill="none" stroke="${pele}" stroke-width="${f(s.r * 2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  o += shaded(palma, pele, peleS);
  // nós dos dedos dobrados (linhas curtas na borda da palma)
  for (const i of dobrados) { const y = (-14 + i * 11) * side; o += `<path d="M${f(36)} ${f(y)}Q${f(48)} ${f(y + 3 * side)} ${f(44)} ${f(y + 9 * side)}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`; }
  // separação entre dedos estendidos
  for (const s of dedos) o += `<path d="${pl(s.pts.slice(0, 2))}" fill="none" stroke="${peleS}" stroke-width="3" stroke-linecap="round" opacity=".0"/>`;
  o += `<path d="${pl(pol.pts)}" fill="none" stroke="${OL}" stroke-width="${f(pol.r * 2 + 4)}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
  o += `<path d="${pl(pol.pts)}" fill="none" stroke="${pele}" stroke-width="${f(pol.r * 2 - 1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return o;
}

// ------------------------------------------------------------ TÊNIS ------------------------------------------------------------
function tenisPerfil(e) {
  const T = e.tenis;
  const cab = closedPath([P(-26, -12), P(-34, 4), P(-32, 16), P(20, 18), P(80, 18), P(94, 10), P(90, -2), P(62, -10), P(32, -18), P(6, -24), P(-14, -20)], 0.8);
  const sola = `M-34 10 L-33 25 Q-28 30 -16 30 L 84 30 Q98 29 98 14 Q 94 20 82 19 L -32 19 Z`;
  let o = `<path d="${cab}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/><path d="${sola}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  o += shaded(cab, T.cor, T.corS) + shaded(sola, T.sola, '#c9c6bd');
  o += `<path d="M 70 -4 Q 92 0 95 13 L 82 19 Q 76 6 64 2 Z" fill="${T.sola}" opacity=".9"/>`;
  for (const k of [0, 1, 2]) o += line([P(16 + k * 12, -18 + k * 3.5), P(24 + k * 12, -7 + k * 3)], 4, '#f2f2ee');
  return o;
}
function tenisFrente(e, lado) {
  const T = e.tenis;
  const cab = closedPath([P(-34, -6), P(-30, -24), P(0, -30), P(30, -24), P(36, -4), P(34, 14), P(0, 18), P(-34, 14)], 0.9);
  const sola = `M-40 6 Q-42 26 -26 28 L 26 28 Q 42 26 40 6 Q 30 16 0 16 Q -30 16 -40 6 Z`;
  let o = `<g transform="rotate(${lado * 6})"><path d="${cab}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/><path d="${sola}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}"/>`;
  o += shaded(cab, T.cor, T.corS) + shaded(sola, T.sola, '#c9c6bd');
  o += line([P(-14, -22), P(14, -22)], 4.5, '#f2f2ee') + line([P(-12, -13), P(12, -13)], 4.5, '#f2f2ee');
  o += `<path d="M-24 2 Q0 10 24 2" fill="none" stroke="${OL}" stroke-width="3" opacity=".35"/></g>`;
  return o;
}
function sapatoSimples(e, perfil) {   // chinelo/sapato para secundários
  const c = e.tenis.cor;
  if (perfil) {
    const d = closedPath([P(-30, -10), P(-34, 12), P(86, 14), P(92, 2), P(60, -10), P(20, -16)], 0.8);
    return group([{ d, fill: c, shadow: e.tenis.corS }]) + `<path d="M-34 10 L 90 10" stroke="${e.tenis.sola}" stroke-width="5"/>`;
  }
  const d = closedPath([P(-36, -14), P(0, -22), P(36, -14), P(40, 10), P(0, 16), P(-40, 10)], 0.9);
  return group([{ d, fill: c, shadow: e.tenis.corS }]) + `<path d="M-38 8 Q0 18 38 8" stroke="${e.tenis.sola}" stroke-width="5" fill="none"/>`;
}

// ------------------------------------------------------------ CABEÇA ------------------------------------------------------------
function formaCabeca(e, tr) {
  // rosto largo e arredondado (como a referência), levemente deslocado ao virar
  const w = 150 * (e.rostoL || 1), h = 150;
  const pts = [P(0, -h), P(w * .72, -h * .93), P(w, -h * .55), P(w * 1.02, -h * .05), P(w * .93, h * .42), P(w * .66, h * .8), P(w * .3, h * .98), P(0, h * 1.02),
    P(-w * .3, h * .98), P(-w * .66, h * .8), P(-w * .93, h * .42), P(-w * 1.02, -h * .05), P(-w, -h * .55), P(-w * .72, -h * .93)];
  return closedPath(pts.map(p => P(p.x * (1 - Math.abs(tr) * 0.08) + tr * 6 * (1 - Math.abs(p.x) / w), p.y)), 0.92);
}

/** Cabelo: [trás, frente] conforme o tipo */
function cabelo(e, tr, dx, dy) {
  const C = e.cabelo, t = C.tipo, o = { tras: '', frente: '' };
  const g = (pts, ten = 0.85) => closedPath(pts.map(p => P(p.x + tr * 10 + dx * (p.y < -120 ? 1 : 0.4), p.y + dy * (p.y < -120 ? 1 : 0.3))), ten);
  if (t === 'bagunçado') {
    // volume com mechas curvas (referência oficial): massa atrás + franja que varre para a direita
    const sh = `translate(${f(tr * 12 + dx)} ${f(dy)})`, sh2 = `translate(${f(tr * 16 + dx * 1.2)} ${f(dy * 1.1)})`;
    const massa = 'M-150 24C-172 -6 -194 -40 -172 -72C-204 -84 -204 -124 -166 -136C-190 -176 -150 -206 -108 -194C-98 -234 -48 -244 -18 -218' +
      'C12 -252 72 -252 92 -214C124 -240 166 -222 154 -184C194 -178 204 -138 172 -118C204 -98 198 -58 166 -48C178 -18 172 12 156 26L142 -40Q0 -118 -142 -40Z';
    const franja = 'M-142 -46C-166 -150 -96 -214 -10 -208C84 -212 166 -150 152 -58C134 -78 118 -90 102 -88C108 -70 102 -54 92 -42C80 -74 60 -96 30 -102' +
      'C36 -80 26 -58 10 -50C0 -80 -30 -102 -62 -100C-62 -80 -76 -62 -92 -54C-102 -74 -120 -80 -132 -70Z';
    o.tras = `<g transform="${sh}">` + group([{ d: massa, fill: C.cor, shadow: C.corS, light: P(-10, -12) }]) + `</g>`;
    const franjaBorda = 'M' + franja.slice(franja.indexOf('152 -58')).replace('Z', 'L-142 -46');
    o.frente = `<g transform="${sh2}">` + shaded(franja, C.cor, C.corS, { light: P(-6, -10), hi: C.corL }) +
      `<path d="${franjaBorda}" fill="none" stroke="${OL}" stroke-width="${OW}" stroke-linejoin="round" stroke-linecap="round"/>` +
      line([P(-104, -150), P(-60, -132), P(-36, -104)], 5, C.corS, .85) + line([P(-6, -160), P(30, -140), P(46, -110)], 5, C.corS, .85) +
      line([P(60, -150), P(100, -126), P(116, -96)], 5, C.corS, .85) + line([P(-60, -158), P(-20, -150)], 4, C.corL, .8) + line([P(70, -160), P(110, -142)], 4, C.corL, .7) + `</g>` +
      `<g transform="${sh}">` + line([P(-120, -196), P(-80, -180), P(-60, -150)], 5, C.corS, .8) + line([P(20, -228), P(56, -210), P(64, -176)], 5, C.corS, .8) +
      line([P(120, -200), P(140, -170)], 4.5, C.corS, .7) + line([P(-170, -104), P(-150, -86)], 4.5, C.corS, .7) + `</g>`;
  } else if (t === 'coque') {          // senhora: cabelo grisalho preso com coque
    const massa = g([P(-150, 0), P(-166, -70), P(-140, -130), P(-80, -168), P(0, -178), P(80, -168), P(140, -130), P(166, -70), P(150, 0), P(120, -70), P(0, -120), P(-120, -70)], 0.9);
    const coque = closedPath([P(-50 + tr * 10, -170), P(-44, -230), P(0, -252), P(44, -230), P(50 + tr * 10, -170)].map(p => P(p.x + dx, p.y + dy)), 1);
    o.tras = group([{ d: coque, fill: C.cor, shadow: C.corS }, { d: massa, fill: C.cor, shadow: C.corS }]);
    o.frente = line([P(-100, -140), P(-20, -150), P(20, -120)].map(p => P(p.x + tr * 10, p.y)), 5, C.corS, .7) + line([P(30, -160), P(100, -130), P(130, -90)].map(p => P(p.x + tr * 10, p.y)), 5, C.corS, .7);
  } else if (t === 'curto') {
    const massa = g([P(-150, -10), P(-164, -80), P(-130, -150), P(-60, -182), P(20, -186), P(100, -168), P(156, -118), P(166, -50), P(150, -6), P(130, -80), P(40, -120), P(-60, -112), P(-130, -70)], 0.85);
    o.tras = group([{ d: massa, fill: C.cor, shadow: C.corS }]);
    o.frente = line([P(-80, -150), P(0, -165), P(80, -150)].map(p => P(p.x + tr * 10, p.y)), 5, C.corL, .6);
  } else if (t === 'cacheado') {
    let pts = []; for (let i = 0; i <= 18; i++) { const a = deg(170 + i * 11.1), r = (i % 2 ? 196 : 176); pts.push(P(Math.cos(a) * r * 1.02, Math.sin(a) * r * 0.98 - 30)); }
    pts.push(P(140, -60), P(0, -110), P(-140, -60));
    o.tras = group([{ d: g(pts, 1), fill: C.cor, shadow: C.corS }]);
    o.frente = line([P(-60, -150), P(-30, -170), P(0, -150)].map(p => P(p.x + tr * 10, p.y)), 4, C.corL, .6) + line([P(40, -170), P(70, -186), P(96, -160)].map(p => P(p.x + tr * 10, p.y)), 4, C.corL, .6);
  } else if (t === 'rabo') {       // rabo de cavalo
    const massa = g([P(-150, -10), P(-166, -80), P(-130, -150), P(-60, -182), P(20, -186), P(100, -168), P(156, -118), P(166, -50), P(150, -6), P(126, -86), P(40, -128), P(-60, -118), P(-128, -76)], 0.85);
    const rabo = closedPath([P(130, -150), P(196, -140), P(226, -60), P(214, 60), P(190, 120), P(186, 30), P(160, -80)].map(p => P(p.x + tr * 14 + dx * 1.6, p.y + dy)), 0.9);
    o.tras = group([{ d: rabo, fill: C.cor, shadow: C.corS }, { d: massa, fill: C.cor, shadow: C.corS }]);
    o.frente = `<rect x="${f(142 + tr * 14)}" y="-156" width="26" height="22" rx="6" fill="#e2463b" stroke="${OL}" stroke-width="5" transform="rotate(20 155 -145)"/>`;
  } else if (t === 'calvo') {
    const lat = g([P(-152, 10), P(-166, -60), P(-140, -100), P(-120, -40)], 0.9), lat2 = g([P(152, 10), P(166, -60), P(140, -100), P(120, -40)], 0.9);
    o.tras = group([{ d: lat, fill: C.cor, shadow: C.corS }, { d: lat2, fill: C.cor, shadow: C.corS }]);
  }
  if (['coque', 'curto', 'rabo', 'cacheado'].includes(t)) {
    const tampa = closedPath([P(-150, -40), P(-150, -110), P(-100, -162), P(0, -180), P(100, -162), P(150, -110), P(150, -40), P(110, -100), P(0, -128), P(-110, -100)].map(p => P(p.x + tr * 10 + dx * .5, p.y + dy * .5)), 0.9);
    o.frente = group([{ d: tampa, fill: C.cor, shadow: C.corS, hi: C.corL }]) + o.frente;
  }
  if (e.chapeu === 'palha') {
    const aba = closedPath([P(-250, -96), P(-120, -128), P(0, -134), P(120, -128), P(250, -96), P(120, -84), P(0, -82), P(-120, -84)].map(p => P(p.x + tr * 10, p.y)), 0.9);
    const copa = closedPath([P(-120, -110), P(-110, -200), P(-40, -236), P(40, -236), P(110, -200), P(120, -110)].map(p => P(p.x + tr * 10, p.y)), 0.9);
    o.frente += group([{ d: copa, fill: '#e9c46a', shadow: '#c79a3c' }, { d: aba, fill: '#efcf7a', shadow: '#c99d43' }]) +
      `<path d="${openPath([P(-118, -126), P(0, -134), P(118, -126)].map(p => P(p.x + tr * 10, p.y)))}" stroke="#a63d2a" stroke-width="16" fill="none"/>`;
  }
  if (e.chapeu === 'bone') {
    const copa = closedPath([P(-150, -90), P(-140, -170), P(-60, -206), P(40, -206), P(130, -170), P(150, -90)].map(p => P(p.x + tr * 10, p.y)), 0.9);
    const aba = closedPath([P(-40 + tr * 60, -100), P(150 + tr * 60, -110), P(200 + tr * 60, -90), P(150 + tr * 60, -74), P(-40 + tr * 60, -84)], 0.9);
    o.frente += group([{ d: copa, fill: e.boneCor || '#d94b3c', shadow: '#a3362b' }, { d: aba, fill: e.boneCor || '#d94b3c', shadow: '#a3362b' }]);
  }
  return o;
}

/** Visemas de boca: {o abertura 0..1, w largura, s sorriso −1..1, r arredondamento, d dentes} */
export const BOCAS = {
  fechada: { o: 0, w: 1, s: 0.55, r: 0 }, M: { o: 0, w: 0.8, s: 0.1, r: 0 }, A: { o: 0.85, w: 1, s: 0.3, r: 0 }, E: { o: 0.45, w: 1.18, s: 0.5, r: 0 },
  I: { o: 0.3, w: 1.2, s: 0.7, r: 0 }, O: { o: 0.7, w: 0.75, s: 0, r: 1 }, U: { o: 0.38, w: 0.6, s: 0, r: 1 }, F: { o: 0.18, w: 0.95, s: 0.2, r: 0 },
  sorriso: { o: 0.32, w: 1.25, s: 1, r: 0 }, triste: { o: 0, w: 0.9, s: -0.8, r: 0 }, susto: { o: 0.9, w: 0.7, s: -0.2, r: 0.8 }, mastiga: { o: 0.12, w: 0.85, s: 0.2, r: 0.3 },
};
export function mixBoca(a, b, k) { const A = BOCAS[a] || a, B = BOCAS[b] || b; const o = {}; for (const kk of ['o', 'w', 's', 'r']) o[kk] = lerp(A[kk], B[kk], k); return o; }

function boca(m, e) {
  m = BOCAS[m] || m;
  const w = 68 * m.w * (1 - m.r * 0.4), o = m.o * 58, s = m.s * 14;
  const Lp = P(-w / 2, -s), Rp = P(w / 2, -s);
  if (o < 3) {
    let st = `<path d="M${f(Lp.x)} ${f(Lp.y)}Q0 ${f(m.s * 16 + 2)} ${f(Rp.x)} ${f(Rp.y)}" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`;
    if (m.s > 0.3) st += `<path d="M${f(Rp.x - 2)} ${f(Rp.y + 2)}q 8 -2 10 -9" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    return st + `<path d="M-12 ${f(14 + m.s * 6)}q 12 6 24 0" fill="none" stroke="${e.peleS}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  }
  const top = -o * 0.3 - m.r * 6, bot = o * 0.85 + 4;
  const d = `M${f(Lp.x)} ${f(Lp.y)}C${f(Lp.x * .5)} ${f(top - 4)} ${f(Rp.x * .5)} ${f(top - 4)} ${f(Rp.x)} ${f(Rp.y)}C${f(Rp.x * .7)} ${f(bot + s * .3)} ${f(Lp.x * .7)} ${f(bot + s * .3)} ${f(Lp.x)} ${f(Lp.y)}Z`;
  const c = id('m');
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="#7a2230" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>` +
    `<g clip-path="url(#${c})"><rect x="${f(-w)}" y="${f(top - 16)}" width="${f(w * 2)}" height="${f(14 + o * .1)}" fill="#fff"/>` +
    `<ellipse cx="0" cy="${f(bot + 4)}" rx="${f(w * .38)}" ry="${f(8 + o * .22)}" fill="#e0707a"/></g>`;
}

export function cabeca(e, H) {
  // H: { turn, dx, dy (cabelo), face: { open, blink, gx, gy, browL, browR, browAng, boca, pupila } }
  const tr = clamp(H.turn || 0, -1, 1), fc = H.face;
  const fx = tr * 46;                                    // eixo central do rosto desloca ao virar
  const head = formaCabeca(e, tr);
  const hair = cabelo(e, tr, H.dx || 0, H.dy || 0);
  let s = hair.tras;
  // orelhas
  const ear = (sx) => { const ex = sx * (148 - Math.max(0, sx * tr) * 26) + tr * 4, ey = 16;
    return closedPath([P(ex, ey - 34), P(ex + sx * 30, ey - 30), P(ex + sx * 38, ey), P(ex + sx * 26, ey + 30), P(ex - sx * 2, ey + 30)], 1); };
  const ears = [];
  if (tr < 0.85) ears.push({ d: ear(-1), fill: e.pele, shadow: e.peleS });
  if (tr > -0.85) ears.push({ d: ear(1), fill: e.pele, shadow: e.peleS });
  s += group([...ears, { d: head, fill: e.pele, shadow: e.peleS, light: P(LUZ.x * 1.4, LUZ.y) }]);
  for (const sx of [-1, 1]) if (sx * tr < 0.85) { const ex = sx * (148 - Math.max(0, sx * tr) * 26) + tr * 4; s += line([P(ex + sx * 8, 0), P(ex + sx * 20, 12), P(ex + sx * 10, 26)], 4, OL, .6); }
  // bochechas
  for (const sx of [-1, 1]) s += `<ellipse cx="${f(fx + sx * 92 * (1 - sx * tr * .25))}" cy="58" rx="28" ry="16" fill="${e.blush}" opacity=".55"/>`;
  // barba (secundários)
  if (e.barba) { const bd = closedPath([P(-130, 20), P(-120, 100), P(-60, 150), P(0, 166), P(60, 150), P(120, 100), P(130, 20), P(90, 70), P(40, 60), P(0, 86), P(-40, 60), P(-90, 70)].map(p => P(p.x + tr * 14, p.y)), 0.85);
    s += group([{ d: bd, fill: e.barba, shadow: e.cabelo.corS }]); }
  // olhos grandes com pálpebra superior pesada (assinatura do protagonista)
  const G = e.olhos.grande, open = clamp((fc.open ?? 1) * (1 - (fc.blink || 0)), 0, 1.25);
  let brows = '';
  for (const sx of [-1, 1]) {
    const k = 1 - sx * tr * 0.18, cx = fx + sx * 66 * (1 - Math.abs(tr) * 0.12) + (sx * tr > 0 ? sx * -4 : 0), cy = -2;
    const rx = 50 * G * k, ry = 53 * G;
    const c = id('o');
    const lid = e.olhos.palpebra;                          // fração do olho coberta pela pálpebra em repouso
    const cover = clamp(lerp(1, lid, open) + (open > 1 ? -(open - 1) * 0.8 : 0), 0, 1);
    const ly = cy - ry + cover * 2 * ry;                     // borda da pálpebra
    const gx = (fc.gx || 0) * 15 * k + tr * 10, gy = (fc.gy || 0) * 12;
    if (cover < 0.93) {
      s += `<clipPath id="${c}"><ellipse cx="${f(cx)}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;
      s += `<ellipse cx="${f(cx)}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="#f4f9ff" stroke="${OL}" stroke-width="7"/>`;
      const ir = 31 * G * (fc.pupila ?? 1) ** 0.25, ix = cx + gx, iy = cy + gy + 4;
      s += `<g clip-path="url(#${c})"><ellipse cx="${f(cx)}" cy="${f(cy + ry * .55)}" rx="${f(rx)}" ry="${f(ry * .5)}" fill="#dceefc"/>` +
        `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${e.olhos.irisS}"/><circle cx="${f(ix - 2)}" cy="${f(iy + 3)}" r="${f(ir * .8)}" fill="${e.olhos.iris}"/>` +
        `<circle cx="${f(ix - 1)}" cy="${f(iy + 9)}" r="${f(ir * .45)}" fill="${e.olhos.irisL}" opacity=".7"/>` +
        `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * .44 * (fc.pupila ?? 1))}" fill="#0b1830"/>` +
        `<circle cx="${f(ix + ir * .38)}" cy="${f(iy - ir * .38)}" r="${f(ir * .3)}" fill="#fff"/><circle cx="${f(ix - ir * .4)}" cy="${f(iy + ir * .42)}" r="${f(ir * .13)}" fill="#fff"/>` +
        `<rect x="${f(cx - rx - 4)}" y="${f(cy - ry - 4)}" width="${f(rx * 2 + 8)}" height="${f(Math.max(0, ly - (cy - ry - 4)))}" fill="${e.pele}"/>` +
        `<rect x="${f(cx - rx - 4)}" y="${f(cy - ry - 4)}" width="${f(rx * 2 + 8)}" height="${f(Math.max(0, ly - (cy - ry - 4)))}" fill="${e.peleS}" opacity=".35"/></g>`;
      // linha da pálpebra (curva acompanha o globo)
      const hw = Math.sqrt(Math.max(0, 1 - ((ly - cy) / ry) ** 2)) * rx;
      if (cover > 0.04) s += `<path d="M${f(cx - hw - 2)} ${f(ly + 2)}Q${f(cx)} ${f(ly - 7)} ${f(cx + hw + 2)} ${f(ly + 2)}" fill="none" stroke="${OL}" stroke-width="6.5" stroke-linecap="round"/>`;
      s += `<ellipse cx="${f(cx)}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${OL}" stroke-width="7"/>`;
    } else {
      s += `<path d="M${f(cx - rx)} ${f(cy + 8)}Q${f(cx)} ${f(cy + 26)} ${f(cx + rx)} ${f(cy + 8)}" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`;
    }
    if (e.oculos) s += `<circle cx="${f(cx)}" cy="${cy}" r="${f(rx + 12)}" fill="none" stroke="${e.oculos}" stroke-width="7"/>`;
    // sobrancelha grossa
    const br = sx < 0 ? (fc.browL || 0) : (fc.browR || 0), ang = (fc.browAng || 0) * -sx;
    const by = cy - ry - 18 - br * 16;
    brows += `<path d="${openPath([P(cx - 46 * k, by + 12 + ang * 14), P(cx - 4, by - 6 - br * 4), P(cx + 44 * k, by + 8 - ang * 14)])}" fill="none" stroke="${OL}" stroke-width="22" stroke-linecap="round"/>` +
      `<path d="${openPath([P(cx - 46 * k, by + 12 + ang * 14), P(cx - 4, by - 6 - br * 4), P(cx + 44 * k, by + 8 - ang * 14)])}" fill="none" stroke="${e.cabelo.corS === '#4d2711' ? '#5a3016' : e.cabelo.cor}" stroke-width="11" stroke-linecap="round"/>`;
  }
  if (e.oculos) s += line([P(fx - 66 + 62 - 12, -6), P(fx, -12), P(fx + 66 - 62 + 12, -6)], 6, e.oculos);
  // nariz pequeno em "u"
  s += `<path d="M${f(fx + tr * 18 - 12)} 46 Q ${f(fx + tr * 18)} 60 ${f(fx + tr * 18 + 12)} 46" fill="none" stroke="#9a5a3e" stroke-width="5.5" stroke-linecap="round"/>`;
  if (e.bigode) s += `<path d="M${f(fx - 50)} 86 Q ${f(fx - 20)} 66 ${f(fx)} 80 Q ${f(fx + 20)} 66 ${f(fx + 50)} 86 Q ${f(fx + 20)} 96 ${f(fx)} 88 Q ${f(fx - 20)} 96 ${f(fx - 50)} 86 Z" fill="${e.bigode}" stroke="${OL}" stroke-width="4"/>`;
  s += `<g transform="translate(${f(fx + tr * 12)} 96)">${boca(fc.boca || 'fechada', e)}</g>`;
  s += hair.frente + brows;
  return s;
}

// ------------------------------------------------------------ CORPO ------------------------------------------------------------
/**
 * pz: { turn (−1..1: 0 frente, ±1 perfil para ±x), lean (rad), hipDy, squash,
 *       head: {turn, tilt, dx, dy, face}, armL/armR: { alvo: P relativo ao ombro | null, ang, mao, maoRot, prop },
 *       legs: { modo:'parado', abre } | { modo:'passos', N:{tornozelo, ang}, F:{tornozelo, ang}, quadril:P } }
 * Retorna string SVG em coordenadas do rig (pés no y = 0).
 */
export function personagem(e, pz) {
  const tr = clamp(pz.turn || 0, -1, 1), at = Math.abs(tr), sg = tr >= 0 ? 1 : -1;
  const lean = pz.lean || 0, sq = pz.squash || 1;
  const hip0 = P((pz.hipX || 0), RIG.hipY + (pz.hipDy || 0));
  const up = rot(P(0, -1), lean), rt = rot(P(1, 0), lean);
  const W = e.largura || 1;
  const T = (x, y) => add(hip0, add(mul(rt, x * W * (1 - at * 0.32)), mul(up, y * sq)));  // y para cima a partir do quadril
  const C = e.roupa, perfil = at > 0.35;
  let out = '';
  // ---------------- pernas ----------------
  const hx = RIG.hipX * W * (1 - at * 0.75);
  const legsOut = [];
  const perna = (nome, lado) => {
    const hipJ = add(hip0, mul(rt, lado * hx));
    let ank, ang = 0;
    if (pz.legs?.modo === 'passos') { const ft = pz.legs[nome]; ank = add(ft.tornozelo, P(lado * hx * 0.2, 0)); ang = ft.ang; }
    else { const ab = pz.legs?.abre ?? 0; ank = P(hip0.x + lado * (hx + 8 + ab), -RIG.pe.alturaTornozelo); }
    const fr = perfil ? sg : (lado || 1);
    const ik = ikPerna(hipJ, ank, RIG.coxa, RIG.canela, perfil ? sg : 1);
    const a = ik.tornozelo;
    // de frente o desvio do joelho aponta para a câmera: escorço reduz o desvio lateral
    const dHA = sub(a, hipJ), u = mul(dHA, 1 / Math.max(len(dHA), 1e-3)), vk = sub(ik.joelho, hipJ), pr = vk.x * u.x + vk.y * u.y;
    const reta = add(hipJ, mul(u, pr));
    const knee = add(reta, mul(sub(ik.joelho, reta), perfil ? 1 : 0.15));
    JUNTAS[nome] = { quadril: hipJ, joelho: knee, tornozelo: a, ikJoelho: ik.joelho };
    const calca = e.calca, escuro = nome === 'F' && perfil;
    const cc = escuro ? calca.corS : calca.cor, cs = escuro ? '#0d1220' : calca.corS;
    const thigh = limb(hipJ, 40 * W, add(knee, mul(sub(knee, hipJ), .08)), 34, .05), shin = limb(knee, 34, a, 30, .05);
    let s = '';
    const pe = perfil ? `<g transform="translate(${f(a.x)} ${f(a.y)}) rotate(${f(ang * 57.3 * sg)}) scale(${sg * (0.75 + at * 0.25)} 1)">${e.sapato === 'simples' ? sapatoSimples(e, true) : tenisPerfil(e)}</g>`
      : `<g transform="translate(${f(a.x + lado * 4)} ${f(a.y + 4)})">${e.sapato === 'simples' ? sapatoSimples(e, false) : tenisFrente(e, lado)}</g>`;
    if (e.roupa.tipo === 'vestido') {     // pernas com pele abaixo do vestido
      s += group([{ d: limb(hipJ, 26, knee, 22, .05), fill: e.pele, shadow: e.peleS }, { d: limb(knee, 22, a, 18, .05), fill: e.pele, shadow: e.peleS }]) + pe;
    } else {
      s += (perfil ? pe : '') + group([{ d: shin, fill: cc, shadow: cs }, { d: thigh, fill: cc, shadow: cs }]);
      // barra e vinco da calça
      const sd = sub(a, knee), sn = mul(P(-sd.y, sd.x), 1 / Math.max(len(sd), 1));
      s += line([add(a, add(mul(sn, 28), mul(sd, -0.1))), add(a, add(mul(sn, -28), mul(sd, -0.1)))], 3, OL, .35);
      s += line([mix(hipJ, knee, .35), mix(hipJ, knee, .85)], 3, '#ffffff', .08);
      if (perfil) s += line([add(knee, mul(sn, -6)), add(knee, add(mul(sn, -16), mul(sd, .12)))], 3, OL, .35);
      if (!perfil) s += pe;
    }
    return s;
  };
  // ordem de profundidade
  if (perfil) { legsOut.push(perna('F', 0)); legsOut.push(perna('N', 0)); }
  else { legsOut.push(perna('F', -1)); legsOut.push(perna('N', 1)); }
  JUNTAS.quadris = { N: JUNTAS.N.quadril, F: JUNTAS.F.quadril };

  // ---------------- braços ----------------
  const ombro = lado => T(perfil ? -sg * 8 + lado * 10 : lado * RIG.ombroX, 208);
  const desenhaBraco = (lado, a, escuro) => {
    const sh = ombro(lado);
    const L1 = RIG.braco, L2 = RIG.antebraco;
    let alvo = a?.alvo ? add(sh, a.alvo) : add(sh, P(lado * 22, L1 + L2 - 30));
    // cotovelo: para fora (frente) ou para trás (perfil)
    const ladoCot = a?.cotovelo ?? (perfil ? -sg : lado);
    const ik = ik2Lado(sh, alvo, L1, L2, ladoCot);
    const el = ik.meio, w = ik.fim;
    JUNTAS['braco' + lado] = { ombro: sh, cotovelo: el, punho: w };
    const pele = escuro ? e.peleS : e.pele, peleS = escuro ? shade(e.peleS) : e.peleS;
    const cor = escuro ? C.corS : C.cor, corS = escuro ? shade(C.corS) : C.corS;
    const dirF = Math.atan2(w.y - el.y, w.x - el.x);
    const manga = e.roupa.manga ?? 1;            // 1 = manga comprida, 0.45 = curta
    let s = '';
    const up = limb(sh, 34, el, 29, .06), fo = limb(el, 29, w, 24, .06);
    if (manga >= 1) {
      s += group([{ d: up, fill: cor, shadow: corS }, { d: fo, fill: cor, shadow: corS }]);
      s += line([add(el, rot(P(-14, 0), dirF)), add(el, rot(P(6, 10), dirF))], 3.5, OL, .35);
      // punho do moletom
      const cuff = limb(mix(el, w, .82), 27, add(w, rot(P(4, 0), dirF)), 27, 0);
      s += group([{ d: cuff, fill: escuro ? corS : (C.corL || cor), shadow: corS }]);
    } else {
      const slEnd = mix(sh, el, manga * 1.6);
      s += group([{ d: limb(sh, 26, el, 23, .05), fill: pele, shadow: peleS }, { d: limb(el, 23, w, 19, .05), fill: pele, shadow: peleS }]);
      s += group([{ d: limb(sh, 38, slEnd, 34, .03), fill: cor, shadow: corS }]);
    }
    const rotM = dirF * 57.3 + (a?.maoRot || 0);
    const side = a?.thumb ?? (lado < 0 ? -1 : 1) * (perfil ? -1 : 1);
    let prop = '';
    if (a?.prop) prop = `<g transform="translate(${f(w.x)} ${f(w.y)})">${a.prop}</g>`;
    s += (a?.propAtras ? prop : '') + `<g transform="translate(${f(w.x)} ${f(w.y)}) rotate(${f(rotM)})">${mao(a?.mao || 'relax', side, pele, peleS)}</g>` + (a?.propAtras ? '' : prop);
    return s;
  };
  const shade = c => { const n = parseInt(c.slice(1), 16), k = 0.78; return '#' + [16, 8, 0].map(b => Math.round(((n >> b) & 255) * k).toString(16).padStart(2, '0')).join(''); };

  // braço de trás (em perfil) antes de tudo
  const ladoTras = perfil ? -sg : -1, ladoFrente = perfil ? sg : 1;
  const armTras = perfil ? (sg > 0 ? pz.armL : pz.armR) : null;
  if (perfil) out += desenhaBraco(ladoTras, armTras, true);
  out += legsOut.join('');

  // ---------------- tronco ----------------
  const hem = pz.hem || 0;
  if (C.tipo === 'vestido') {
    const v = closedPath([T(-60, 208), T(-104, 190), T(-118, 80), T(-150, -60 - hem), T(0, -74), T(150, -60 + hem), T(118, 80), T(104, 190), T(60, 208)], .85);
    out += group([{ d: v, fill: C.cor, shadow: C.corS, extra: (C.estampa ? Array.from({ length: 14 }, (_, i) => { const q = T(-110 + (i % 5) * 55 + (i > 4 ? 25 : 0), 160 - Math.floor(i / 5) * 80); return `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="9" fill="${C.estampa}" opacity=".8"/>`; }).join('') : '') }]);
  } else {
    const tp = [T(-50, 214), T(-118, 196), T(-134, 150), T(-128, 60), T(-128, 6), T(-122, -30), T(0, -36), T(122, -30), T(128, 6), T(128, 60), T(134, 150), T(118, 196), T(50, 214)];
    let tx = '';
    if (C.tipo === 'moletom') {
      // barra canelada
      const b = closedPath([T(-124, 16), T(124, 16), T(122, -30), T(0, -36), T(-122, -30)], .6);
      tx += `<path d="${b}" fill="${C.corS}" opacity=".55"/>` + line([T(-122, 16), T(122, 16)], 4, OL, .6);
      // bolso canguru
      const px = -tr * 30;
      const bolso = closedPath([T(px - 66, 40), T(px - 46, 104), T(px + 46, 104), T(px + 66, 40)], .4);
      tx += `<path d="${bolso}" fill="none" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>` + line([T(px - 50, 98), T(px + 50, 98)], 3, C.corL, .6);
      // dobras
      tx += line([T(-96, 150), T(-80, 120)], 4, OL, .3) + line([T(92, 140), T(78, 112)], 4, OL, .3);
    } else if (C.tipo === 'camisa') {
      for (let i = 0; i < 4; i++) { const q = T(-tr * 30, 170 - i * 48); tx += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="7" fill="${C.corL || '#fff'}" stroke="${OL}" stroke-width="3"/>`; }
      tx += line([T(-tr * 30 - 2, 200), T(-tr * 30 - 2, -30)], 3, OL, .35);
    } else if (C.tipo === 'camiseta' && C.estampa) {
      const q = T(-tr * 30, 110); tx += `<g transform="translate(${f(q.x)} ${f(q.y)}) rotate(${f(lean * 57.3)})">${C.estampa}</g>`;
    }
    if (e.avental) { const av = closedPath([T(-80, 120), T(80, 120), T(96, -60), T(-96, -60)], .3); tx += `<path d="${av}" fill="${e.avental}" stroke="${OL}" stroke-width="5"/>` + line([T(-70, 60), T(70, 60)], 3, OL, .25); }
    out += group([{ d: closedPath(tp, .8), fill: C.cor, shadow: C.corS, extra: tx }]);
  }
  // capuz atrás do pescoço + cordões
  const neckB = T(-tr * 24, 216);
  if (C.tipo === 'moletom') {
    const capuz = closedPath([T(-96 - tr * 20, 206), T(-80 - tr * 20, 250), T(-tr * 24, 262), T(80 - tr * 20, 250), T(96 - tr * 20, 206), T(40 - tr * 24, 196), T(-tr * 24, 176), T(-40 - tr * 24, 196)], .8);
    out += group([{ d: capuz, fill: C.cor, shadow: C.corS }]);
    out += `<path d="${closedPath([T(-34 - tr * 24, 214), T(-tr * 24, 168), T(34 - tr * 24, 214)], .7)}" fill="#f4f4f0" stroke="${OL}" stroke-width="5"/>`;
    for (const sx of [-1, 1]) {
      const c0 = T(sx * 30 - tr * 26, 196), c1 = T(sx * 32 - tr * 26 + (pz.cordao || 0) * sx, 110 + Math.abs(pz.cordao || 0) * 0.3);
      out += `<path d="M${f(c0.x)} ${f(c0.y)}L${f(c1.x)} ${f(c1.y)}" stroke="${OL}" stroke-width="15" stroke-linecap="round"/><path d="M${f(c0.x)} ${f(c0.y)}L${f(c1.x)} ${f(c1.y)}" stroke="${C.cordao}" stroke-width="7" stroke-linecap="round"/>`;
    }
  } else {
    out += `<path d="${closedPath([T(-38 - tr * 24, 214), T(-tr * 24, 176), T(38 - tr * 24, 214)], .7)}" fill="${e.peleS}" stroke="${OL}" stroke-width="5"/>`;
    if (C.tipo === 'camisa') out += group([{ d: closedPath([T(-60 - tr * 24, 216), T(-tr * 24, 176), T(-14 - tr * 24, 226)], .3), fill: C.corL || '#fff', shadow: '#ddd' }, { d: closedPath([T(60 - tr * 24, 216), T(-tr * 24, 176), T(14 - tr * 24, 226)], .3), fill: C.corL || '#fff', shadow: '#ddd' }]);
  }
  // pescoço e cabeça
  const Hh = pz.head || {};
  const headC = add(neckB, rot(P(0, -160), lean + (Hh.tilt || 0) * 0.4));
  out += group([{ d: limb(add(neckB, rot(P(0, 6), lean)), 34, add(headC, P(0, 110)), 34, 0), fill: e.pele, shadow: e.peleS }]);
  out += `<g transform="translate(${f(headC.x)} ${f(headC.y)}) rotate(${f((Hh.tilt || 0) * 57.3)}) scale(${fs((Hh.escala || 1) * (e.cabeca || 1.14))})">${cabeca(e, Hh)}</g>`;
  JUNTAS.cabeca = headC;
  // braços da frente
  if (perfil) out += desenhaBraco(ladoFrente, sg > 0 ? pz.armR : pz.armL, false);
  else { out += desenhaBraco(-1, pz.armL, false) + desenhaBraco(1, pz.armR, false); }
  return out;
}

/** Pose padrão em pé, frontal */
export function poseBase(over = {}) {
  return {
    turn: 0, lean: 0, hipDy: 0, squash: 1,
    head: { turn: 0, tilt: 0, dx: 0, dy: 0, face: { open: 1, blink: 0, gx: 0, gy: 0, browL: 0, browR: 0, browAng: 0, boca: 'fechada', pupila: 1 } },
    armL: { alvo: P(-30, 272), mao: 'relax' }, armR: { alvo: P(30, 272), mao: 'relax' },
    legs: { modo: 'parado', abre: 0 }, ...over,
  };
}
