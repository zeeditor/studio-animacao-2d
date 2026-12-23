// Núcleo: traço, utilidades, câmera e rig dos personagens (Canvas 2D determinístico)
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { ik2Lado, ikPerna, criarPassos, passosRegulares } from './locomocao.js';
import { fileURLToPath } from 'url';
GlobalFonts.registerFromPath(fileURLToPath(new URL('../assets/anton-latin-400-normal.woff2', import.meta.url)), 'Anton');
export const W = 1080, H = 1920, OUT = '#1c1320', TAU = Math.PI * 2;
export let c = null; export const setCtx = x => { c = x; };
export const G = { T: 0 };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const io = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const outC = k => 1 - Math.pow(1 - clamp(k), 3);
export const inC = k => Math.pow(clamp(k), 3);
export const back = k => { k = clamp(k); const s = 1.9; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
export const el = k => { k = clamp(k); return k === 0 ? 0 : k === 1 ? 1 : Math.pow(2, -9 * k) * Math.sin((k * 9 - .75) * TAU / 3) + 1; };
export const seg = (t, a, b, e = io) => e((t - a) / (b - a));
export const tw = (t, a, b, v0, v1, e = io) => lerp(v0, v1, seg(t, a, b, e));
export const S = Math.sin, K = Math.cos;
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
export const dk = (a, k = .2) => mix(a, '#150c1e', k), lt = (a, k = .2) => mix(a, '#ffffff', k);
export const rgba = (h, a) => `rgba(${hx(h).join(',')},${a})`;
export const pathPoly = (p, close = true) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); };
export const fs = (f, w = 6, s = OUT) => { if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = s; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } };
export const poly = (p, f, w = 6, s = OUT) => { pathPoly(p); fs(f, w, s); };
export const line = (p, w, col = OUT) => { pathPoly(p, false); fs(null, w, col); };
export const curve = (p, w, col = OUT) => { c.beginPath(); c.moveTo(p[0], p[1]); p.length === 6 ? c.quadraticCurveTo(...p.slice(2)) : c.bezierCurveTo(...p.slice(2)); fs(null, w, col); };
export const ell = (x, y, a, b, f, w = 6, s = OUT, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(a, .1), Math.max(b, .1), r, 0, TAU); fs(f, w, s); };
export const rr = (x, y, w, h, r, f, lw = 6, s = OUT) => { c.beginPath(); c.roundRect(x, y, w, h, r); fs(f, lw, s); };
export const rect = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
export const at = (x, y, s, fn, r = 0) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s, s); fn(); c.restore(); };
export const alpha = (a, fn) => { if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
export const blend = (m, a, fn) => { c.save(); c.globalCompositeOperation = m; c.globalAlpha *= a; fn(); c.restore(); };
export const lg = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; };
export const glow = (x, y, r, col, a = 1, m = 'screen') => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.4, rgba(col, a * .4)); g.addColorStop(1, rgba(col, 0)); c.save(); c.globalCompositeOperation = m; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
// texturas procedurais (ladrilháveis) aplicadas como padrão: acompanham o objeto, não a tela
const TX = {};
const ruido = (n, fx, fy, sd) => { const g = new Float32Array(fx * fy); for (let i = 0; i < g.length; i++) g[i] = rnd(i * 1.7 + sd); const out = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * fx, v = y / n * fy, a = Math.floor(u), b = Math.floor(v), p = io(u - a), q = io(v - b), A = a % fx, B = (a + 1) % fx, C = b % fy, D = (b + 1) % fy; out[y * n + x] = lerp(lerp(g[C * fx + A], g[C * fx + B], p), lerp(g[D * fx + A], g[D * fx + B], p), q); } return out; };
const mkTex = (nome, oct, forca, corte = 0) => { const n = 512, cv = createCanvas(n, n), x = cv.getContext('2d'), im = x.createImageData(n, n), L = oct.map(([fx, fy, w], i) => [ruido(n, fx, fy, i * 91 + nome.length * 7), w]), tot = oct.reduce((a, o) => a + o[2], 0); for (let i = 0; i < n * n; i++) { let v = 0; for (const [q, w] of L) v += q[i] * w; v = (v / tot - .5) * 2; if (corte) v = Math.sign(v) * Math.max(0, Math.abs(v) - corte) / (1 - corte); const k = v > 0 ? 255 : 0; im.data[i * 4] = v > 0 ? 255 : 30; im.data[i * 4 + 1] = v > 0 ? 246 : 14; im.data[i * 4 + 2] = v > 0 ? 224 : 52; im.data[i * 4 + 3] = Math.min(255, Math.abs(v) * forca); } x.putImageData(im, 0, 0); TX[nome] = cv; };
mkTex('pintura', [[5, 5, 1], [11, 11, .8], [29, 29, .5], [90, 90, .35]], 330);
mkTex('pincel', [[3, 22, 1], [7, 60, .9], [16, 140, .6]], 330, .06);
mkTex('fibra', [[26, 2, 1], [70, 4, .9], [150, 7, .6]], 300, .05);
mkTex('reboco', [[8, 8, .7], [60, 60, .6], [170, 170, .8]], 340, .08);
const PT = {};
export const tex = (nome, a = .3) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = PT[nome] ??= c.createPattern(TX[nome], 'repeat'); c.fill(); c.restore(); };
export const texR = (x, y, w, h, nome, a, k = 1) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.scale(k, k); c.beginPath(); c.rect(x / k, y / k, w / k, h / k); tex(nome, a); c.restore(); };
// caixa com volume: textura, luz no topo e à esquerda, sombra lateral e oclusão na base
export const box = (x, y, w, h, col, r = 4, lw = 6, sh = .2) => {
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); if (w * h > 5000) tex('reboco', .30); c.clip();
  c.fillStyle = lg(x, 0, x + w, 0, [[0, 'rgba(255,240,205,.16)'], [.3, 'rgba(255,255,255,0)'], [.74, 'rgba(26,12,48,0)'], [.78, `rgba(26,12,48,${sh * .8})`], [1, `rgba(26,12,48,${sh * 1.4})`]]); c.fillRect(x, y, w, h);
  if (h > 60) { c.fillStyle = lg(0, y, 0, y + h, [[0, 'rgba(255,255,255,.10)'], [.35, 'rgba(255,255,255,0)'], [.72, 'rgba(26,12,48,0)'], [1, 'rgba(26,12,48,.26)']]); c.fillRect(x, y, w, h); }
  rect(x, y, w, Math.min(7, h * .1), 'rgba(255,255,255,.28)'); c.restore();
  c.beginPath(); c.roundRect(x, y, w, h, r); fs(null, lw);
};
export const text = (s, x, y, size, f, lw = 0, st = OUT, al = 'center') => { c.font = `${size}px Anton`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); };
// câmera: camadas com paralaxe p (0 = infinito, 1 = plano da ação, >1 = primeiro plano)
export const cam = { x: 0, y: 0, z: 1, r: 0 };
export const setCam = (x = 0, y = 0, z = 1, r = 0) => Object.assign(cam, { x, y, z, r });
export const AMB = {}; // luz e atmosfera da cena corrente (ver luz.js)
export const EX = { lista: [], fez: new Set() }; // elementos de cenário adicionais {p, f}, inseridos na ordem de profundidade
const novo = () => { const k = createCanvas(W, H); return k.getContext('2d'); };
const BL = [novo(), novo()]; let emBlur = 0;
const mira = (p, x = cam.x) => { const z = 1 + (cam.z - 1) * (p < 1 ? .35 + .65 * p : p), T = G.T, q = Math.min(p, 1.4); c.translate(W / 2, H / 2); c.rotate(cam.r + S(T * .53) * .0018 * q); c.scale(z * 1.012, z * 1.012); c.translate(-W / 2 - x * p + S(T * .71) * 5 * q, -H / 2 - cam.y * p + S(T * .93 + 1) * 4 * q); };
export const comBlur = (px, fn) => { if (!px || emBlur) return fn(); const main = c, k = BL[0]; emBlur = 1; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); k.setTransform(main.getTransform()); c = k; fn(); c = main; emBlur = 0; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${px}px)`; c.drawImage(k.canvas, 0, 0); c.filter = 'none'; c.restore(); };
const desenhaL = (p, fn) => { const b = p > 1.12 ? 5 * (p - .85) * (AMB.dof ?? 1) : p >= .02 && p <= .3 ? 1.6 * (AMB.dof ?? 1) : 0; comBlur(b, () => { c.save(); mira(p); fn(); c.restore(); }); if (p >= .1 && p < .75 && AMB.ha) { c.save(); mira(p); c.fillStyle = lg(0, 760, 0, 1440, [[0, rgba(AMB.haze, 0)], [.62, rgba(AMB.haze, AMB.ha * (1 - p))], [1, rgba(AMB.haze, AMB.ha * (1 - p) * .55)]]); c.fillRect(-1500, 700, 8000, 780); c.restore(); } };
export const extras = (ate, dentro = false) => { for (const e of EX.lista) if (!EX.fez.has(e) && e.p <= ate && (e.p !== 1 || dentro)) { EX.fez.add(e); if (e.p === 1) e.f(); else desenhaL(e.p, e.f); } };
export const layer = (p, fn) => { extras(p - .0001); desenhaL(p, fn); };
// plano da ação com o personagem acompanhado pela câmera (mesmo zoom e respiração do chão)
export const tela = fn => { extras(1, true); c.save(); mira(1, 0); fn(); c.restore(); };
// ───────── luz: volume, contraluz e sombra projetada a partir da silhueta real
const LA = novo(), LB = novo(); let emLuz = 0;
export const iluminar = (fx, fy, s, fn, { larg = 440, alt = 900, sombra = 1 } = {}) => {
  if (emLuz || !AMB.key) return fn(); const main = c, M = main.getTransform(), X = M.a * fx + M.c * fy + M.e, Y = M.b * fx + M.d * fy + M.f, q = Math.hypot(M.a, M.b) * s;
  const x0 = Math.max(0, Math.floor(X - larg * q)), x1 = Math.min(W, Math.ceil(X + larg * q)), y0 = Math.max(0, Math.floor(Y - alt * q)), y1 = Math.min(H, Math.ceil(Y + 70 * q)), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return fn();
  const A = AMB, id = k => { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; }; emLuz = 1; id(LA); LA.clearRect(x0, y0, w, h); LA.save(); LA.beginPath(); LA.rect(x0, y0, w, h); LA.clip(); LA.setTransform(M); c = LA; const ret = fn(); c = main; LA.restore(); emLuz = 0; id(LA);
  const lx = A.lado; main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  if (sombra && A.so > 0) { id(LB); LB.clearRect(x0, y0, w, h); LB.drawImage(LA.canvas, x0, y0, w, h, x0, y0, w, h); LB.globalCompositeOperation = 'source-in'; LB.fillStyle = A.sc; LB.fillRect(x0, y0, w, h); main.save(); main.setTransform(1, 0, lx * A.sk, -A.sl, -lx * A.sk * Y, Y + A.sl * Y); main.globalAlpha = A.so * sombra; main.filter = 'blur(4px)'; const hh = Math.max(1, Math.min(h, Y - y0)); main.drawImage(LB.canvas, x0, y0, w, hh, x0, y0, w, hh); main.filter = 'none'; main.restore(); }
  LA.globalCompositeOperation = 'source-atop'; const hw = 120 * q, g = LA.createLinearGradient(X + lx * hw, Y - 560 * q, X - lx * hw, Y - 120 * q); g.addColorStop(0, rgba(A.key, A.ka)); g.addColorStop(.45, rgba(A.key, 0)); g.addColorStop(.55, rgba(A.sh, 0)); g.addColorStop(1, rgba(A.sh, A.sa)); LA.fillStyle = g; LA.fillRect(x0, y0, w, h);
  if (A.ra > 0) { const d1 = clamp(7 * q, 3, 13), d2 = d1 + clamp(4.4 * q, 2.5, 7.5); id(LB); LB.clearRect(x0, y0, w, h); LB.drawImage(LA.canvas, x0, y0, w, h, x0 - lx * d1, y0 + d1 * .7, w, h); LB.globalCompositeOperation = 'destination-out'; LB.drawImage(LA.canvas, x0, y0, w, h, x0 - lx * d2, y0 + d2 * .7, w, h); LB.globalCompositeOperation = 'source-in'; LB.fillStyle = A.rim; LB.fillRect(x0, y0, w, h); LA.globalAlpha = A.ra * .62; LA.drawImage(LB.canvas, x0, y0, w, h, x0, y0, w, h); }
  id(LA); main.drawImage(LA.canvas, x0, y0, w, h, x0, y0, w, h); main.restore(); return ret;
};

// ───────────── PERSONAGENS ─────────────
const AD = { hr: 94, tw: 72, hw: 60, th: 188, leg: 244, al: 86, lw: 40, lg: 50, foot: 1.12 };
const KD = { hr: 88, tw: 52, hw: 44, th: 126, leg: 142, al: 60, lw: 33, lg: 40, foot: .92 };
export const limb = (p, w, col, o = 6) => { line(p, w + o * 2, OUT); line(p, w, col); };
const strands = (list, w, col) => list.forEach(p => curve(p, w, col));

const hair = {
  guri: (r, tn, sw, d) => { // cabelo bagunçado com topete
    c.beginPath(); c.moveTo(-r * 1.02, r * .1);
    c.quadraticCurveTo(-r * 1.2, -r * .5, -r * .86, -r * .82); c.lineTo(-r * .98 + sw, -r * 1.08);
    c.quadraticCurveTo(-r * .6, -r * 1.12, -r * .46, -r * 1.12); c.lineTo(-r * .4 + sw * 1.6, -r * 1.4);
    c.quadraticCurveTo(-r * .06, -r * 1.3, r * .1, -r * 1.16); c.lineTo(r * .36 + sw * 1.6, -r * 1.36);
    c.quadraticCurveTo(r * .56, -r * 1.16, r * .62, -r * 1.0); c.lineTo(r * .96 + sw, -r * 1.02);
    c.quadraticCurveTo(r * 1.2, -r * .4, r * 1.02, r * .1);
    const f = tn * r * .2;
    c.lineTo(r * .84, -r * .24); c.quadraticCurveTo(r * .7 + f, -r * .3, r * .56 + f, -r * .56); c.quadraticCurveTo(r * .42 + f, -r * .3, r * .22 + f, -r * .34);
    c.quadraticCurveTo(r * .2 + f, -r * .5, r * .06 + f, -r * .62); c.quadraticCurveTo(-r * .1 + f, -r * .34, -r * .34 + f, -r * .32); c.quadraticCurveTo(-r * .3 + f, -r * .48, -r * .42 + f, -r * .58);
    c.quadraticCurveTo(-r * .6 + f, -r * .3, -r * .84, -r * .2); c.closePath(); fs(d.hair);
    strands([[-r * .7, -r * .74, -r * .5, -r * .96, -r * .2, -r * .98], [r * .1, -r * .94, r * .4, -r * .96, r * .62, -r * .74]], 6, lt(d.hair, .22));
  },
  curto: (r, tn, sw, d) => { c.beginPath(); c.moveTo(-r * 1.0, r * .02); c.bezierCurveTo(-r * 1.2, -r * 1.3, r * 1.2, -r * 1.3, r * 1.0, r * .02); c.lineTo(r * .86, -r * .28); c.quadraticCurveTo(tn * r * .2, -r * .72, -r * .86, -r * .28); c.closePath(); fs(d.hair); strands([[-r * .5, -r * .7, 0, -r * .92, r * .5, -r * .7]], 6, lt(d.hair, .2)); },
  careca: (r, tn, sw, d) => { for (const i of [-1, 1]) { c.beginPath(); c.moveTo(i * r * .98, r * .2); c.quadraticCurveTo(i * r * 1.18, -r * .2, i * r * .88, -r * .48); c.quadraticCurveTo(i * r * .84, -r * .1, i * r * .84, r * .1); c.closePath(); fs(d.hair); } },
  longo: (r, tn, sw, d) => { c.beginPath(); c.moveTo(-r * .98, r * .1); c.bezierCurveTo(-r * 1.2, -r * 1.36, r * 1.2, -r * 1.36, r * .98, r * .1); c.quadraticCurveTo(r * .84, -r * .5, r * .1 + tn * r * .3, -r * .72); c.quadraticCurveTo(-r * .8, -r * .5, -r * .98, r * .1); fs(d.hair); strands([[-r * .72, -r * .6, -r * .4, -r * .98, r * .1, -r * .96]], 7, lt(d.hair, .2)); },
  chiquinhas: (r, tn, sw, d) => { hair.longo(r, tn, sw, d); c.setLineDash([]); },
  crespo: (r, tn, sw, d) => { c.beginPath(); for (let i = 0; i <= 11; i++) { const a = Math.PI + (i / 11) * Math.PI; c.arc(K(a) * r * .95, S(a) * r * .9 - r * .34, r * .3, 0, TAU); c.closePath(); } fs(null, 12); c.fillStyle = d.hair; c.fill(); c.beginPath(); c.ellipse(0, -r * .8, r * .9, r * .34, 0, 0, TAU); c.fill(); },
  capuz: () => {}, nada: () => {},
};
const hairBack = {
  longo: (r, tn, sw, d) => { c.beginPath(); c.moveTo(-r * .95, -r * .4); c.bezierCurveTo(-r * 1.35, r * .4, -r * 1.2 + sw * 2, r * 1.2, -r * .95 + sw * 3, r * 1.62); c.quadraticCurveTo(sw * 2, r * 1.8, r * .95 + sw * 3, r * 1.62); c.bezierCurveTo(r * 1.2 + sw * 2, r * 1.2, r * 1.35, r * .4, r * .95, -r * .4); c.closePath(); fs(dk(d.hair, .15)); },
  chiquinhas: (r, tn, sw, d) => { for (const i of [-1, 1]) { ell(i * r * 1.12 + sw, -r * .5, r * .42, r * .42, d.hair); ell(i * r * .92, -r * .42, 11, 14, d.acc || '#fff', 5); } },
  capuz: (r, tn, sw, d) => { ell(0, -r * .06, r * 1.22, r * 1.24, d.top); },
};
const hats = {
  chapeu: (r, d, sw) => { // chapéu campeiro com barbicacho
    const h = d.hatc || '#6b4424';
    ell(0, -r * .44, r * .92, r * .2, 'rgba(50,14,50,.24)', 0); ell(0, -r * .62, r * 1.52, r * .3, h, 6); c.beginPath(); c.moveTo(-r * .8, -r * .66); c.bezierCurveTo(-r * .86, -r * 1.5, -r * .4, -r * 1.56, 0, -r * 1.4); c.bezierCurveTo(r * .4, -r * 1.56, r * .86, -r * 1.5, r * .8, -r * .66); c.quadraticCurveTo(0, -r * .44, -r * .8, -r * .66); fs(h);
    c.beginPath(); c.moveTo(-r * .82, -r * .84); c.quadraticCurveTo(0, -r * .6, r * .82, -r * .84); c.lineTo(r * .8, -r * .66); c.quadraticCurveTo(0, -r * .42, -r * .8, -r * .66); c.closePath(); fs(dk(h, .5), 4);
    curve([-r * .5, -r * 1.18, -r * .3, -r * 1.36, -r * .06, -r * 1.24], 6, lt(h, .25));
  },
  boina: (r, d) => { const h = d.hatc; c.beginPath(); c.moveTo(-r * .98, -r * .38); c.bezierCurveTo(-r * 1.7, -r * 1.0, -r * .6, -r * 1.42, 0, -r * 1.32); c.bezierCurveTo(r * .9, -r * 1.4, r * 1.3, -r * .9, r * .98, -r * .38); c.quadraticCurveTo(0, -r * .72, -r * .98, -r * .38); fs(h); curve([-r * .9, -r * .52, 0, -r * .9, r * .9, -r * .52], 5, dk(h, .4)); curve([-r * .8, -r * .98, -r * .4, -r * 1.2, 0, -r * 1.18], 6, lt(h, .22)); },
  capacete: (r, d) => { c.beginPath(); c.moveTo(-r * 1.08, -r * .3); c.bezierCurveTo(-r * 1.1, -r * 1.5, r * 1.1, -r * 1.5, r * 1.08, -r * .3); c.quadraticCurveTo(0, -r * .56, -r * 1.08, -r * .3); fs(d.hatc); c.beginPath(); c.moveTo(-r * .16, -r * 1.18); c.lineTo(r * .16, -r * 1.18); c.lineTo(r * .16, -r * .46); c.lineTo(-r * .16, -r * .46); c.closePath(); fs('#fff', 4); },
};
export const CAST = {
  guri: { ...KD, skin: '#efbb92', hair: '#5c3521', hs: 'guri', top: '#f4a92f', pants: '#33608f', shoe: '#8a4d28', scarf: '#d93434', style: 'jaqueta', seed: 1 },
  pai: { ...AD, skin: '#dba277', hair: '#2f1f1a', hs: 'curto', top: '#f3ede0', pants: '#96724a', shoe: '#3a2620', scarf: '#d93434', style: 'guaiaca', bomb: 1, hat: 'chapeu', bigode: 1, seed: 2 },
  mae: { ...AD, tw: 62, hw: 56, lw: 34, skin: '#e3aa7d', hair: '#3b2119', hs: 'longo', top: '#1f9c8f', pants: '#e3aa7d', shoe: '#7c3f2c', saia: '#c24a5a', style: 'vestido', fem: 1, seed: 3 },
  vo: { ...AD, leg: 226, skin: '#f0c4a2', hair: '#eceaf0', hs: 'careca', top: '#a9c3dc', pants: '#56617c', shoe: '#3a2620', scarf: '#f5f1e6', vest: '#6a4b3a', style: 'colete', bomb: 1, hat: 'boina', hatc: '#3d4a63', bigode: 1, velho: 1, seed: 4 },
  azul: { ...KD, skin: '#7f4e33', hair: '#2a1a1c', hs: 'chiquinhas', top: '#2f8fd8', stripes: ['#141a26', '#ffffff'], pants: '#1d2433', shoe: '#e9edf4', acc: '#ffffff', style: 'camisa', short: 1, fem: 1, seed: 5 },
  verm: { ...KD, skin: '#f6cdae', hair: '#c9622b', hs: 'curto', top: '#d9262e', pants: '#f1f1f4', shoe: '#a51b22', style: 'camisa', gola: '#fff', short: 1, sardas: 1, seed: 6 },
  p1: { ...AD, skin: '#6d412b', hair: '#1f1518', hs: 'crespo', top: '#ef7b3c', pants: '#38456b', shoe: '#eef0f4', style: 'camisa', short: 1, oculos: 1, seed: 7 },
  p2: { ...AD, tw: 62, lw: 34, skin: '#f4cfa8', hair: '#1c1a24', hs: 'longo', top: '#8a5cc0', pants: '#2f3d5c', shoe: '#e05a70', style: 'camisa', fem: 1, seed: 8 },
  p3: { ...AD, tw: 62, lw: 34, skin: '#f7d2b6', hair: '#e2b04a', hs: 'longo', top: '#e8566b', pants: '#4a5f86', shoe: '#5a3526', style: 'camisa', fem: 1, seed: 9 },
  p4: { ...AD, skin: '#b87a50', hair: '#231a1c', hs: 'curto', top: '#3faa68', pants: '#5b4a3c', shoe: '#e9e9ee', style: 'camisa', short: 1, seed: 10 },
  ital: { ...AD, tw: 62, lw: 34, skin: '#f2c49c', hair: '#4a2a1c', hs: 'longo', top: '#ffffff', pants: '#f2c49c', shoe: '#4a2a1c', saia: '#2f9e58', style: 'corpete', corp: '#c9303a', fem: 1, seed: 11 },
  alem: { ...AD, skin: '#f7cfb0', hair: '#d9a441', hs: 'curto', top: '#ffffff', pants: '#5a4630', shoe: '#3a2620', style: 'susp', susp: '#5a4630', hat: 'chapeu', hatc: '#3f6b45', bermuda: 1, seed: 12 },
  alema: { ...AD, tw: 62, lw: 34, skin: '#f7cfb0', hair: '#e6b655', hs: 'longo', top: '#ffffff', pants: '#f7cfb0', shoe: '#2c2024', saia: '#3167ad', style: 'corpete', corp: '#23314f', fem: 1, seed: 13 },
  ladrao: { ...AD, skin: '#9a7a70', hair: '#222', hs: 'capuz', top: '#3b3a4c', pants: '#25242f', shoe: '#15141b', style: 'moletom', seed: 14 },
  resg: { ...AD, skin: '#a86c46', hair: '#241a1a', hs: 'curto', top: '#e8432f', pants: '#26334d', shoe: '#1c1c24', style: 'colsalva', hat: 'capacete', hatc: '#f2b632', seed: 15 },
};
const face = (d, p, r) => {
  const tn = p.turn ?? 0, fx = tn * r * .3, fy = (p.nod ?? 0) * r * .16;
  const mk = Math.floor(G.T * .8 + d.seed * .37), sac = seg(G.T * .8 + d.seed * .37 - mk, 0, .12), mx1 = lerp(rnd(mk + d.seed * 7) - .5, rnd(mk + 1 + d.seed * 7) - .5, sac); const lx = (p.lx ?? tn * .5) + mx1 * .3, ly = (p.ly ?? 0) + (rnd(Math.floor(mk / 2) + d.seed) - .5) * .12;
  const per = 2.7 + rnd(d.seed) * 1.6, ph = (G.T + rnd(d.seed + 9) * 5) % per;
  const bl = p.closed ? 1 : ph < .16 ? S(ph / .16 * Math.PI) : 0;
  if (p.blush !== 0) for (const i of [-1, 1]) ell(fx + i * r * .56, fy + r * .32, r * .17, r * .1, rgba('#ff5a5a', .28 * (p.blush ?? 1)), 0);
  if (d.sardas) for (const i of [-1, 1]) for (let k = 0; k < 3; k++) ell(fx + i * r * (.46 + k * .08), fy + r * (.26 + (k % 2) * .07), 3.4, 3.4, '#c97b4d', 0);
  const big = p.big ?? 1, lid = p.lid ?? 0, br = p.brow ?? 0;
  for (const i of [-1, 1]) {
    const ex = fx + i * r * .33 * (1 - Math.abs(tn) * .1), ey = fy - r * .04, a = r * .235 * big * (i * tn < 0 ? 1 : 1 - Math.abs(tn) * .16), b = r * .285 * big;
    if (bl > .8) { curve([ex - a, ey + 4, ex, ey + b * (p.closed && p.smile > 0 ? -.55 : .5), ex + a, ey + 4], 7); }
    else {
      c.save(); c.beginPath(); c.ellipse(ex, ey, a, b, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      rect(ex - a, ey - b, a * 2, b * .38, 'rgba(60,50,110,.14)');
      const px = ex + lx * a * .42, py = ey + ly * b * .42, pr = r * .138 * (p.pup ?? 1);
      ell(px, py, pr, pr * 1.1, '#120c14', 0); ell(px - pr * .32, py - pr * .42, pr * .4, pr * .44, '#fff', 0); ell(px + pr * .38, py + pr * .42, pr * .18, pr * .18, 'rgba(255,255,255,.85)', 0);
      if (bl > .02) { rect(ex - a, ey - b, a * 2, b * 2 * bl, dk(d.skin, .06)); line([[ex - a, ey - b + b * 2 * bl], [ex + a, ey - b + b * 2 * bl]], 7); }
      if (lid > 0) { c.save(); c.translate(ex, ey - b); c.rotate(br * i * -.3); rect(-a * 1.6, -b, a * 3.2, b + b * 2 * lid, d.skin); line([[-a * 1.6, b * 2 * lid], [a * 1.6, b * 2 * lid]], 6); c.restore(); }
      c.restore(); ell(ex, ey, a, b, null, 6);
      if (d.fem) line([[ex + i * a * .85, ey - b * .5], [ex + i * a * 1.25, ey - b * .8]], 6);
    }
    const by = ey - b - r * .1 - (p.browY ?? 0) * r * .12 + bl * r * .03 - S(G.T * 1.1 + d.seed) * r * .012, bw = r * .2;
    line([[ex - bw, by + i * br * r * .1 * -1], [ex, by - r * .035], [ex + bw, by + i * br * r * .1 * 1].map((v, k) => v)].map((q, k) => k === 0 ? [q[0], by + (i < 0 ? -br : br) * r * .11] : k === 2 ? [q[0], by + (i < 0 ? br : -br) * r * .11] : q), r * (d.fem ? .06 : .085), d.velho ? '#d4d2da' : dk(d.hair, .25));
  }
  curve([fx + tn * 8 - r * .05, fy + r * .22, fx + tn * r * .16 + r * .02, fy + r * .32, fx + tn * 8 + r * .07, fy + r * .23], 5, dk(d.skin, .45));
  if (d.oculos) { for (const i of [-1, 1]) ell(fx + i * r * .33, fy - r * .04, r * .3, r * .34, 'rgba(190,225,255,.15)', 7); line([[fx - r * .04, fy - r * .06], [fx + r * .04, fy - r * .06]], 6); }
  // boca
  const sm = p.smile ?? .4, op = p.open ?? 0, mx = fx * 1.1, my = fy + r * .53, mw = r * (p.mw ?? .27);
  if (op < .06) curve([mx - mw, my - sm * r * .08, mx, my + sm * r * .2, mx + mw, my - sm * r * .08], 6.5);
  else if (sm > .15) { c.beginPath(); c.moveTo(mx - mw, my - r * .08); c.quadraticCurveTo(mx, my - r * .02, mx + mw, my - r * .08); c.bezierCurveTo(mx + mw * .9, my + r * .42 * op, mx - mw * .9, my + r * .42 * op, mx - mw, my - r * .08); c.closePath(); c.save(); c.fillStyle = '#7a1622'; c.fill(); c.clip(); ell(mx, my + r * .3 * op, mw * .62, r * .14, '#f0717c', 0); rect(mx - mw, my - r * .1, mw * 2, r * .1, '#fff'); c.restore(); c.beginPath(); c.moveTo(mx - mw, my - r * .08); c.quadraticCurveTo(mx, my - r * .02, mx + mw, my - r * .08); c.bezierCurveTo(mx + mw * .9, my + r * .42 * op, mx - mw * .9, my + r * .42 * op, mx - mw, my - r * .08); c.closePath(); fs(null, 6); }
  else { const oh = r * .24 * op, ow = mw * (.5 + .2 * op); c.save(); c.beginPath(); c.ellipse(mx, my + r * .02, ow, oh, 0, 0, TAU); c.fillStyle = '#7a1622'; c.fill(); c.clip(); ell(mx, my + oh * .8, ow * .7, oh * .5, '#f0717c', 0); c.restore(); ell(mx, my + r * .02, ow, oh, null, 6); }
  if (d.bigode) { const bc = d.velho ? '#f4f2f6' : d.hair; c.beginPath(); c.moveTo(mx, my - r * .16); c.bezierCurveTo(mx + r * .2, my - r * .28, mx + r * .42, my - r * .06, mx + r * .5, my + r * .02); c.bezierCurveTo(mx + r * .3, my + r * .06, mx + r * .1, my + r * .02, mx, my - r * .03); c.bezierCurveTo(mx - r * .1, my + r * .02, mx - r * .3, my + r * .06, mx - r * .5, my + r * .02); c.bezierCurveTo(mx - r * .42, my - r * .06, mx - r * .2, my - r * .28, mx, my - r * .16); fs(bc, 5); }
  if (p.tear) { const k = (G.T * .8) % 1; for (const i of [-1, 1]) at(fx + i * r * .4, fy + r * (.22 + k * .4), 1, () => { c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(13, 6, 0, 12); c.quadraticCurveTo(-13, 6, 0, -14); fs(rgba('#8fd3ff', 1 - k * .6), 3); }); }
};
const shoe = (d, side, ang = 0) => { // side: 0 frontal (±1 abertura em side.o) | perfil
  c.save(); c.scale(d.foot, d.foot); c.rotate(ang);
  c.beginPath(); c.moveTo(-17, -20); c.lineTo(17, -20); c.quadraticCurveTo(20, -8, 40, 0); c.quadraticCurveTo(52, 8, 44, 22); c.lineTo(-20, 22); c.quadraticCurveTo(-24, 4, -17, -20); fs(d.shoe); line([[-18, 20], [44, 20]], 5, dk(d.shoe, .5)); c.restore();
};
const shoeF = (d, i) => { c.save(); c.scale(d.foot, d.foot); c.beginPath(); c.moveTo(-18, -20); c.lineTo(18, -20); c.bezierCurveTo(24 + i * 10, 0, 34 + i * 10, 22, 14 + i * 8, 22); c.lineTo(-14 + i * 8, 22); c.bezierCurveTo(-34 + i * 10, 22, -24 + i * 10, 0, -18, -20); fs(d.shoe); curve([-14 + i * 6, 6, i * 8, -2, 14 + i * 6, 6], 4, dk(d.shoe, .45)); c.restore(); };
export const ANK = 20;
/** Desenha um personagem. Origem no chão. Ver parâmetros em uso nas cenas. */
export function ch(name, p = {}) { const d = CAST[name], s = p.s ?? 1, x = p.x ?? 540, y = p.y ?? 1600; { const q = d.seed * 1.7, n = (f, k) => S(G.T * f + q + k) * .6 + S(G.T * f * 1.73 + q * 2.1 + k) * .4, br = o => o && !o.to && typeof o.a === 'number' ? { ...o, a: o.a + n(1.3, o.a) * .035, b: (o.b ?? 0) + n(1.6, 2 + o.a) * .055 } : o; p = { ...p, tilt: (p.tilt ?? 0) + n(.9, 0) * .024, lean: (p.lean ?? 0) + n(.7, 1) * .010, turn: clamp((p.turn ?? 0) + n(.6, 3) * .05, -1, 1), aL: br(p.aL), aR: br(p.aR) }; for (const k of ['aL', 'aR']) if (p[k] === undefined) delete p[k]; } if (p.shadow !== 0) { const u = clamp(1 - (p.jump ?? 0) / 260, .45, 1); ell(x, y + 6, 1.25 * d.tw * s * 1.25 * u, 15 * s * u, 'rgba(18,8,30,.34)', 0); ell(x, y + 5, .85 * d.tw * s * 1.25 * u, 9 * s * u, 'rgba(18,8,30,.30)', 0); } return iluminar(x, y, s, () => chBase(name, { ...p, shadow: 0 }), { sombra: p.shadow === 0 ? 0 : 1 }); }
function chBase(name, p = {}) {
  const d = { ...CAST[name], ...(p.over || {}) }, s = p.s ?? 1, T = G.T, r = d.hr;
  const br = S(T * 2.1 + d.seed * 1.7), wind = p.wind ?? .25, bob = (p.bob ?? 0) + br * 1.2;
  const shiv = p.shiver ? S(T * 62) * 2.2 * p.shiver : 0;
  c.save(); c.translate(p.x ?? 540, p.y ?? 1600);
  if (p.shadow !== 0) ell(0, 6, (p.sit ? 1.5 : 1.25) * d.tw * s * 1.25, 17 * s, 'rgba(18,8,30,.30)', 0);
  c.scale(s * (p.flip ? -1 : 1), s);
  if (p.jump) c.translate(0, -p.jump);
  const L = d.leg - ANK * d.foot, hipY = -d.leg + bob * .6 + (p.crouch ?? 0) + (p.sit ? p.sit : 0), hip = [p.hipx ?? 0, hipY];
  const sk = p.stretch ?? 0; if (sk) c.scale(1 - sk * .5, 1 + sk);
  const out = { joelhos: {}, tornozelos: {}, quadris: {} };
  const legD = (i) => {
    const hx0 = hip[0] + i * d.hw * (p.feet ? .28 : .52), hq = { x: hx0, y: hipY - 4 };
    let f, kn, an, ang = 0;
    if (p.feet) { f = p.feet[i < 0 ? 0 : 1]; const q = ikPerna(hq, f.tornozelo, L * .505, L * .505, 1); kn = q.joelho; an = q.tornozelo; ang = f.ang; }
    else if (p.sit) { kn = { x: hx0 + i * 14, y: hipY + 26 }; an = { x: hx0 + i * 10 + (p.swing ?? 0) * S(T * 4 + i) * 10, y: Math.min(hipY + 26 + L * .55, 900) }; }
    else { const o = p.legs?.[i < 0 ? 0 : 1] ?? [0, 0]; an = { x: hip[0] * .15 + i * (d.hw * .56 + (p.spread ?? 0)) + o[0], y: -ANK * d.foot - o[1] }; const q = ik2Lado(hq, an, L * .505, L * .505, i); kn = q.meio; an = q.fim; }
    const n = i < 0 ? 'N' : 'F'; out.quadris[n] = hq; out.joelhos[n] = kn; out.tornozelos[n] = an;
    const sho = () => { c.save(); c.translate(an.x, an.y); p.feet ? shoe(d, 1, ang) : shoeF(d, i); c.restore(); };
    if (d.bomb || d.bermuda || d.saia) sho();
    const col = p.feet && i > 0 ? dk(d.pants, .16) : d.pants;
    if (d.bomb) { // bombacha: larga, franzida no cano da bota
      limb([[lerp(kn.x, an.x, .55), lerp(kn.y, an.y, .55)], [an.x, an.y - 8]], d.lg * .62, d.shoe);
      const a = [hq.x, hq.y], b = [kn.x, kn.y], e = [lerp(kn.x, an.x, .6), lerp(kn.y, an.y, .6)], w = d.lg;
      c.beginPath(); c.moveTo(a[0] - w * .62, a[1] - 6); c.bezierCurveTo(b[0] - w * 1.05, b[1] - 20, b[0] - w * 1.0, b[1] + 26, e[0] - w * .42, e[1]); c.quadraticCurveTo(e[0], e[1] + 12, e[0] + w * .42, e[1]); c.bezierCurveTo(b[0] + w * 1.0, b[1] + 26, b[0] + w * 1.05, b[1] - 20, a[0] + w * .62, a[1] - 6); c.closePath(); fs(col);
      for (const k of [-.45, 0, .45]) curve([lerp(a[0], b[0], .8) + k * w, b[1] - 16, b[0] + k * w * 1.4, b[1] + 16, e[0] + k * w * .5, e[1] - 4], 4, dk(col, .3));
    } else if (d.bermuda) { limb([[kn.x, kn.y], [an.x, an.y - 10]], d.lg * .6, '#f2f2ee'); limb([[hq.x, hq.y], [kn.x, kn.y]], d.lg, col); }
    else if (d.saia) limb([[kn.x, kn.y], [an.x, an.y - 8]], d.lg * .55, d.pants);
    else { const g = Math.hypot(an.x - kn.x, an.y - kn.y), q = 1 - (d.lg * .5 - 2) / g; limb([[hq.x, hq.y], [kn.x, kn.y], [lerp(kn.x, an.x, q), lerp(kn.y, an.y, q)]], d.lg, col); sho(); }
  };
  // braços
  const arm = (i) => {
    const a = p[i < 0 ? 'aL' : 'aR'] ?? {}, sh = { x: i * (d.tw - 10), y: -d.th + 28 }; let e, h;
    if (a.to) { const q = ik2Lado(sh, { x: a.to[0], y: a.to[1] }, d.al, d.al, a.bend ?? i); e = q.meio; h = q.fim; }
    else { const u = (a.a ?? .2) + br * .02, v = a.b ?? (a.a ?? .2) * .5; e = { x: sh.x + i * S(u) * d.al, y: sh.y + K(u) * d.al }; h = { x: e.x + i * S(v) * d.al, y: e.y + K(v) * d.al }; }
    const hold = p.hold?.[i < 0 ? 'L' : 'R'], ang = Math.atan2(h.y - e.y, h.x - e.x);
    if (hold && !hold.front) { c.save(); c.translate(h.x, h.y); hold(ang); c.restore(); }
    const pale = d.style === 'colete' || d.style === 'corpete' || d.style === 'susp';
    if (d.short) { limb([[sh.x, sh.y], [e.x, e.y], [h.x, h.y]], d.lw * .82, d.skin); const m = [lerp(sh.x, e.x, .62), lerp(sh.y, e.y, .62)]; limb([[sh.x, sh.y], m], d.lw * 1.06, d.top); }
    else { limb([[sh.x, sh.y], [e.x, e.y], [lerp(e.x, h.x, .86), lerp(e.y, h.y, .86)]], d.lw, d.top); }
    c.save(); c.translate(h.x, h.y); c.rotate(ang);
    if (!d.short) { line([[-12, -d.lw * .42], [-12, d.lw * .42]], 7, pale ? '#d9d5cc' : dk(d.top, .3)); }
    const hr = d.lw * .56; if (a.point) { limb([[hr * .3, 0], [hr * 2.1, 0]], hr * .55, d.skin, 5); } if (a.open) for (const q of [-.7, -.2, .3]) limb([[hr * .5, q * hr], [hr * 1.7, q * hr * 1.9]], hr * .42, d.skin, 4.5);
    limb([[hr * .2, i * hr * .4], [hr * .75, i * hr * 1.15]], hr * .5, d.skin, 5); ell(hr * .3, 0, hr, hr * .95, d.skin, 6); if (a.open || a.point) ell(hr * .4, 0, hr * .7, hr * .6, d.skin, 0);
    c.restore();
    if (hold?.front) { c.save(); c.translate(h.x, h.y); hold(ang); c.restore(); }
    out[i < 0 ? 'hL' : 'hR'] = [h.x, h.y];
  };
  const upper = fn => { c.save(); c.translate(hip[0] + shiv, hipY); c.rotate(p.lean ?? 0); fn(); c.restore(); };
  if (p.behind) upper(p.behind);
  if (hairBack[d.hs] && d.hs !== 'chiquinhas') upper(() => { c.translate(0, -d.th - 2); c.rotate(p.tilt ?? 0); c.translate(0, -r * .86 + br * 1.3); hairBack[d.hs](r, p.turn ?? 0, S(T * 2.3 + d.seed) * 5 * (1 + wind * 3) - wind * 8, d); });
  if (p.armsBack) upper(() => { if (p.armsBack !== 'R') arm(-1); if (p.armsBack !== 'L') arm(1); });
  if (p.noLegs !== 1) { legD(1); legD(-1); }
  upper(() => {
    const t = d.tw, h = d.hw, th = d.th;
    if (d.saia) { const sw = S(T * 2.4 + d.seed) * 6 * (1 + wind); const sl = d.leg * (p.sit ? .45 : .62); c.beginPath(); c.moveTo(-h * .9, -14); c.quadraticCurveTo(-h * 1.3, sl * .5, -h * 1.55 + sw, sl); c.quadraticCurveTo(-h * .8, sl + 14, sw, sl + 2); c.quadraticCurveTo(h * .8, sl + 14, h * 1.55 + sw, sl); c.quadraticCurveTo(h * 1.3, sl * .5, h * .9, -14); c.closePath(); fs(d.saia); for (const k of [-.6, 0, .6]) curve([k * h * .8, 8, k * h, sl * .5, k * h * 1.25 + sw, sl - 8], 4, dk(d.saia, .3)); }
    limb([[0, -th + 6], [0, -th - 16]], r * .36, dk(d.skin, .12));
    const body = () => { c.beginPath(); c.moveTo(-h, 6); c.lineTo(-t, -th + 34); c.quadraticCurveTo(-t, -th, -t + 34, -th); c.lineTo(t - 34, -th); c.quadraticCurveTo(t, -th, t, -th + 34); c.lineTo(h, 6); c.quadraticCurveTo(0, 16, -h, 6); c.closePath(); };
    body(); c.fillStyle = d.style === 'colete' ? d.vest : d.style === 'corpete' ? d.top : d.top; c.fill(); c.save(); c.clip();
    if (d.stripes) for (let k = -4; k < 5; k++) { rect(k * 30 - 5, -th - 5, 13, th + 30, d.stripes[k & 1 ? 0 : 1]); }
    if (d.style === 'colete') { poly([[-20, -th - 5], [20, -th - 5], [0, -th * .35]], d.top, 5); line([[0, -th * .35], [0, 20]], 5); for (const y of [-.24, -.1]) ell(12, th * y, 5, 5, '#e8c66a', 3); for (const i of [-1, 1]) line([[i * t * .35, -th * .22], [i * t * .7, -th * .24]], 5, dk(d.vest, .4)); }
    if (d.style === 'jaqueta') { line([[0, -th], [0, 12]], 6); for (const i of [-1, 1]) curve([i * t * .4, -34, i * t * .62, -40, i * t * .82, -30], 6, dk(d.top, .35)); rect(-t, -10, t * 2, 26, dk(d.top, .2)); line([[-t, -11], [t, -11]], 5); }
    if (d.style === 'guaiaca') { line([[0, -th], [0, 0]], 4, '#bdb29c'); for (let k = 0; k < 4; k++) ell(0, -th * .75 + k * 36, 4, 4, '#a4977c', 0); rect(-t, -22, t * 2, 34, '#5b3722'); line([[-t, -23], [t, -23]], 5); rr(-14, -20, 28, 24, 5, '#e5bd52', 4); }
    if (d.style === 'corpete') { poly([[-t - 6, -th * .62], [-t * .4, -th * .5], [0, -th * .56], [t * .4, -th * .5], [t + 6, -th * .62], [t + 9, 24], [-t - 9, 24]], d.corp, 5); for (let k = 0; k < 3; k++) { line([[-10, -th * .42 + k * 26], [10, -th * .32 + k * 26]], 4, '#fff'); line([[10, -th * .42 + k * 26], [-10, -th * .32 + k * 26]], 4, '#fff'); } }
    if (d.style === 'susp') { for (const i of [-1, 1]) line([[i * t * .5, -th], [i * t * .5, 10]], 18, d.susp); line([[-t * .5, -th * .55], [t * .5, -th * .55]], 16, d.susp); }
    if (d.style === 'moletom') { rr(-t * .6, -62, t * 1.2, 50, 16, dk(d.top, .2), 5); for (const i of [-1, 1]) line([[i * 14, -th], [i * 16, -th + 50]], 5, '#c9c7d6'); }
    if (d.style === 'colsalva') { rect(-t, -th * .8, t * 2, th * .72, '#ff8a1f'); for (const y of [-.62, -.3]) rect(-t, th * y, t * 2, 16, '#fff3a8'); line([[0, -th * .8], [0, -10]], 6); line([[-t, -th * .8], [t, -th * .8]], 5); }
    if (d.style === 'vestido') { curve([-24, -th, 0, -th + 40, 24, -th], 6, '#f7e7c4'); rect(-t, -16, t * 2, 18, '#f0c25a'); line([[-t, -17], [t, -17]], 4); }
    if (d.style === 'camisa') { if (d.fem && !d.stripes) curve([-24, -th, 0, -th + 36, 24, -th], 7, lt(d.top, .5)); else if (!d.stripes) curve([-22, -th, 0, -th + 30, 22, -th], 9, d.gola || dk(d.top, .3)); }
    c.fillStyle = lg(-t, 0, t, 0, [[0, 'rgba(255,255,255,.10)'], [.45, 'rgba(255,255,255,0)'], [1, 'rgba(25,10,50,.24)']]); c.fillRect(-t - 10, -th - 10, t * 2 + 20, th + 40);
    for (const [a, b, e] of [[-.86, -.3, -.5], [.8, -.22, .42], [-.7, -.1, -.3]]) curve([a * t, th * b, (a + e) / 2 * t, th * (b - .04), e * t, th * (b + .07)], 5, 'rgba(40,14,50,.16)');
    c.fillStyle = lg(0, -th, 0, -th * .62, ['rgba(40,14,50,.30)', 'rgba(40,14,50,0)']); c.fillRect(-t, -th, t * 2, th * .4); body(); tex('pintura', .16);
    c.restore(); body(); fs(null, 6);
    if (p.front) p.front(d);
  });
  upper(() => { // cabeça
    c.save(); c.translate(0, -d.th - 2); c.rotate((p.tilt ?? 0) + S(T * 1.3 + d.seed) * .014); c.translate(0, -r * .86 + br * 1.3);
    const sw = S(T * 2.3 + d.seed) * 4 * (1 + wind * 3) - wind * 8, tn = p.turn ?? 0;
    if (d.hs === 'chiquinhas') hairBack.chiquinhas(r, tn, sw, d);
    if (d.hs !== 'capuz') for (const i of [-1, 1]) { ell(i * r * .98 - tn * r * .12, r * .1, r * .17, r * .21, d.skin); curve([i * r * 1.02 - tn * r * .12, r * .02, i * r * .94 - tn * r * .12, r * .1, i * r * 1.02 - tn * r * .12, r * .18], 4, dk(d.skin, .4)); }
    const head = () => { c.beginPath(); c.moveTo(-r * .96, -r * .08); c.bezierCurveTo(-r * 1.02, -r * 1.24, r * 1.02, -r * 1.24, r * .96, -r * .08); c.bezierCurveTo(r * .98, r * .62, r * .52, r * .96, 0, r * .96); c.bezierCurveTo(-r * .52, r * .96, -r * .98, r * .62, -r * .96, -r * .08); c.closePath(); };
    head(); c.fillStyle = d.skin; c.fill(); c.save(); c.clip();
    c.fillStyle = lg(-r, -r * .3, r, r * .5, [[0, 'rgba(255,240,210,.20)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(90,20,50,.22)']]); c.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    if (d.hs === 'capuz') { rect(-r * 1.2, -r * 1.2, r * 2.4, r * .95, 'rgba(10,5,20,.45)'); }
    c.restore(); head(); fs(null, 6);
    face(d, p, r);
    if (d.velho) for (const i of [-1, 1]) curve([tn * r * .3 + i * r * .58, r * .06, tn * r * .3 + i * r * .72, r * .1, tn * r * .3 + i * r * .74, 0], 4, dk(d.skin, .3));
    hair[d.hs]?.(r, tn, sw, d);
    const ht = p.hat ?? d.hat; if (ht && ht !== 'none') { c.save(); c.translate(tn * r * .06, (p.hatY ?? 0) * r); c.rotate(p.hatR ?? 0); hats[ht](r, { ...d, hatc: p.hatc ?? d.hatc }, sw); c.restore(); }
    c.restore();
    if (d.scarf) { const y = -d.th + 8, f = q => S(T * (3 + wind * 7) + q) * 7 * (.4 + wind * 1.6), k = d.hr / 90, dr = wind > .5 ? -wind * 46 : 0;
      for (const [a, b, q] of [[-16, 62, 0], [18, 54, 1.4]]) { c.beginPath(); c.moveTo(a * .3, y); c.quadraticCurveTo(a + dr * .4, y + b * .4, a - 13 + dr + f(q), y + b); c.lineTo(a + 15 + dr + f(q), y + b * .92); c.quadraticCurveTo(a + 16 + dr * .4, y + b * .4, a * .3 + 14, y); c.closePath(); fs(d.scarf, 5); }
      c.beginPath(); c.moveTo(-d.tw * .64, y - 18); c.quadraticCurveTo(0, y + 30, d.tw * .64, y - 18); c.quadraticCurveTo(d.tw * .7, y + 6, 0, y + 28 * k + 6); c.quadraticCurveTo(-d.tw * .7, y + 6, -d.tw * .64, y - 18); fs(d.scarf, 5); ell(0, y + 14, 13, 11, dk(d.scarf, .15), 5); }
  });
  if (!p.armsBack) upper(() => { arm(-1); arm(1); });
  else upper(() => { if (p.armsBack === 'R') arm(-1); if (p.armsBack === 'L') arm(1); });
  c.restore(); return out;
}
// caminhada com pés travados no chão (unidades do rig); devolve pose e deslocamento
const walkCache = {};
export function walk(name, t, { per = .46, passo = .53 } = {}) {
  const d = CAST[name], key = name + per + passo, L = d.leg - ANK * d.foot, st = passo * L;
  const geo = { calcanhar: { x: -18 * d.foot, y: ANK * d.foot + 2 }, ponta: { x: 42 * d.foot, y: ANK * d.foot + 2 }, alturaTornozelo: ANK * d.foot + 2 };
  const f = walkCache[key] ??= criarPassos(passosRegulares({ inicio: 0, comprimento: st, periodo: per, t0: 0, de: -4, ate: 60 }), geo, { balanco: per * .8, saida: per * .32, elevacao: L * .16, contato: per * .22, angSaida: .5 });
  const x = (t / per - .5) * st, ph = t / per, cr = L * .05 + L * .025 * K(ph * TAU);
  const N = f('N', t), F = f('F', t), rel = q => ({ ...q, tornozelo: { x: q.tornozelo.x - x, y: q.tornozelo.y } });
  const a = K(ph * Math.PI);
  return { x, geo: f, N, F, L, pose: { feet: [rel(N), rel(F)], crouch: cr, lean: .035, tilt: a * .015, aL: { a: .5 * a + .08, b: .5 * a - .38 }, aR: { a: .5 * a - .02, b: .5 * a + .42 }, armsBack: 'R', turn: .75 } };
}
