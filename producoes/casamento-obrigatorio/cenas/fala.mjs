import { json, lerp, clamp } from './core.mjs';
import fs from 'node:fs'; import { DIR } from './core.mjs';
export const words = fs.existsSync(DIR + '/audio/palavras.json') ? json('audio/palavras.json') : [];
const env = fs.existsSync(DIR + '/audio/env.json') ? json('audio/env.json') : null;   // RMS normalizado a 100 Hz
// visema = [abertura, largura, arredondamento]
const V = { a: [.95, 1.0, 0], á: [1, 1, 0], ã: [.75, .95, .1], â: [.8, .95, 0], à: [1, 1, 0], e: [.6, 1.12, 0], é: [.75, 1.1, 0], ê: [.55, 1.1, 0], i: [.32, 1.2, 0], í: [.36, 1.2, 0], o: [.62, .72, .8], ó: [.78, .8, .7], ô: [.6, .7, .9], õ: [.6, .7, .8], u: [.36, .55, 1], ú: [.4, .55, 1],
  m: [0, .9, 0], b: [0, .9, 0], p: [0, .9, 0], f: [.13, .95, 0], v: [.13, .95, 0], s: [.2, 1.05, 0], z: [.2, 1.05, 0], c: [.22, 1, 0], ç: [.2, 1.05, 0], j: [.24, .8, .4], x: [.24, .8, .4], g: [.26, .95, 0], l: [.34, 1, 0], t: [.24, 1, 0], d: [.26, 1, 0], n: [.28, 1, 0], r: [.32, 1, 0], q: [.26, .8, .4] };
const keys = [];
for (const [a, b, w] of words) {
  let s = w.toLowerCase().replace(/[^a-zà-ú0-9]/g, '').replace('25', 'vintecinco').replace(/^5$/, 'cinco').replace(/lh/g, 'l').replace(/nh/g, 'n').replace(/ch/g, 'x').replace(/qu(?=[ei])/g, 'c').replace(/gu(?=[ei])/g, 'g').replace(/h/g, '').replace(/(.)\1/g, '$1');
  const L = [...s], wt = L.map(c => 'aáãâàeéêiíoóôõuú'.includes(c) ? 1.6 : 1), T = wt.reduce((x, y) => x + y, 0); let u = a;
  for (let i = 0; i < L.length; i++) { const d = (b - a) * wt[i] / T; keys.push([u + d * .45, V[L[i]] || [.25, 1, 0]]); u += d; }
}
export function visema(t) {
  t += .03;                                   // antecipação de ~1 quadro
  let lo = 0, hi = keys.length; while (lo < hi) { const m = lo + hi >> 1; keys[m][0] < t ? lo = m + 1 : hi = m; }
  const p = keys[lo - 1], n = keys[lo], R = [0, .85, 0]; let v;
  const near = (k) => k && Math.abs(k[0] - t) < .16;
  if (near(p) && near(n) && n[0] - p[0] < .28) { const k = (t - p[0]) / (n[0] - p[0]); v = p[1].map((a, i) => lerp(a, n[1][i], k)); }
  else if (near(p)) { const k = clamp((t - p[0]) / .1); v = p[1].map((a, i) => lerp(a, R[i], k)); }
  else if (near(n)) { const k = clamp((n[0] - t) / .1); v = n[1].map((a, i) => lerp(a, R[i], k)); } else v = R;
  if (env) { const e = env[Math.min(env.length - 1, Math.max(0, Math.round(t * 100)))]; v = [v[0] * clamp(.25 + e * 1.35, 0, 1.08) * (e < .05 ? 0 : 1), v[1], v[2]]; }
  return v;
}

/** energia suavizada da voz (0–1): move cabeça, sobrancelhas e tronco junto com a ênfase */
export function energia(t) { if (!env) return 0; let s = 0, n = 0; for (let k = -9; k <= 4; k += 1) { const e = env[Math.round(t * 100) + k * 2]; if (e !== undefined) { s += e; n++; } } return n ? Math.min(1, s / n * 1.3) : 0; }
