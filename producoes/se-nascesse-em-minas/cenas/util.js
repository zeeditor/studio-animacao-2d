// Utilitários geométricos e de animação (determinísticos)
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = k => k * k * (3 - 2 * k);
export const smoother = k => k * k * k * (k * (k * 6 - 15) + 10);
export const easeOut = k => 1 - Math.pow(1 - k, 3);
export const easeInOut = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const deg = d => (d * Math.PI) / 180;
export const f = n => (Math.round(n * 10) / 10).toString();
/** escala/fator com 4 casas: evita saltos visíveis em zooms contínuos (f() arredonda a 0,1) */
export const fs = n => (Math.round(n * 1e4) / 1e4).toString();
export const P = (x, y) => ({ x, y });
export const add = (a, b) => P(a.x + b.x, a.y + b.y);
export const sub = (a, b) => P(a.x - b.x, a.y - b.y);
export const mul = (a, k) => P(a.x * k, a.y * k);
export const len = a => Math.hypot(a.x, a.y);
export const rot = (a, ang) => P(a.x * Math.cos(ang) - a.y * Math.sin(ang), a.x * Math.sin(ang) + a.y * Math.cos(ang));
export const polar = (o, ang, r) => P(o.x + Math.cos(ang) * r, o.y + Math.sin(ang) * r);
export const mix = (a, b, k) => P(lerp(a.x, b.x, k), lerp(a.y, b.y, k));

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** ruído 1D suave determinístico (value noise) */
export function noise1(seed) {
  const r = rng(seed); const v = Array.from({ length: 512 }, r);
  return x => { const i = Math.floor(x), k = smooth(x - i); return lerp(v[((i % 512) + 512) % 512], v[(((i + 1) % 512) + 512) % 512], k) * 2 - 1; };
}

/** Caminho fechado suave (Catmull-Rom → Bézier) por pontos */
export function closedPath(pts, tension = 1) {
  const n = pts.length; let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = P(p1.x + ((p2.x - p0.x) / 6) * tension, p1.y + ((p2.y - p0.y) / 6) * tension);
    const c2 = P(p2.x - ((p3.x - p1.x) / 6) * tension, p2.y - ((p3.y - p1.y) / 6) * tension);
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d + 'Z';
}
/** Caminho aberto suave */
export function openPath(pts, tension = 1) {
  const n = pts.length; let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const c1 = P(p1.x + ((p2.x - p0.x) / 6) * tension, p1.y + ((p2.y - p0.y) / 6) * tension);
    const c2 = P(p2.x - ((p3.x - p1.x) / 6) * tension, p2.y - ((p3.y - p1.y) / 6) * tension);
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
}

/** Cápsula afunilada entre dois círculos (membros orgânicos) */
export function capsule(a, ra, b, rb) {
  const d = sub(b, a), L = Math.max(len(d), 0.001), ang = Math.atan2(d.y, d.x);
  const k = clamp((ra - rb) / L, -0.99, 0.99), phi = Math.acos(k);
  const a1 = polar(a, ang + phi, ra), a2 = polar(a, ang - phi, ra);
  const b1 = polar(b, ang + phi, rb), b2 = polar(b, ang - phi, rb);
  const big = phi > Math.PI / 2 ? 1 : 0;
  return `M${f(a1.x)} ${f(a1.y)}L${f(b1.x)} ${f(b1.y)}A${f(rb)} ${f(rb)} 0 0 0 ${f(b2.x)} ${f(b2.y)}` +
    `L${f(a2.x)} ${f(a2.y)}A${f(ra)} ${f(ra)} 0 ${1 - big} 0 ${f(a1.x)} ${f(a1.y)}Z`;
}
/** Membro com contorno lateral levemente orgânico (músculo) — 2 segmentos curvos */
export function limb(a, ra, b, rb, bulge = 0.12, side = 1) {
  const d = sub(b, a), L = len(d), n = mul(P(-d.y, d.x), 1 / L), m = mix(a, b, 0.42);
  const pts = [
    add(a, mul(n, ra)), add(m, mul(n, lerp(ra, rb, 0.42) * (1 + bulge * (side > 0 ? 1 : 0.4)))), add(b, mul(n, rb)),
    add(b, mul(P(d.x / L, d.y / L), rb * 0.9)),
    add(b, mul(n, -rb)), add(m, mul(n, -lerp(ra, rb, 0.42) * (1 + bulge * (side > 0 ? 0.4 : 1)))), add(a, mul(n, -ra)),
    add(a, mul(P(d.x / L, d.y / L), -ra * 0.9)),
  ];
  return closedPath(pts, 0.9);
}

/** IK de 2 ossos genérica (dir = ±1 escolhe o lado da dobra SEM garantir anatomia).
 *  NÃO use para pernas/braços: use ikPerna/ikBraco de /lib/web/locomocao.js (joelho sempre à frente). */
export function ik2(root, target, l1, l2, dir = 1) {
  let d = sub(target, root); let D = len(d);
  const maxD = (l1 + l2) * 0.9995; let tgt = target;
  if (D > maxD) { tgt = add(root, mul(d, maxD / D)); d = sub(tgt, root); D = maxD; }
  const a = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  const base = Math.atan2(d.y, d.x);
  return { joint: polar(root, base - dir * a, l1), end: tgt };
}

/** Mola amortecida simulada em passo fixo; retorna amostras por quadro */
export function simulate(fn, { fps = 30, dur = 10, sub = 8, k = 120, c = 12, init = null, pre = 2 } = {}) {
  // pré-rolagem: a simulação começa `pre` s antes de 0 para já estar em regime no primeiro quadro
  const dt = 1 / (fps * sub); let x = init ?? fn(-pre), v = 0; const out = [];
  for (let i = -Math.round(pre * fps * sub); i < 0; i++) { const tg = fn(i * dt); v += (k * (tg - x) - c * v) * dt; x += v * dt; }
  for (let i = 0; i <= fps * dur * sub + sub; i++) {
    const t = i * dt; const target = fn(t);
    const acc = k * (target - x) - c * v; v += acc * dt; x += v * dt;
    if (i % sub === 0) out.push(x);
  }
  return t => { const q = t * fps, i = Math.floor(q), r = q - i; return lerp(out[Math.min(i, out.length - 1)], out[Math.min(i + 1, out.length - 1)], r); };
}

/** Converte string SVG em canvas rasterizado (camadas estáticas) */
export function rasterize(svgString, w, h, scale) {
  return new Promise((ok, err) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); ok(c);
    };
    img.onerror = err;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  });
}
