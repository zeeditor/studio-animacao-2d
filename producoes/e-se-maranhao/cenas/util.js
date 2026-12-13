// Utilitários determinísticos (tempo sempre como parâmetro).
export const P = (x, y) => ({ x, y });
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const f = n => (Math.round(n * 100) / 100).toString();
export const rad = d => d * Math.PI / 180;

export const E = {
  lin: k => k,
  in: k => k * k * k,
  out: k => 1 - Math.pow(1 - k, 3),
  io: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  sine: k => -(Math.cos(Math.PI * k) - 1) / 2,
  back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  elastic: k => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
  bounce: k => { const n = 7.5625, d = 2.75;
    if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
    if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; },
};

/** Interpolação por chaves: kf(t, [[t0, v0], [t1, v1, 'io'], ...]) — o ease de cada chave vale para o trecho que CHEGA nela. */
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = 'io'] = keys[i];
    if (t <= t1) { const [t0, v0] = keys[i - 1]; const k = E[e]((t - t0) / ((t1 - t0) || 1e-6)); return v0 + (v1 - v0) * k; }
  }
  return keys[keys.length - 1][1];
}
/** Escolhe um valor discreto pela última chave alcançada. */
export function step(t, keys) { let v = keys[0][1]; for (const [tk, vk] of keys) if (t >= tk) v = vk; return v; }

/** Ruído suave determinístico (soma de senos) para micro-movimentos. */
export const wob = (t, seed = 1, amp = 1) => amp * (Math.sin(t * 1.7 + seed * 12.9) * 0.55 + Math.sin(t * 2.9 + seed * 4.1) * 0.3 + Math.sin(t * 5.3 + seed * 7.7) * 0.15);

/** Piscadas irregulares (2–5 s) e determinísticas: retorna 0..1 (1 = olho fechado). */
export function piscar(t, seed = 1) {
  let r = seed * 9301 + 49297, tt = 0.6 + (seed % 3) * 0.7;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  while (tt < t + 0.2) {
    const d = t - tt;
    if (d >= 0 && d < 0.16) return Math.sin(Math.PI * d / 0.16);
    tt += 2 + rnd() * 3;
  }
  return 0;
}

export function rng(semente = 1) {
  let a = semente >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Caminho suave fechado (Catmull-Rom → Bézier). */
export function suave(pts, fechado = true, tens = 1) {
  const n = pts.length; if (n < 2) return '';
  const g = i => fechado ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const lim = fechado ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = P(p1.x + (p2.x - p0.x) / 6 * tens, p1.y + (p2.y - p0.y) / 6 * tens);
    const c2 = P(p2.x - (p3.x - p1.x) / 6 * tens, p2.y - (p3.y - p1.y) / 6 * tens);
    d += `C${f(c1.x)} ${f(c1.y)} ${f(c2.x)} ${f(c2.y)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d + (fechado ? 'Z' : '');
}
export const poli = (pts, fechar = true) => pts.map((p, i) => (i ? 'L' : 'M') + f(p.x) + ' ' + f(p.y)).join('') + (fechar ? 'Z' : '');

// IDs únicos por quadro (zerados a cada seek)
let _uid = 0;
export const uid = p => `${p}${_uid++}`;
export const resetUid = () => { _uid = 0; };

export const OL = '#1c1720';     // contorno padrão (quase preto, levemente quente)

/** Forma com sombra cel: sombra = forma − forma deslocada para a luz (luz vem de cima-esquerda). */
export function cel(d, base, sombra, { lx = -5, ly = -4, ow = 2, stroke = true, op = 1 } = {}) {
  const c = uid('c');
  return `<g opacity="${op}"><clipPath id="${c}"><path d="${d}"/></clipPath>` +
    `<path d="${d}" fill="${sombra}"/><g clip-path="url(#${c})"><path d="${d}" fill="${base}" transform="translate(${lx} ${ly})"/></g>` +
    (stroke ? `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round"/>` : '') + `</g>`;
}
export const forma = (d, fill, ow = 2, extra = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
/** Tubo (membro) com contorno: traço grosso escuro + traço de cor por cima. */
export function tubo(pts, w, cor, ow = 2, sombra = null) {
  const d = poli(pts, false);
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${w + ow * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    (sombra ? `<path d="${d}" fill="none" stroke="${sombra}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w * 0.62}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${-w * 0.16} 0)"/>`
      : `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
}
export const circ = (x, y, r, fill, ow = 2, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${ow ? OL : 'none'}" stroke-width="${ow}" ${extra}/>`;
export const elip = (x, y, rx, ry, fill, ow = 2, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${ow ? OL : 'none'}" stroke-width="${ow}" ${extra}/>`;
export const g = (tr, s, extra = '') => `<g transform="${tr}" ${extra}>${s}</g>`;
export const tr = (x, y, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${typeof s === 'number' ? s.toFixed(4) : s})` : ''}`;
