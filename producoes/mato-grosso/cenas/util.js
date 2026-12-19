// Utilitários de desenho (Canvas 2D) e de tempo — produção "mato-grosso".
export const W = 1080, H = 1920, FPS = 30;
export const TINTA = '#2a1b14';          // cor do contorno (marrom quase preto, como nas referências)
export const LW = 4.5;                   // espessura padrão do contorno (px de mundo)

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = k => k * k * (3 - 2 * k);
export const easeOut = k => 1 - Math.pow(1 - k, 3);
export const easeIn = k => k * k * k;
export const easeInOut = k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const back = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
/** mola amortecida: 0→1 com overshoot (para "pops") */
export const mola = (k, f = 3.2, am = 5) => k <= 0 ? 0 : k >= 4 ? 1 : 1 - Math.exp(-am * k) * Math.cos(f * Math.PI * k);
/** interpolação por chaves [[t, v], ...] com ease suave entre elas */
export function chaves(t, ks, ease = easeInOut) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [t0, v0] = ks[i - 1], [t1, v1] = ks[i];
    return lerp(v0, v1, ease((t - t0) / (t1 - t0)));
  }
  return ks[ks.length - 1][1];
}
/** ruído 1D suave e determinístico */
export function ruido(x, s = 0) {
  const h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
}
export function rng(semente = 1) {
  let a = semente >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** piscada: 1 = olho fechado. Intervalos irregulares 2–5 s, determinísticos por semente */
export function piscada(t, s = 1) {
  const R = rng(s * 977 + 13); let tt = R() * 2;
  while (tt < t + 1) { const d = t - tt; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); tt += 2 + R() * 3; }
  return 0;
}

// ---------- formas ----------
/** preenche e contorna o caminho atual */
export function F(c, fill, lw = LW, tinta = TINTA) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw > 0) { c.lineWidth = lw; c.strokeStyle = tinta; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
export function rr(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function elipse(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
export function circulo(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.abs(r), 0, Math.PI * 2); }
export function poli(c, pts, fechar = true) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  if (fechar) c.closePath();
}
/** curva suave fechada (Catmull-Rom) por pontos */
export function suave(c, pts, fechar = true, tensao = 0.5) {
  const n = pts.length; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  const P = i => pts[fechar ? (i + n) % n : clamp(i, 0, n - 1)];
  for (let i = 0; i < (fechar ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * tensao / 3, p1[1] + (p2[1] - p0[1]) * tensao / 3,
      p2[0] - (p3[0] - p1[0]) * tensao / 3, p2[1] - (p3[1] - p1[1]) * tensao / 3, p2[0], p2[1]);
  }
  if (fechar) c.closePath();
}
/** segmento grosso com contorno (membros): desenha contorno e depois o recheio */
export function membro(c, pts, larg, cor, lw = LW) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
  c.strokeStyle = TINTA; c.lineWidth = larg + lw * 2; c.stroke();
  c.strokeStyle = cor; c.lineWidth = larg; c.stroke();
}
export function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g;
}
export function gradR(c, x, y, r0, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g;
}
/** sombra de contato elíptica e suave */
export function sombraChao(c, x, y, rx, ry = rx * 0.18, a = 0.28) {
  c.save(); c.fillStyle = gradR(c, 0, 0, 0, 1, [[0, `rgba(30,15,10,${a})`], [0.7, `rgba(30,15,10,${a * 0.6})`], [1, 'rgba(30,15,10,0)']]);
  c.translate(x, y); c.scale(rx, ry); c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
}
/** mistura de cores hex */
export function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp(pa >> 16, pb >> 16, k)), g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, k)), bl = Math.round(lerp(pa & 255, pb & 255, k));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}
/** texto com contorno (fonte display) */
export function textoC(c, s, x, y, { tam = 60, cor = '#fff', borda = '#111', lw = 10, fonte = 'Anton', alin = 'center', base = 'middle', sombra = true } = {}) {
  c.save(); c.font = `${tam}px ${fonte}`; c.textAlign = alin; c.textBaseline = base; c.lineJoin = 'round';
  if (sombra) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(s, x + tam * 0.04, y + tam * 0.07); }
  if (lw > 0) { c.strokeStyle = borda; c.lineWidth = lw; c.strokeText(s, x, y); }
  c.fillStyle = cor; c.fillText(s, x, y); c.restore();
}
/** etiqueta escura arredondada (estilo dos indicadores das referências) */
export function etiqueta(c, s, x, y, { tam = 44, cor = '#fff', fundo = '#1d1a2b', borda = TINTA, padX = 26, padY = 14, acento = null } = {}) {
  c.save(); c.font = `${tam}px Anton`; const w = c.measureText(s).width + padX * 2, h = tam + padY * 2;
  rr(c, x - w / 2, y - h / 2, w, h, h * 0.3); F(c, fundo, 5, borda);
  if (acento) { c.strokeStyle = acento; c.lineWidth = 3; rr(c, x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, h * 0.24); c.stroke(); }
  c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + tam * 0.04); c.restore();
  return w;
}
