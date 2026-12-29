import { createCanvas, Path2D, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export { createCanvas, Path2D };
export const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
GlobalFonts.registerFromPath(DIR + '/assets/Anton-Regular.ttf', 'Anton');
GlobalFonts.registerFromPath(DIR + '/assets/Fredoka.ttf', 'Fredoka');
export const W = 1080, H = 1920, FPS = 30, INK = '#1b0f0b';
export const json = f => JSON.parse(fs.readFileSync(DIR + '/' + f, 'utf8'));
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const sm = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const es = (t, a, b) => sm(seg(t, a, b));               // ease suave entre a e b
export const out = k => 1 - Math.pow(1 - clamp(k), 3);
export const back = k => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const pop = (t, a, d = .35) => t < a ? 0 : back((t - a) / d);
export const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
export function rng(s) { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const wob = (t, s = 0) => (S(t * 1.7 + s * 5.1) + S(t * 2.9 + s * 2.3) * .6 + S(t * .83 + s) * .8) / 2.4;
const hx = c => { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const mix = (a, b, k) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };
export const rgba = (c, a) => { const p = hx(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
export const dk = (c, k = .2) => mix(c, '#1a0c2a', k), lt = (c, k = .2) => mix(c, '#fff6df', k);
const pc = new Map();
export const pd = d => { if (typeof d !== 'string') return d; let p = pc.get(d); if (!p) { p = new Path2D(d); pc.set(d, p); } return p; };
export function shp(g, d, fill, lw = 6, ink = INK) { const p = pd(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); } }
export function ln(g, d, c = INK, lw = 6) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(pd(d)); }
export function el(g, x, y, rx, ry, fill, lw = 0, ink = INK, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); } }
export function rr(g, x, y, w, h, r, fill, lw = 5, ink = INK) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = ink; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
export function vg(g, y0, y1, ...c) { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; }
export function hg(g, x0, x1, ...c) { const q = g.createLinearGradient(x0, 0, x1, 0); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; }
export function rad(g, x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(.45, rgba(c, a * .38)); q.addColorStop(1, rgba(c, 0)); return q; }
export function glow(g, x, y, r, c, a = 1) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(g, x, y, r, c, a); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
export function sh(g, x, y, rx, ry, a = .32) { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = (() => { const q = g.createRadialGradient(0, 0, rx * .3, 0, 0, rx); q.addColorStop(0, `rgba(20,8,30,${a})`); q.addColorStop(1, 'rgba(20,8,30,0)'); return q; })(); g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
export function at(g, x, y, s, rot, fn) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); fn(g); g.restore(); }
export function clip(g, d, fn) { g.save(); if (typeof d === 'function') { g.beginPath(); d(g); g.clip(); } else g.clip(pd(d)); fn(g); g.restore(); }
export function txt(g, s, x, y, size, fill = '#fff', o = {}) { g.save(); g.font = `${o.w || 700} ${size}px ${o.f || 'Fredoka'}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.lw) { g.strokeStyle = o.ink || INK; g.lineWidth = o.lw; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore(); }
// união de círculos com contorno único (copas, nuvens, cabelo crespo)
export function blob(g, cs, fill, lw = 6, ink = INK) { g.fillStyle = ink; for (const c of cs) { g.beginPath(); g.arc(c[0], c[1], c[2] + lw, 0, TAU); g.fill(); } g.fillStyle = fill; for (const c of cs) { g.beginPath(); g.arc(c[0], c[1], c[2], 0, TAU); g.fill(); } }
// sprites vetoriais da skill
const sp = new Map();
export function sprite(n) { if (!sp.has(n)) { const j = json('assets/' + n + '.json'); j.P = j.p.map(a => [new Path2D(a[0]), a[1]]); sp.set(n, j); } return sp.get(n); }
export function drawSprite(g, n) { for (const [p, c] of sprite(n).P) { g.fillStyle = c; g.fill(p); } }
// camada estática em cache
export const M = 220;
export function layer(fn, sc = 1.15) { const c = createCanvas(Math.round((W + 2 * M) * sc), Math.round((H + 2 * M) * sc)), g = c.getContext('2d'); g.scale(sc, sc); g.translate(M, M); fn(g); const r = createCanvas(c.width, c.height); r.getContext('2d').putImageData(g.getImageData(0, 0, c.width, c.height), 0, 0); r.data(); return r; } // achatado: evita reexecutar o desenho a cada quadro
// ambiente da cena em curso: tempo, sombra projetada, reflexo do piso
export const AMB = { t: 0, sombra: null, reflexo: 0 };
export const put = (g, l) => { g.imageSmoothingQuality = 'high'; g.drawImage(l, -M, -M, W + 2 * M, H + 2 * M); if (l.vivo) { g.save(); l.vivo(g, AMB.t); g.restore(); } };
// câmera com parallax: p=1 plano da ação, p<1 fundo, p>1 primeiro plano
export function cam(g, c, p, fn) { const z = 1 + (c.z - 1) * (p < 1 ? .35 + .65 * p : p); g.save(); g.translate(W / 2, H / 2); g.rotate((c.r || 0) + .0022 * wob(AMB.t * .42, 3)); g.scale(z, z); g.translate(-(c.x + 7 * wob(AMB.t * .5, 1)) * p, -(c.y + 5 * wob(AMB.t * .46, 2)) * p); g.translate(-W / 2, -H / 2 + 70); fn(g); g.restore(); }
