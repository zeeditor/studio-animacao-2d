// Base de desenho 2D (Canvas) — contorno escuro, 2–3 tons, determinístico.
import { createCanvas, Path2D, GlobalFonts } from '@napi-rs/canvas';
import { fileURLToPath } from 'url'; import path from 'path';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../node_modules/@fontsource');
GlobalFonts.registerFromPath(R + '/anton/files/anton-latin-400-normal.woff2', 'Anton');
GlobalFonts.registerFromPath(R + '/baloo-2/files/baloo-2-latin-800-normal.woff2', 'Baloo');
export { createCanvas, Path2D };
export const W = 1080, H = 1920, INK = '#170d08';
export const G = { c: null, t: 0 };
export const setC = x => { G.c = x; };
export const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
export const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (t, a, b) => cl((t - a) / (b - a));
export const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const out = k => 1 - Math.pow(1 - k, 3), inn = k => k * k * k, sm = k => k * k * (3 - 2 * k);
export const back = k => { const a = 1.9; return k <= 0 ? 0 : 1 + (a + 1) * Math.pow(k - 1, 3) + a * Math.pow(k - 1, 2); };
export const elas = k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -9 * k) * sin((k * 9 - .75) * TAU / 3) + 1;
export const e = (t, a, b, f = io) => f(seg(t, a, b));
export const rnd = s => { const x = sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const noise = (t, s = 0) => sin(t * 1.7 + s * 9) * .5 + sin(t * 2.9 + s * 5) * .3 + sin(t * 5.3 + s) * .2;
const hx = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
export const mix = (a, b, k) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], cl(k))).toString(16).padStart(2, '0')).join(''); };
export const esc = (c, k = .22) => mix(c, '#1a0b2a', k), cla = (c, k = .3) => mix(c, '#fff6dd', k);
export const rgba = (c, a) => { const p = hx(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
// caminhos
export const D = s => new Path2D(s);
export const poly = (p, close = true) => { const d = new Path2D(); p.forEach((q, i) => i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1])); if (close) d.closePath(); return d; };
export const rr = (x, y, w, h, r = 0) => { const d = new Path2D(); r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); d.moveTo(x + r, y); d.arcTo(x + w, y, x + w, y + h, r); d.arcTo(x + w, y + h, x, y + h, r); d.arcTo(x, y + h, x, y, r); d.arcTo(x, y, x + w, y, r); d.closePath(); return d; };
export const ell = (x, y, a, b = a, rot = 0) => { const d = new Path2D(); d.ellipse(x, y, Math.max(a, .1), Math.max(b, .1), rot, 0, TAU); return d; };
// forma: preenchimento → sombra recortada → contorno
export function S(p, f, lw = 5, sh = null, st = INK) { const c = G.c; if (f) { c.fillStyle = f; c.fill(p); } if (sh) { c.save(); c.clip(p); sh(c); c.restore(); } if (lw) { c.lineWidth = lw; c.strokeStyle = st; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } }
export const F = (p, f) => { G.c.fillStyle = f; G.c.fill(p); };
export function L(pts, lw = 5, st = INK) { const c = G.c; c.beginPath(); if (typeof pts === 'string') { c.lineWidth = lw; c.strokeStyle = st; c.lineCap = c.lineJoin = 'round'; c.stroke(D(pts)); return; } pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = lw; c.strokeStyle = st; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
export const R4 = (x, y, w, h, f) => { G.c.fillStyle = f; G.c.fillRect(x, y, w, h); };
export function em(x, y, fn, sx = 1, sy = sx, r = 0, a = 1) { const c = G.c; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(sx, sy); if (a < 1) c.globalAlpha *= a; fn(c); c.restore(); }
export function gl(y0, y1, ...st) { const g = G.c.createLinearGradient(0, y0, 0, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
export function gr(x, y, r, a, b, r0 = 0) { const g = G.c.createRadialGradient(x, y, r0, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
export function brilho(x, y, r, cor, a = .6) { const c = G.c; c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gr(x, y, r, rgba(cor, a), rgba(cor, 0)); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
export function T(s, x, y, tam, cor = '#fff', o = {}) { const c = G.c; c.save(); c.font = `${tam}px ${o.f || 'Baloo'}`; c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle'; c.lineJoin = 'round'; if (o.lw) { c.lineWidth = o.lw; c.strokeStyle = o.st || INK; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y); c.restore(); }
// câmera: x,y = centro no mundo (padrão 540,960), z = zoom; p = paralaxe da camada
export function cam(o, p, fn) { const c = G.c, z = 1 + ((o.z || 1) - 1) * (p < .7 ? lerp(.35, 1, p / .7) : 1); c.save(); c.translate(540 + (o.sx || 0), 960 + (o.sy || 0)); if (o.r) c.rotate(o.r); c.scale(z, z); c.translate(-540 - ((o.x ?? 540) - 540) * p, -960 - ((o.y ?? 960) - 960) * p); fn(c); c.restore(); }
export const treme = (t, a) => ({ sx: noise(t * 9, 1) * a, sy: noise(t * 9, 4) * a });
export function luz(cor, a, modo = 'multiply') { const c = G.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = modo; c.globalAlpha = a; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function vinheta(a = .35, cor = '#120824') { const c = G.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = gr(540, 900, 1250, rgba(cor, 0), rgba(cor, a), 520); c.fillRect(0, 0, W, H); c.restore(); }
export function raios(x, y, t, cor = '#fff2b8', a = .16, n = 7, ab = 1.4, dir = 1.2) { const c = G.c; c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const g = dir + (i / n - .5) * ab + sin(t * .3 + i) * .02, w = .03 + rnd(i) * .05; const q = gr(x, y, 2100, rgba(cor, a * (.6 + .4 * sin(t * .7 + i * 2))), rgba(cor, 0)); c.fillStyle = q; c.fill(poly([[x, y], [x + cos(g - w) * 2300, y + sin(g - w) * 2300], [x + cos(g + w) * 2300, y + sin(g + w) * 2300]])); } c.restore(); }
// textura de respingo determinística
export function graos(x, y, w, h, n, cor, s = 1, r = 5) { const c = G.c; c.fillStyle = cor; for (let i = 0; i < n; i++) { const a = rnd(i + s * 77), b = rnd(i * 3 + s * 31), q = r * (.5 + rnd(i * 7 + s)); c.beginPath(); c.ellipse(x + a * w, y + b * h, q * 1.9, q * .6, 0, 0, TAU); c.fill(); } }
