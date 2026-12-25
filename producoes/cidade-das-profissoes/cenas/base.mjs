// Primitivas de desenho, câmera, cache, easing — tudo determinístico em função de t
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const AQUI = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(path.join(AQUI, '../../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'), 'Anton');
export { createCanvas, Path2D };
// estado do quadro: t = tempo, p = profundidade da camada atual, luz = luz da cena
export const EST = { t: 0, p: 1, luz: null, id: '', off: 0, acabar: null };
export const W = 1080, H = 1920, FPS = 30, INK = '#1b1110', PI = Math.PI, TAU = PI * 2;
export const { sin, cos, abs, min, max, floor, sqrt, atan2, hypot } = Math;
export const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const P = (t, a, b) => cl((t - a) / (b - a));
export const io = k => k * k * (3 - 2 * k);
export const outC = k => 1 - (1 - k) ** 3;
export const inC = k => k ** 3;
export const outB = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const E = (t, a, b, f = io) => f(P(t, a, b));
export const mix2 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hx = c => { c = c.slice(1); if (c.length == 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
export const mixc = (a, b, k) => { a = hx(a); b = hx(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], k)).toString(16).padStart(2, '0')).join(''); };
export const dk = (c, k = .18) => mixc(c, '#1a1030', k);
export const lt = (c, k = .22) => mixc(c, '#fff6dd', k);
export const rgba = (c, a) => { const h = hx(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
export const p2 = d => new Path2D(d);
export const rrp = (x, y, w, h, r = 8) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const elp = (x, y, a, b = a, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, rot, 0, TAU); return p; };
export const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (close) p.closePath(); return p; };
export function S(c, p, fill, lw = 6, ink = INK) { if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); } }
export function R(c, x, y, w, h, fill, r = 6, lw = 6, ink = INK) { S(c, rrp(x, y, w, h, r), fill, lw, ink); }
export function O(c, x, y, a, b, fill, lw = 6, ink = INK, rot = 0) { S(c, elp(x, y, a, b, rot), fill, lw, ink); }
export function L(c, pts, col = INK, lw = 6) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
export function Q(c, a, b, d, col = INK, lw = 6) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); }
export function lg(c, x0, y0, x1, y1, ...st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(st.length < 2 ? 0 : i / (st.length - 1), s)); return g; }
export function rg(c, x, y, r, ...st) { const g = c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
export function G(c, fn, x = 0, y = 0, s = 1, r = 0, sy = s) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1 || sy !== 1) c.scale(s, sy); fn(c); c.restore(); }
export function clip(c, p, fn) { c.save(); c.clip(p); fn(c); c.restore(); }
export function A(c, a, fn) { if (a <= 0) return; c.save(); c.globalAlpha *= a; fn(c); c.restore(); }
export function glow(c, x, y, r, col, a = 1, mode = 'screen') { c.save(); c.globalCompositeOperation = mode; c.fillStyle = rg(c, x, y, r, rgba(col, a), rgba(col, a * .35), rgba(col, 0)); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
export function tx(c, s, x, y, size, fill = '#fff', { ink = INK, lw = 0, align = 'center', rot = 0, maxW } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px Anton`; c.textAlign = align; c.textBaseline = 'middle';
  if (maxW) { const w = c.measureText(s).width; if (w > maxW) c.scale(maxW / w, maxW / w); }
  { const H = c.measureText('H'); c.translate(0, (H.actualBoundingBoxAscent - H.actualBoundingBoxDescent) / 2); } // centro óptico das maiúsculas
  if (lw) { c.lineWidth = lw; c.strokeStyle = ink; c.lineJoin = 'round'; c.strokeText(s, 0, 0); } c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
export const shadow = (c, x, y, a, b = a * .16, al = .28) => { c.fillStyle = `rgba(25,12,40,${al})`; c.fill(elp(x, y, a, b)); };
// cache de camadas estáticas em resolução 1.25x (nítidas sob zoom)
const C = new Map();
export function layer(c, key, x, y, w, h, fn, q = 1.25) {
  const K0 = key; key += '|' + EST.id + '|' + EST.p; let k = C.get(key);
  if (!k) { const cv = createCanvas(Math.ceil(w * q), Math.ceil(h * q)); const d = cv.getContext('2d'); d.scale(q, q); d.translate(-x, -y); const sv = EST.off; EST.off = 1; fn(d); EST.off = sv; k = EST.acabar && !sv && K0 !== 'vinheta' ? EST.acabar(cv, q, EST.p, x, y, w, h) : cv; C.set(key, k); if (C.size > 30) C.delete(C.keys().next().value); }
  c.drawImage(k, x, y, w, h);
}
// câmera: centro (x,y) e zoom z; p = fator de paralaxe da camada
export function cam(c, { x = 540, y = 960, z = 1, r = 0 }, p, fn) {
  const T = EST.t; x += sin(T * .83) * 5 + sin(T * 1.9 + 1) * 1.6; y += cos(T * .67) * 4; r += sin(T * .51) * .0022; // câmera viva
  const pa = EST.p; EST.p = p; const zz = 1 + (z - 1) * (.35 + .65 * p); c.save(); c.translate(540, 960); if (r) c.rotate(r); c.scale(zz, zz); c.translate(-540 - (x - 540) * p, -960 - (y - 960) * p); fn(c); c.restore(); EST.p = pa;
}
export function grade(c, col, a, mode = 'multiply') { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = col; c.fillRect(-600, -600, W + 1200, H + 1200); c.restore(); }
export const shake = (t, amp) => [sin(t * 71) * amp, cos(t * 57) * amp];
