// Luz cinematográfica: sombra de forma, contraluz e sombra projetada por silhueta; textura, névoa e desfoque por profundidade; bloom e granulação
import { createCanvas, W, H, EST, rng, rgba, lg, cl, min, max, floor, sqrt, abs, sin, cos, lerp } from './base.mjs';
const MG = 90, pool = {};
const buf = (id, w, h) => { const cls = w <= 420 && h <= 620 ? [420, 620] : w <= 860 && h <= 1160 ? [860, 1160] : [W + 2 * MG, H + 2 * MG], k = id + cls[0]; if (!pool[k]) { const cv = createCanvas(...cls); pool[k] = [cv, cv.getContext('2d')]; } return pool[k]; };
const limpa = (g, w, h) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w + 2, h + 2); };
/** Desenha fn num buffer, aplica luz da cena e compõe em c. cx = {x0,y0,x1,y1} local; o = {pe:[x,y], sombra, desf, e} */
export function iluminar(c, fn, cx, o = {}) {
  const Z = EST.luz; if (!Z || EST.off || c.canvas.width !== W || c.canvas.height !== H) return fn(c);
  const m = c.getTransform(), q = [[cx.x0, cx.y0], [cx.x1, cx.y0], [cx.x0, cx.y1], [cx.x1, cx.y1]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
  const x0 = floor(max(-MG, min(...q.map(a => a[0])))), y0 = floor(max(-MG, min(...q.map(a => a[1])))), x1 = Math.ceil(min(W + MG, max(...q.map(a => a[0])))), y1 = Math.ceil(min(H + MG, max(...q.map(a => a[1])))), w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
  const e = (o.e || 1) * sqrt(abs(m.a * m.d - m.b * m.c)), [A1, a] = buf('a', w, h), [B1, b] = buf('b', w, h); limpa(a, w, h);
  a.save(); a.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); EST.off = 1; fn(a); EST.off = 0; a.restore(); a.setTransform(1, 0, 0, 1, 0, 0);
  const [lx, ly] = Z.dir, d = (g, src, x = 0, y = 0) => g.drawImage(src, 0, 0, w, h, Math.round(x), Math.round(y), w, h);
  if (o.sombra && Z.sb && o.pe) { // sombra projetada no chão
    const fx = m.a * o.pe[0] + m.c * o.pe[1] + m.e, fy = m.b * o.pe[0] + m.d * o.pe[1] + m.f, k = Z.sb.k, sh = Z.sb.sh; if (fy < H + 60) { const n = 7, sw = Math.ceil(w / n), s2 = Math.ceil(h / n), [S1, s] = buf('s', 420, 620); limpa(s, 420, 620); s.drawImage(A1, 0, 0, w, h, 0, 0, sw, s2); s.globalCompositeOperation = 'source-in'; const gy = (fy - y0) / n; s.fillStyle = lg(s, 0, gy, 0, gy - 900 * e / n, rgba(Z.sb.col || '#1c0e2c', 1), rgba(Z.sb.col || '#1c0e2c', .1)); s.fillRect(0, 0, sw, s2); s.globalCompositeOperation = 'source-over';
      c.save(); c.globalAlpha *= Z.sb.a; c.setTransform(1, 0, -sh, -k, fy * sh, fy + fy * k); c.beginPath(); c.rect(-2000, -4000, 5000, 4000 + fy + 1); c.clip(); c.drawImage(S1, 0, 0, sw, s2, x0, y0, sw * n, s2 * n); c.restore(); } }
  if (Z.rf && o.sombra && o.pe) { const fy = m.b * o.pe[0] + m.d * o.pe[1] + m.f; if (fy < H) { const n = 5, sw = Math.ceil(w / n), s2 = Math.ceil(h / n), [S1, s] = buf('r', sw, s2); limpa(s, sw, s2); s.drawImage(A1, 0, 0, w, h, 0, 0, sw, s2); s.globalCompositeOperation = 'destination-in'; const gy = (fy - y0) / n; s.fillStyle = lg(s, 0, gy, 0, gy - 620 * e / n, 'rgba(0,0,0,1)', 'rgba(0,0,0,0)'); s.fillRect(0, 0, sw, s2); s.globalCompositeOperation = 'source-over'; c.save(); c.globalAlpha *= Z.rf; c.setTransform(1, 0, 0, -.8, 0, fy * 1.8 - 6 * e); c.imageSmoothingQuality = 'high'; c.drawImage(S1, 0, 0, sw, s2, x0, y0, sw * n, s2 * n); c.restore(); } }
  if (Z.sA) { limpa(b, w, h); d(b, A1); b.globalCompositeOperation = 'destination-out'; d(b, A1, lx * 40 * e, ly * 40 * e); b.globalCompositeOperation = 'source-in'; b.fillStyle = Z.sC; b.fillRect(0, 0, w, h); a.globalCompositeOperation = 'multiply'; a.globalAlpha = Z.sA; d(a, B1); a.globalAlpha = 1; }
  if (Z.rA) { const i = 6.5 * e, r = i + (Z.rW || 9) * e; limpa(b, w, h); d(b, A1, -lx * i, -ly * i); b.globalCompositeOperation = 'destination-out'; d(b, A1, -lx * r, -ly * r); b.globalCompositeOperation = 'destination-in'; d(b, A1); b.globalCompositeOperation = 'source-in'; b.fillStyle = Z.rC; b.fillRect(0, 0, w, h); a.globalCompositeOperation = 'screen'; a.globalAlpha = Z.rA; d(a, B1); a.globalAlpha = 1; }
  a.globalCompositeOperation = 'source-atop'; const M = [w / 2, h / 2], D = (abs(lx) * w + abs(ly) * h) / 2; a.fillStyle = lg(a, M[0] + lx * D, M[1] + ly * D, M[0] - lx * D, M[1] - ly * D, [0, rgba(Z.rC, .2 * (Z.kA ?? 1))], [.45, rgba(Z.rC, 0)], [.55, rgba(Z.sC, 0)], [1, rgba(Z.sC, .34 * (Z.kA ?? 1))]); a.fillRect(0, 0, w, h); a.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (o.esc && !o.desf) { a.globalCompositeOperation = 'source-atop'; a.fillStyle = o.esc; a.fillRect(0, 0, w, h); a.globalCompositeOperation = 'source-over'; } if (o.desf) { const n = 2, bl = o.desf, sw = Math.ceil(w / n), s2 = Math.ceil(h / n), [B2, u] = buf('d', sw, s2); limpa(u, sw, s2); u.imageSmoothingQuality = 'high'; u.filter = `blur(${bl * .8}px)`; u.drawImage(A1, 0, 0, w, h, 0, 0, sw, s2); u.filter = 'none'; if (o.esc) { u.globalCompositeOperation = 'source-atop'; u.fillStyle = o.esc; u.fillRect(0, 0, sw, s2); } c.imageSmoothingQuality = 'high'; c.drawImage(B2, 0, 0, sw, s2, x0, y0, sw * n, s2 * n); } else c.drawImage(A1, 0, 0, w, h, x0, y0, w, h);
  c.restore();
}
// ---- texturas (ruído contínuo, repetível) ----
function ruido(n, oit, seed, ctr) { const cv = createCanvas(n, n), g = cv.getContext('2d'), im = g.createImageData(n, n), v = new Float32Array(n * n); let amp = 1, tot = 0; for (const f of oit) { const r = rng(seed + f), L = new Float32Array(f * f).map(() => r()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * f, Y = y / n * f, i = floor(X), j = floor(Y); let u = X - i, w = Y - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const p = (a, b) => L[(b % f) * f + a % f]; v[y * n + x] += amp * lerp(lerp(p(i, j), p(i + 1, j), u), lerp(p(i, j + 1), p(i + 1, j + 1), u), w); } tot += amp; amp *= .62; } for (let i = 0; i < n * n; i++) { const k = cl(128 + (v[i] / tot - .5) * ctr, 0, 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = k; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return cv; }
const PINT = ruido(512, [4, 8, 16, 32, 64, 128], 5, 420), GRAO = ruido(512, [256, 512], 9, 330);
/** acabamento de uma camada em cache: textura de pintura só onde há desenho, névoa por profundidade e desfoque de lente */
export function acabar(cv, q, p, x, y, w, h) {
  const Z = EST.luz || {}, o = createCanvas(cv.width, cv.height), g = o.getContext('2d'); const bl = p > 1.15 ? (Z.dofF ?? 9) * q : p > .2 && p < .55 ? 2.1 * q : p >= .55 && p < .9 ? .7 * q : 0;
  if (bl) g.filter = `blur(${bl}px)`; g.drawImage(cv, 0, 0); g.filter = 'none';
  const t = createCanvas(cv.width, cv.height), k = t.getContext('2d'); k.save(); k.scale(1.7, 1.7); k.fillStyle = k.createPattern(PINT, 'repeat'); k.fillRect(0, 0, cv.width, cv.height); k.restore(); k.globalAlpha = .35; k.fillStyle = k.createPattern(GRAO, 'repeat'); k.fillRect(0, 0, cv.width, cv.height); k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(o, 0, 0);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = p < .2 ? .12 : .26; g.drawImage(t, 0, 0); g.globalAlpha = 1;
  if (Z.nev && p > .2 && p < .95) { const a = (Z.nA ?? 1) * (p < .55 ? .5 : .2); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, 0, 0, o.height, [0, rgba(Z.nev, a * .4)], [1, rgba(Z.nev, a)]); g.fillRect(0, 0, o.width, o.height); }
  if (p > 1.15) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = Z.fr || 'rgba(24,14,48,.34)'; g.fillRect(0, 0, o.width, o.height); }
  g.globalCompositeOperation = 'source-over'; return o;
}
// ---- pós ----
const b1 = createCanvas(216, 384), g1 = b1.getContext('2d'), b2 = createCanvas(216, 384), g2 = b2.getContext('2d');
export function pos(c, t, Z = {}) {
  const src = c.canvas; g1.globalCompositeOperation = 'copy'; g1.drawImage(src, 0, 0, 216, 384); g2.globalCompositeOperation = 'copy'; g2.filter = 'blur(5px)'; g2.drawImage(b1, 0, 0); g2.filter = 'none'; g2.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'soft-light'; c.globalAlpha = Z.orton ?? .32; c.drawImage(b2, 0, 0, W, H);
  g2.globalCompositeOperation = 'multiply'; g2.drawImage(b1, 0, 0); g2.drawImage(b1, 0, 0); g1.globalCompositeOperation = 'copy'; g1.filter = 'blur(9px)'; g1.drawImage(b2, 0, 0); g1.filter = 'none'; c.globalCompositeOperation = 'screen'; c.globalAlpha = Z.bloom ?? .3; c.drawImage(b1, 0, 0, W, H);
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = .022; const f = Math.round(t * 30), ox = (f * 197) % 512, oy = (f * 313) % 512; c.translate(-ox, -oy); c.fillStyle = c.createPattern(GRAO, 'repeat'); c.fillRect(0, 0, W + 512, H + 512); c.restore();
}
