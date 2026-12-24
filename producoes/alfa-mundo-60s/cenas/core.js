// Núcleo de desenho 2D (Canvas) — tudo é função do tempo, sem estado aleatório.
export const OUT = '#1d1110';
export const G = { c: null };
const cacheP = new Map();
export const P = d => { let p = cacheP.get(d); if (!p) cacheP.set(d, p = new Path2D(d)); return p; };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const sm = k => k * k * (3 - 2 * k);
export const ease = (t, a, b) => sm(prog(t, a, b));
export const back = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const pop = (t, a, b) => { const k = prog(t, a, b); return k <= 0 ? 0 : back(k); };
export const { sin, cos, PI, abs, floor, max, min, hypot } = Math;
export const D2R = PI / 180;
export function rng(s = 1) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const h1 = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const hx = c => { if (c[0] !== '#') return null; if (c.length === 4) c = '#' + [...c.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
/** clareia (f>0) ou escurece (f<0) com leve desvio de matiz (sombra fria, luz quente) */
export function sh(c, f) { const r = hx(c); if (!r) return c; const t = f > 0 ? [255, 250, 225] : [28, 14, 48]; const k = abs(f); return '#' + r.map((v, i) => Math.round(lerp(v, t[i], k)).toString(16).padStart(2, '0')).join(''); }
export function mix(a, b, k) { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join(''); }
export function al(c, a) { const r = hx(c); return `rgba(${r},${a})`; }
export function lg(x0, y0, x1, y1, ...st) { const g = G.c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
export function rg(x, y, r0, r1, ...st) { const g = G.c.createRadialGradient(x, y, r0, x, y, r1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
export function draw(p, fill, lw = 0, stroke = OUT) { const c = G.c; if (typeof p === 'string') p = P(p); if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = c.lineCap = 'round'; c.stroke(p); } }
export function rr(x, y, w, h, r, fill, lw, st) { const p = new Path2D(); p.roundRect(x, y, w, h, r); draw(p, fill, lw, st); }
export function re(x, y, w, h, fill, lw, st) { const p = new Path2D(); p.rect(x, y, w, h); draw(p, fill, lw, st); }
export function el(x, y, a, b, fill, lw, st, rot = 0) { const p = new Path2D(); p.ellipse(x, y, max(0, a), max(0, b), rot, 0, 7); draw(p, fill, lw, st); }
export const ci = (x, y, r, fill, lw, st) => el(x, y, r, r, fill, lw, st);
export function pl(pts, fill, lw, st, closed = true) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (closed) p.closePath(); draw(p, fill, lw, st); }
export const ln = (pts, lw = 4, st = OUT) => pl(pts, null, lw, st, false);
export function at(x, y, s, rot, fn) { const c = G.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (Array.isArray(s)) c.scale(s[0], s[1]); else if (s !== 1) c.scale(s, s); fn(); c.restore(); }
export function clip(p, fn) { const c = G.c; c.save(); c.clip(typeof p === 'string' ? P(p) : p); fn(); c.restore(); }
export function alpha(a, fn) { const c = G.c; if (a <= 0) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); }
export function comp(m, fn) { const c = G.c; c.save(); c.globalCompositeOperation = m; fn(); c.restore(); }
/** união de formas com contorno único: traça todas e depois preenche todas */
export function uni(paths, fill, lw = 5, st = OUT) { const c = G.c; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = st; c.lineWidth = lw * 2; for (const p of paths) c.stroke(p); c.fillStyle = fill; for (const p of paths) c.fill(p); }
export const cp = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, 7); return p; };
export const cap = (x0, y0, x1, y1, r) => { const p = new Path2D(), a = Math.atan2(y1 - y0, x1 - x0); p.arc(x0, y0, r, a + PI / 2, a - PI / 2); p.arc(x1, y1, r, a - PI / 2, a + PI / 2); p.closePath(); return p; };
/** membro com largura variável seguindo ombro→cotovelo→punho em curva suave */
export function limb(a, b, d, w0, w1, w2, k0 = 0, k1 = 1) {
  const n = 14, L = [], R = [];
  // Catmull p/ passar pelo cotovelo
  const c1 = [2 * b[0] - (a[0] + d[0]) / 2, 2 * b[1] - (a[1] + d[1]) / 2], q = [lerp(b[0], c1[0], .62), lerp(b[1], c1[1], .62)];
  for (let i = 0; i <= n; i++) { const t = lerp(k0, k1, i / n), u = 1 - t; const x = u * u * a[0] + 2 * u * t * q[0] + t * t * d[0], y = u * u * a[1] + 2 * u * t * q[1] + t * t * d[1];
    let tx = 2 * u * (q[0] - a[0]) + 2 * t * (d[0] - q[0]), ty = 2 * u * (q[1] - a[1]) + 2 * t * (d[1] - q[1]); const m = hypot(tx, ty) || 1; tx /= m; ty /= m;
    const w = t < .5 ? lerp(w0, w1, t * 2) : lerp(w1, w2, t * 2 - 1); L.push([x + ty * w, y - tx * w]); R.push([x - ty * w, y + tx * w]); }
  const p = new Path2D(); p.moveTo(...L[0]); L.forEach(v => p.lineTo(...v)); R.reverse().forEach(v => p.lineTo(...v)); p.closePath(); return p;
}
const layers = new Map();
/** camada estática pré-desenhada (cenário), com superamostragem para suportar zoom */
export function lay(key, w, h, fn, ss = 1.15) { let l = layers.get(key); if (!l) { const cv = new OffscreenCanvas(Math.ceil(w * ss), Math.ceil(h * ss)); const o = G.c; G.c = cv.getContext('2d'); G.c.scale(ss, ss); fn(); G.c = o; layers.set(key, l = { cv, w, h }); if (layers.size > 90) layers.delete(layers.keys().next().value); } return l; }
export function put(key, x, y, w, h, fn, ss) { const l = lay(key, w, h, fn, ss); G.c.drawImage(l.cv, x, y, w, h); }
/** desfoque barato: reduz e amplia */
export function blurred(key, w, h, f, fn) { const k = key + 'bl'; return put(k, 0, 0, w, h, () => { const a = lay(key, w, h, fn, 1); const c = G.c; c.filter = `blur(${f}px)`; c.drawImage(a.cv, 0, 0, w, h); c.filter = 'none'; }, .5); }
export const W = 1080, H = 1920;
/** câmera: foco (fx,fy) e zoom z em torno do centro */
export function cam(fx, fy, z, fn, rot = 0) { const c = G.c; c.save(); c.translate(W / 2, H / 2); c.scale(z, z); if (rot) c.rotate(rot); c.translate(-fx, -fy); fn(); c.restore(); }
