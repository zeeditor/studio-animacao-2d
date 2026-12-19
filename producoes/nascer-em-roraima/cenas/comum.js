// Utilidades compartilhadas pelas tomadas
import { lerp, clamp, prog, smooth, smoother, easeOut, easeInOut, rng, f, P } from './util.js';
export { lerp, clamp, prog, smooth, smoother, easeOut, easeInOut, rng, f, P };
export const backOut = (k, s = 1.70158) => { k = clamp(k); const c = s + 1; return 1 + c * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
export const E = (t, a, b, ease = smoother) => ease(prog(t, a, b));
/** valor entre chaves [[t, v], ...] com suavização */
export function chaves(t, ks, ease = smoother) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [t0, v0] = ks[i - 1], [t1, v1] = ks[i], k = ease(prog(t, t0, t1));
    return typeof v0 === 'number' ? lerp(v0, v1, k) : Object.fromEntries(Object.keys(v0).map(c => [c, lerp(v0[c], v1[c] ?? v0[c], k)]));
  }
  return ks[ks.length - 1][1];
}
/** piscadas irregulares (2–5,5 s) determinísticas por semente */
const cachePisca = {};
export function pisca(t, seed = 1) {
  if (!cachePisca[seed]) { const r = rng(seed * 97 + 3); const l = []; let x = 0.4 + r() * 1.5; while (x < 130) { l.push(x); x += 2 + r() * 3.5; } cachePisca[seed] = l; }
  for (const b of cachePisca[seed]) { const d = t - b; if (d >= 0 && d < 0.16) return d < 0.07 ? d / 0.07 : 1 - (d - 0.07) / 0.09; if (b > t) break; }
  return 0;
}
export const respira = (t, seed = 0, amp = 3) => Math.sin(t * 2.1 + seed * 1.7) * amp;
/** câmera: centro (cx,cy) no meio da tela com zoom z e rotação r */
export const cam = (cx, cy, z = 1, r = 0, sx = 0, sy = 0) => `translate(${f(540 + sx)} ${f(960 + sy)}) rotate(${f(r)}) scale(${f(z)}) translate(${f(-cx)} ${f(-cy)})`;
/** tremor de câmera com semente */
export function tremor(t, amp, seed = 5) { return { x: Math.sin(t * 37 + seed) * amp + Math.sin(t * 23.3) * amp * 0.5, y: Math.cos(t * 31 + seed) * amp }; }
/** aparição com escala elástica */
export const pop = (t, t0, d = 0.35) => (t < t0 ? 0 : backOut(prog(t, t0, t0 + d), 2.2));
/** ponto de interrogação estilizado */
export function interrogacao(x, y, s, op = 1, rot = 0, cor = '#f6c945') {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})" opacity="${f(op)}"><text x="0" y="0" text-anchor="middle" font-family="Anton" font-size="120" fill="${cor}" stroke="#1d1411" stroke-width="10" paint-order="stroke">?</text></g>`;
}
/** vinheta cinematográfica */
export const vinheta = (op = 0.45, cor = '#1a0f0a') => `<defs><radialGradient id="vin" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="${cor}" stop-opacity="0"/><stop offset="100%" stop-color="${cor}" stop-opacity="${op}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#vin)"/>`;
/** linhas de velocidade / ênfase */
export function linhasEnfase(cx, cy, r0, r1, n, t, cor = '#fff', op = 0.8, seed = 9) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.2, k = (t * 3 + r()) % 1;
    const a0 = r0 + (r1 - r0) * k * 0.3, a1 = a0 + (r1 - r0) * 0.25;
    s += `<path d="M${f(cx + Math.cos(a) * a0)} ${f(cy + Math.sin(a) * a0)}L${f(cx + Math.cos(a) * a1)} ${f(cy + Math.sin(a) * a1)}" stroke="${cor}" stroke-width="6" stroke-linecap="round" opacity="${f(op * (1 - k))}"/>`;
  }
  return s;
}
