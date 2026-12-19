// Ambientação: chão em perspectiva, texturas, objetos de cena, vida no cenário e luz cinematográfica.
// Tudo determinístico (sementes fixas, tempo como parâmetro).
import { W, H, TINTA, LW, F, rr, elipse, circulo, poli, suave, grad, gradR, rng, ruido, lerp, clamp, mix, sombraChao } from './util.js';
import { MUNDO, yChao, yHoriz } from './cenarios.js';
const m = MUNDO.m;

/** ponto do chão (X em px de mundo na profundidade d) → tela */
export function pc(cam, X, d) { const p = MUNDO.p(d); return { x: W / 2 + (X - cam.x) * p * cam.z, y: yChao(cam, d), k: p * cam.z }; }

// ---------------- chão ----------------
/** calçada de placas em perspectiva entre d0 (perto) e d1 (longe), com manchas e meio-fio na borda d0 */
export function calcada(c, cam, d0, d1, cor, { passo = 1.0, seed = 3, meioFio = true, junta = 'rgba(80,60,40,.22)' } = {}) {
  const y0 = yChao(cam, d0), y1 = yChao(cam, d1);
  c.save(); c.beginPath(); c.rect(-20, Math.min(y0, y1), W + 40, Math.abs(y0 - y1)); c.clip();
  c.fillStyle = grad(c, 0, y1, 0, y0, [[0, mix(cor, '#000000', 0.06)], [1, mix(cor, '#ffffff', 0.06)]]); c.fillRect(-20, y1, W + 40, y0 - y1);
  // manchas
  const R = rng(seed);
  for (let i = 0; i < 46; i++) { const X = cam.x + (R() - 0.5) * m(40), d = lerp(d0, d1, R()), q = pc(cam, X, d);
    if (q.x < -80 || q.x > W + 80) continue; elipse(c, q.x, q.y, (20 + R() * 50) * q.k, (5 + R() * 9) * q.k); c.fillStyle = R() > 0.5 ? 'rgba(90,70,50,.07)' : 'rgba(255,255,255,.08)'; c.fill(); }
  c.strokeStyle = junta; c.lineWidth = 2.5;
  for (let d = d0 + passo; d < d1; d += passo) { const y = yChao(cam, d); c.beginPath(); c.moveTo(-20, y); c.lineTo(W + 20, y); c.stroke(); }
  const k0 = Math.floor((cam.x - m(30)) / m(passo)), k1 = Math.ceil((cam.x + m(30)) / m(passo));
  for (let k = k0; k <= k1; k++) { const a = pc(cam, k * m(passo), d0), b = pc(cam, k * m(passo), d1); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
  c.restore();
  if (meioFio) { const h = 16 * cam.z; c.fillStyle = mix(cor, '#ffffff', 0.25); c.fillRect(-20, y0 - 2, W + 40, h * 0.45); c.fillStyle = mix(cor, '#000000', 0.28); c.fillRect(-20, y0 - 2 + h * 0.45, W + 40, h * 0.7);
    c.fillStyle = TINTA; c.fillRect(-20, y0 + h * 1.15 - 2, W + 40, 3.5); }
}
/** asfalto com granulação, remendos, marcas de pneu e faixa tracejada na profundidade dFaixa */
export function asfalto(c, cam, d0, d1, { cor = '#55555f', dFaixa = null, faixaCor = '#f2f2f2', amarela = false, seed = 7, poeira = false } = {}) {
  const y0 = yChao(cam, d0), y1 = yChao(cam, d1);
  c.save(); c.beginPath(); c.rect(-20, Math.min(y0, y1), W + 40, Math.abs(y0 - y1)); c.clip();
  c.fillStyle = grad(c, 0, y1, 0, y0, [[0, mix(cor, '#9aa0b0', 0.18)], [1, cor]]); c.fillRect(-20, y1, W + 40, y0 - y1);
  const R = rng(seed);
  for (let i = 0; i < 60; i++) { const X = cam.x + (R() - 0.5) * m(36), d = lerp(d0, d1, Math.pow(R(), 0.7)), q = pc(cam, X, d);
    if (q.x < -100 || q.x > W + 100) continue; const r = (R() * 70 + 20) * q.k;
    if (i % 6 === 0) { rr(c, q.x - r, q.y - r * 0.12, r * 2, r * 0.24 + 2, 3); c.fillStyle = 'rgba(0,0,0,.1)'; c.fill(); }   // remendo
    else { elipse(c, q.x, q.y, r * 0.5, r * 0.08 + 1); c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.fill(); } }
  // marcas de pneu (faixas escuras longitudinais)
  c.fillStyle = 'rgba(0,0,0,.07)'; for (const dd of [0.3, 0.7]) { const d = lerp(d0, d1, dd), y = yChao(cam, d), h = Math.abs(y0 - y1) * 0.07; c.fillRect(-20, y - h / 2, W + 40, h); }
  if (dFaixa != null) { const y = yChao(cam, dFaixa), p = MUNDO.p(dFaixa); c.fillStyle = amarela ? '#f5d742' : faixaCor;
    const k0 = Math.floor((cam.x - m(25)) / m(2.6)), k1 = Math.ceil((cam.x + m(25)) / m(2.6));
    for (let k = k0; k <= k1; k++) { const a = pc(cam, k * m(2.6), dFaixa); rr(c, a.x - m(0.5) * a.k, y - 5 * cam.z * p, m(1.0) * a.k, 10 * cam.z * p, 3); c.fill(); } }
  if (poeira) { c.fillStyle = 'rgba(255,230,180,.08)'; c.fillRect(-20, y1, W + 40, (y0 - y1) * 0.4); }
  c.restore();
}
/** tufos de capim espalhados em perspectiva */
export function tufos(c, cam, d0, d1, n, { seed = 5, cor = '#6f9a3a', t = 0, alt = 40, faixaX = 30 } = {}) {
  const R = rng(seed), L = [];
  for (let i = 0; i < n; i++) L.push({ X: cam.x * 0 + (R() - 0.5) * m(faixaX * 2), d: lerp(d0, d1, R()), r: R(), s: R() });
  L.sort((a, b) => b.d - a.d);
  c.lineCap = 'round';
  for (const f of L) { const q = pc(cam, f.X, f.d); if (q.x < -60 || q.x > W + 60) continue; const h = alt * (0.6 + f.r * 0.8) * q.k;
    c.strokeStyle = f.s > 0.5 ? cor : mix(cor, '#000000', 0.18); c.lineWidth = Math.max(1.5, 4 * q.k);
    for (let k = -2; k <= 2; k++) { const sw = Math.sin(t * 2 + f.X * 0.01 + k) * h * 0.12; c.beginPath(); c.moveTo(q.x + k * 3 * q.k, q.y); c.quadraticCurveTo(q.x + k * 6 * q.k, q.y - h * 0.6, q.x + k * 11 * q.k + sw, q.y - h * (1 - Math.abs(k) * 0.15)); c.stroke(); } }
}
/** pedrinhas em perspectiva */
export function pedrinhas(c, cam, d0, d1, n, { seed = 9, cor = '#9a8a72' } = {}) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const q = pc(cam, (R() - 0.5) * m(60), lerp(d0, d1, R())); const r = (6 + R() * 14) * q.k; if (q.x < -40 || q.x > W + 40) continue;
    elipse(c, q.x, q.y, r * 1.4, r * 0.7); c.fillStyle = mix(cor, '#000000', R() * 0.25); c.fill(); elipse(c, q.x - r * 0.3, q.y - r * 0.25, r * 0.6, r * 0.25); c.fillStyle = 'rgba(255,255,255,.18)'; c.fill(); }
}

// ---------------- objetos de cena (coordenadas de camada, chão y = 0) ----------------
export function fio(c, x0, y0, x1, y1, sag = 60, cor = 'rgba(30,25,30,.75)', lw = 2.5) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.strokeStyle = cor; c.lineWidth = lw; c.stroke(); }
/** postes de energia com fiação entre eles (xs em px de mundo) */
export function redeEletrica(c, xs, h, { t = 0, cor = '#6a6e7a' } = {}) {
  for (const x of xs) { rr(c, x - 10, -h, 20, h, 4); F(c, cor); rr(c, x - 75, -h + 26, 150, 14, 3); F(c, '#4a4e5a', 3);
    for (const dx of [-60, 0, 60]) { rr(c, x + dx - 5, -h + 12, 10, 16, 3); F(c, '#dfe6ee', 2.5); }
    rr(c, x - 24, -h + 110, 48, 64, 6); F(c, '#7d8290', 3); }
  for (let i = 0; i < xs.length - 1; i++) for (const [dx, k] of [[-60, 0], [0, 1], [60, 2]]) fio(c, xs[i] + dx, -h + 14, xs[i + 1] + dx, -h + 14, 40 + k * 8 + Math.sin(t * 1.2 + k) * 3);
}
export function carro(c, x, cor = '#c23b2e', ang = 0, dir = 1) {
  const L = m(4.3), A = m(1.45), r = m(0.33);
  c.save(); c.translate(x, 0); c.scale(dir, 1); sombraChao(c, 0, 0, L * 0.55, 18, 0.35);
  c.beginPath(); c.moveTo(-L / 2, -r * 0.8); c.lineTo(-L / 2 + 6, -A * 0.58); c.quadraticCurveTo(-L * 0.3, -A * 0.62, -L * 0.22, -A * 0.64); c.lineTo(-L * 0.1, -A); c.lineTo(L * 0.18, -A); c.lineTo(L * 0.3, -A * 0.64);
  c.quadraticCurveTo(L * 0.48, -A * 0.6, L / 2, -A * 0.42); c.lineTo(L / 2, -r * 0.8); c.closePath(); c.fillStyle = grad(c, 0, -A, 0, 0, [[0, mix(cor, '#ffffff', 0.15)], [1, mix(cor, '#000000', 0.15)]]); F(c, c.fillStyle);
  poli(c, [[-L * 0.08, -A * 0.93], [L * 0.06, -A * 0.93], [L * 0.06, -A * 0.66], [-L * 0.19, -A * 0.66]]); F(c, '#9fd3ee', 3.5);
  poli(c, [[L * 0.09, -A * 0.93], [L * 0.17, -A * 0.93], [L * 0.27, -A * 0.66], [L * 0.09, -A * 0.66]]); F(c, '#9fd3ee', 3.5);
  c.fillStyle = 'rgba(255,255,255,.45)'; poli(c, [[-L * 0.05, -A * 0.9], [0, -A * 0.9], [-L * 0.08, -A * 0.7], [-L * 0.13, -A * 0.7]]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(L * 0.075, -A * 0.62); c.lineTo(L * 0.075, -r * 1.3); c.stroke();
  rr(c, L / 2 - 22, -A * 0.5, 18, 14, 4); F(c, '#fff2a8', 3); rr(c, -L / 2 + 2, -A * 0.52, 12, 18, 3); F(c, '#e23b3b', 3);
  for (const s of [-0.3, 0.3]) { const rx = L * s; c.beginPath(); c.arc(rx, -r, r * 1.2, Math.PI, 0); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); }
  roda(c, -L * 0.3, -r, r, ang); roda(c, L * 0.3, -r, r, ang); c.restore();
}
function roda(c, x, y, r, ang) { circulo(c, x, y, r); F(c, '#26262e'); circulo(c, x, y, r * 0.55); F(c, '#b9bec9', 3);
  c.strokeStyle = TINTA; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = ang + i * Math.PI * 2 / 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.stroke(); } }
export function lixeira(c, x, cor = '#2e7d4f') { sombraChao(c, x, 0, 50, 10, 0.3); poli(c, [[x - 38, -m(0.95)], [x + 38, -m(0.95)], [x + 30, 0], [x - 30, 0]]); F(c, cor);
  rr(c, x - 44, -m(1.02), 88, 22, 6); F(c, mix(cor, '#000000', 0.2)); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 26, -m(0.9), 10, m(0.8)); }
export function vaso(c, x, { cor = '#c4573b', planta = '#3f8f3f', h = 1 } = {}) {
  sombraChao(c, x, 0, 46 * h, 9, 0.3);
  const fo = [[-0.9, -1.0], [-0.5, -1.4], [0, -1.6], [0.5, -1.35], [0.9, -1.0]];
  for (const [a, b] of fo) { c.beginPath(); c.moveTo(x, -60 * h); c.quadraticCurveTo(x + a * 40 * h, -60 * h + b * 30 * h, x + a * 70 * h, -60 * h + b * 60 * h); c.quadraticCurveTo(x + a * 20 * h, -60 * h + b * 20 * h, x, -60 * h); F(c, a % 1 ? planta : mix(planta, '#000000', 0.2), 3); }
  poli(c, [[x - 40 * h, -70 * h], [x + 40 * h, -70 * h], [x + 30 * h, 0], [x - 30 * h, 0]]); F(c, cor); rr(c, x - 46 * h, -78 * h, 92 * h, 16 * h, 4); F(c, mix(cor, '#ffffff', 0.15), 3);
}
export function cerquinha(c, x0, x1, h = m(0.9), cor = '#f4efe4', passo = 42) {
  rr(c, x0, -h * 0.75, x1 - x0, 12, 3); F(c, mix(cor, '#000000', 0.08), 3); rr(c, x0, -h * 0.35, x1 - x0, 12, 3); F(c, mix(cor, '#000000', 0.08), 3);
  for (let x = x0; x < x1; x += passo) { poli(c, [[x, 0], [x, -h + 12], [x + 11, -h], [x + 22, -h + 12], [x + 22, 0]]); F(c, cor, 3); }
}
export function cercaArame(c, x0, x1, h = m(1.2), cor = '#8a5a32', passo = m(2.2), t = 0) {
  for (let x = x0; x <= x1; x += passo) { rr(c, x - 8, -h, 16, h, 3); F(c, cor, 3); }
  for (const k of [0.3, 0.6, 0.9]) { c.strokeStyle = 'rgba(60,60,60,.65)'; c.lineWidth = 2; c.beginPath(); for (let x = x0; x <= x1; x += passo) { const y = -h * k; x === x0 ? c.moveTo(x, y) : c.quadraticCurveTo(x - passo / 2, y + 8, x, y); } c.stroke(); }
}
export function varal(c, x0, x1, h, t, cores = ['#e23b3b', '#3fa7d6', '#f2c23a', '#ffffff']) {
  for (const x of [x0, x1]) { rr(c, x - 6, -h, 12, h, 3); F(c, '#8a6a4a', 3); }
  fio(c, x0, -h + 10, x1, -h + 10, 18, 'rgba(60,60,60,.8)', 2.5);
  const n = cores.length; for (let i = 0; i < n; i++) { const u = (i + 1) / (n + 1), x = lerp(x0, x1, u), y = -h + 10 + 36 * 4 * u * (1 - u) * 0.5 * 2;
    const sw = Math.sin(t * 2.2 + i * 1.3) * 0.08; c.save(); c.translate(x, y); c.rotate(sw);
    if (i % 2) { poli(c, [[-34, 0], [34, 0], [40, 22], [26, 26], [26, 80], [-26, 80], [-26, 26], [-40, 22]]); } else { rr(c, -30, 0, 60, 70, 6); }
    F(c, cores[i], 3); c.restore(); }
}
export function bicicleta(c, x, cor = '#e23b3b') {
  const r = m(0.33); for (const s of [-1, 1]) { circulo(c, x + s * m(0.52), -r, r); c.strokeStyle = TINTA; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#9aa0ab'; c.lineWidth = 2; c.stroke(); }
  c.strokeStyle = cor; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - m(0.52), -r); c.lineTo(x - m(0.05), -r); c.lineTo(x + m(0.3), -m(0.75)); c.lineTo(x - m(0.2), -m(0.75)); c.lineTo(x - m(0.52), -r); c.moveTo(x - m(0.05), -r); c.lineTo(x - m(0.25), -m(0.85)); c.moveTo(x + m(0.3), -m(0.75)); c.lineTo(x + m(0.52), -r); c.moveTo(x + m(0.3), -m(0.75)); c.lineTo(x + m(0.26), -m(0.95)); c.stroke();
  rr(c, x - m(0.36), -m(0.92), m(0.22), 12, 5); F(c, '#2a2a2a', 3); rr(c, x + m(0.18), -m(1.0), m(0.2), 10, 4); F(c, '#2a2a2a', 3);
}
export function arCond(c, x, y, s = 1) { rr(c, x - 50 * s, y - 34 * s, 100 * s, 68 * s, 6); F(c, '#e9edf2', 3.5); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 38 * s, y - 18 * s + i * 11 * s); c.lineTo(x + 10 * s, y - 18 * s + i * 11 * s); c.stroke(); } circulo(c, x + 28 * s, y, 18 * s); F(c, '#cfd5dd', 2.5); }
export function semaforo(c, x, h, t, fase = 0) {
  rr(c, x - 9, -h, 18, h, 4); F(c, '#3a3e48'); rr(c, x - 34, -h - 10, 68, 170, 12); F(c, '#2a2d35');
  const on = Math.floor((t + fase) / 3) % 3; ['#e23b3b', '#f2c23a', '#3fd36a'].forEach((col, i) => { circulo(c, x, -h + 25 + i * 50, 18); F(c, i === on ? col : mix(col, '#1a1a1a', 0.7), 3);
    if (i === on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, x, -h + 25 + i * 50, 4, 60, [[0, col + '88'], [1, col + '00']]); circulo(c, x, -h + 25 + i * 50, 60); c.fill(); c.restore(); } });
}
export function toldo(c, x, y, w, h, cores = ['#e23b3b', '#ffffff']) {
  const n = Math.max(4, Math.round(w / 50)), sw = w / n; for (let i = 0; i < n; i++) { poli(c, [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 6, y + h], [x + i * sw + 6, y + h]]); c.fillStyle = cores[i % cores.length]; c.fill(); }
  poli(c, [[x, y], [x + w, y], [x + w + 6, y + h], [x + 6, y + h]]); F(c, null, 4);
  for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + i * sw + sw / 2 + 6, y + h, sw / 2, 0, Math.PI); c.fillStyle = cores[i % cores.length]; c.fill(); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); }
}
export function banco(c, x, cor = '#a7703f') { sombraChao(c, x, 0, m(0.9), 10, 0.25); for (const s of [-1, 1]) { rr(c, x + s * m(0.6) - 7, -m(0.45), 14, m(0.45), 3); F(c, '#3a3e48', 3); } rr(c, x - m(0.8), -m(0.5), m(1.6), 16, 4); F(c, cor, 3); rr(c, x - m(0.8), -m(0.95), m(1.6), 14, 4); F(c, cor, 3); rr(c, x - m(0.8), -m(0.75), m(1.6), 14, 4); F(c, cor, 3); }
export function gato(c, x, s = 1, t = 0, cor = '#2a2a33') { c.save(); c.translate(x, 0); c.scale(s, s); elipse(c, 0, -26, 34, 22); F(c, cor, 3); circulo(c, 30, -52, 18); F(c, cor, 3);
  poli(c, [[18, -64], [22, -82], [32, -66]]); F(c, cor, 3); poli(c, [[34, -66], [44, -80], [46, -60]]); F(c, cor, 3);
  const o = Math.sin(t * 1.5) * 0.4; c.beginPath(); c.moveTo(-30, -26); c.quadraticCurveTo(-60, -40 + o * 20, -56, -70 + o * 10); c.lineWidth = 9; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 5; c.strokeStyle = cor; c.stroke();
  for (const ex of [26, 38]) { circulo(c, ex, -54, 4.5); c.fillStyle = '#f2e05a'; c.fill(); } c.restore(); }
export function boi(c, x, s = 1, t = 0, cor = '#efe9df') { c.save(); c.translate(x, 0); c.scale(s, s); sombraChao(c, 0, 0, 120, 14, 0.25);
  for (const dx of [-70, -50, 50, 70]) { rr(c, dx - 8, -80, 16, 80, 4); F(c, mix(cor, '#000000', dx < 0 ? 0.12 : 0), 3); }
  elipse(c, 0, -100, 100, 46); F(c, cor); poli(c, [[-30, -146], [-6, -170], [20, -146]]); F(c, cor, 3);
  const cab = Math.sin(t * 0.8) * 0.1; c.save(); c.translate(92, -110); c.rotate(cab); rr(c, 0, -20, 60, 50, 18); F(c, cor); poli(c, [[10, -18], [-6, -44], [22, -22]]); F(c, '#e9dcc0', 3); circulo(c, 34, -2, 4); c.fillStyle = TINTA; c.fill(); c.restore();
  c.beginPath(); c.moveTo(-98, -110); c.quadraticCurveTo(-120, -70 + Math.sin(t * 2) * 10, -112, -50); c.lineWidth = 5; c.strokeStyle = TINTA; c.stroke(); c.restore(); }

// ---------------- vida no ar ----------------
/** bando de pássaros (V) batendo asas */
export function passaros(c, t, { seed = 1, n = 5, x = 300, y = 400, vel = 60, esc = 1, cor = 'rgba(40,30,40,.8)', dir = 1 } = {}) {
  const R = rng(seed); c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const ox = (R() - 0.5) * 220 * esc, oy = (R() - 0.5) * 110 * esc, s = esc * (0.7 + R() * 0.5), b = Math.sin(t * 9 + i * 1.7);
    const px = x + dir * t * vel + ox, py = y + oy + Math.sin(t * 1.3 + i) * 8; c.lineWidth = 3.5 * s;
    c.beginPath(); c.moveTo(px - 16 * s, py - 8 * s * b); c.quadraticCurveTo(px - 7 * s, py - 10 * s * b - 2 * s, px, py); c.quadraticCurveTo(px + 7 * s, py - 10 * s * b - 2 * s, px + 16 * s, py - 8 * s * b); c.stroke(); }
}
export function folhasVoando(c, t, { seed = 4, n = 12, cor = '#8fa83a', vx = 70, vy = 30, y0 = 300, y1 = 1500 } = {}) {
  const R = rng(seed); for (let i = 0; i < n; i++) { const s = 0.6 + R() * 0.7, x = ((R() * (W + 200) + t * vx * s) % (W + 200)) - 100, y = y0 + ((R() * (y1 - y0) + t * vy * s + Math.sin(t * 2 + i) * 30) % (y1 - y0));
    c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.scale(s, s * Math.abs(Math.sin(t * 3 + i)) + 0.2); elipse(c, 0, 0, 12, 6); F(c, i % 3 ? cor : mix(cor, '#c4573b', 0.5), 2); c.restore(); }
}
/** partículas de luz / poeira em suspensão iluminadas */
export function particulas(c, t, { seed = 2, n = 40, cor = '255,240,200', y0 = 0, y1 = H, vy = -8, a = 0.5 } = {}) {
  const R = rng(seed); for (let i = 0; i < n; i++) { const x = (R() * W + Math.sin(t * 0.5 + i) * 26), y = y0 + (((R() * (y1 - y0) + t * vy * (0.5 + R())) % (y1 - y0)) + (y1 - y0)) % (y1 - y0), r = 1.2 + R() * 2.6;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.1); circulo(c, x, y, r); c.fillStyle = `rgba(${cor},${a * (0.3 + 0.7 * tw) * (0.4 + R() * 0.6)})`; c.fill(); }
}
export function estrelasCeu(c, t, { seed = 3, n = 70, y1 = 900, a = 1 } = {}) {
  const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * W, y = R() * y1, r = 0.8 + R() * 2.2, tw = 0.55 + 0.45 * Math.sin(t * (1 + R() * 3) + i);
    circulo(c, x, y, r); c.fillStyle = `rgba(255,250,235,${a * tw * (0.5 + R() * 0.5)})`; c.fill(); if (r > 2.5) { c.fillStyle = `rgba(255,250,235,${a * tw * 0.35})`; c.fillRect(x - r * 3, y - 0.6, r * 6, 1.2); c.fillRect(x - 0.6, y - r * 3, 1.2, r * 6); } }
}
export function lua(c, x, y, r) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, x, y, r * 0.8, r * 4, [[0, 'rgba(200,215,255,.35)'], [1, 'rgba(200,215,255,0)']]); circulo(c, x, y, r * 4); c.fill(); c.restore();
  circulo(c, x, y, r); c.fillStyle = '#f4f1dc'; c.fill(); for (const [dx, dy, rr2] of [[-0.3, -0.2, 0.2], [0.25, 0.25, 0.14], [0.1, -0.4, 0.1]]) { circulo(c, x + dx * r, y + dy * r, rr2 * r); c.fillStyle = 'rgba(180,175,150,.45)'; c.fill(); } }

// ---------------- luz e atmosfera (tela) ----------------
/** névoa horizontal: faixa com gradiente (perspectiva aérea) */
export function nevoa(c, y0, y1, cor = '255,255,255', a = 0.35) { c.fillStyle = grad(c, 0, y0, 0, y1, [[0, `rgba(${cor},0)`], [0.55, `rgba(${cor},${a})`], [1, `rgba(${cor},0)`]]); c.fillRect(-20, y0, W + 40, y1 - y0); }
/** raios de sol (god rays) a partir de (x, y) */
export function raios(c, x, y, t, { cor = '255,240,190', a = 0.12, n = 9, comp = 2200, abertura = 0.11, ang0 = Math.PI * 0.5, leque = 1.6, seed = 6 } = {}) {
  const R = rng(seed); c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const a0 = ang0 - leque / 2 + leque * (i + 0.5) / n + Math.sin(t * 0.25 + i) * 0.03, ab = abertura * (0.5 + R()), al = a * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.9)));
    c.fillStyle = gradR(c, x, y, 0, comp, [[0, `rgba(${cor},${al})`], [1, `rgba(${cor},0)`]]);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a0 - ab / 2) * comp, y + Math.sin(a0 - ab / 2) * comp); c.lineTo(x + Math.cos(a0 + ab / 2) * comp, y + Math.sin(a0 + ab / 2) * comp); c.closePath(); c.fill(); }
  c.restore();
}
/** passe de luz da cena: brilho da fonte de luz, tonalidade e queda de luz no rodapé */
export function luz(c, { x = 900, y = 250, cor = '255,235,180', forca = 0.35, raio = 900, tom = null, tomA = 0.12, chao = 0.18, topo = 0 } = {}) {
  c.save();
  if (forca > 0) { c.globalCompositeOperation = 'screen'; c.fillStyle = gradR(c, x, y, 0, raio, [[0, `rgba(${cor},${forca})`], [0.4, `rgba(${cor},${forca * 0.35})`], [1, `rgba(${cor},0)`]]); c.fillRect(0, 0, W, H); }
  if (tom) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = tomA * 4; c.fillStyle = tom; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'multiply';
  if (chao > 0) { c.fillStyle = grad(c, 0, H * 0.72, 0, H, [[0, 'rgba(255,255,255,1)'], [1, `rgba(${Math.round(255 * (1 - chao))},${Math.round(255 * (1 - chao * 1.1))},${Math.round(255 * (1 - chao * 0.9))},1)`]]); c.fillRect(0, H * 0.72, W, H * 0.28); }
  if (topo > 0) { c.fillStyle = grad(c, 0, 0, 0, H * 0.25, [[0, `rgba(${Math.round(255 * (1 - topo))},${Math.round(255 * (1 - topo))},${Math.round(255 * (1 - topo * 0.8))},1)`], [1, 'rgba(255,255,255,1)']]); c.fillRect(0, 0, W, H * 0.25); }
  c.restore();
}
/** sombra projetada do personagem sobre o chão, alongada para longe da luz (coordenadas de camada) */
export function sombraProj(c, x, comp, dir = 1, a = 0.2) {
  c.save(); c.translate(x + dir * comp * 0.32, 0); c.scale(comp * 0.46, comp * 0.045);
  c.fillStyle = gradR(c, 0, 0, 0, 1, [[0, `rgba(30,15,10,${a})`], [0.6, `rgba(30,15,10,${a * 0.55})`], [1, 'rgba(30,15,10,0)']]);
  c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill(); c.restore();
}
