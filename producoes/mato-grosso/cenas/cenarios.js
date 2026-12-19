// Elementos de cenário (Canvas 2D). Coordenadas de MUNDO em px (300 px/m) no plano da camada; chão y = 0, para cima negativo.
import { criarMundo, REF } from '/lib/web/escala.js';
import { W, H, TINTA, LW, F, rr, elipse, circulo, poli, suave, grad, gradR, rng, ruido, lerp, clamp, mix, sombraChao, textoC } from './util.js';

export const MUNDO = criarMundo({ pxPorMetro: 300, alturaOlho: 1.5, distancia: 12, largura: W, altura: H });
export const m = MUNDO.m;
export { REF };

// ---------------- câmera e camadas ----------------
/** aplica a transformação de uma camada na profundidade d (m) para a câmera {x, y, z, rot} e executa fn */
export function camada(c, cam, d, fn) {
  const p = MUNDO.p(d);
  c.save();
  c.translate(W / 2, H / 2); c.rotate((cam.rot || 0) * Math.PI / 180); c.scale(cam.z, cam.z);
  c.translate(-cam.x * p, -cam.y); c.translate(0, MUNDO.yHorizonte * (1 - p)); c.scale(p, p);
  fn(c, p); c.restore();
}
/** y de tela da linha do chão na profundidade d */
export const yChao = (cam, d) => H / 2 + (MUNDO.chaoY(d) - cam.y) * cam.z;
export const yHoriz = cam => H / 2 + (MUNDO.yHorizonte - cam.y) * cam.z;
/** câmera com o chão (d=0) numa altura de tela desejada */
export const camChao = (x, yTela, z = 1, rot = 0) => ({ x, y: -(yTela - H / 2) / z, z, rot });
/** faixa de chão entre profundidades d0 (perto) e d1 (longe) */
export function faixaChao(c, cam, d0, d1, cor) {
  const y0 = yChao(cam, d0), y1 = yChao(cam, d1);
  c.fillStyle = cor; c.fillRect(-20, Math.min(y0, y1), W + 40, Math.abs(y0 - y1) + 1);
}
/** linha de chão (borda) na profundidade d */
export function linhaChao(c, cam, d, cor = TINTA, lw = 4) { const y = yChao(cam, d); c.fillStyle = cor; c.fillRect(-20, y - lw / 2, W + 40, lw); }

// ---------------- céu ----------------
export function ceu(c, cores, y0 = 0, y1 = H) { c.fillStyle = grad(c, 0, y0, 0, y1, cores.map((col, i) => [i / (cores.length - 1), col])); c.fillRect(0, 0, W, H); }
export const CEU = {
  dia: ['#5fb6ec', '#8fd0f3', '#d9f1fb'],
  quente: ['#f2a74b', '#f7c66c', '#fbe7b0'],
  tarde: ['#3d4b8c', '#c4628a', '#f6a96b', '#fbd69a'],
  noite: ['#0e1430', '#1c2350', '#3a3570'],
  fumaca: ['#8a6a5a', '#c08560', '#d9a06e'],
};
export function sol(c, x, y, r, t = 0, cor = '#fff3b0', halo = 'rgba(255,230,150,') {
  for (let i = 3; i >= 1; i--) { circulo(c, x, y, r * (1 + i * 0.45 + 0.03 * Math.sin(t * 2 + i))); c.fillStyle = halo + (0.12 / i) + ')'; c.fill(); }
  circulo(c, x, y, r); c.fillStyle = cor; c.fill();
}
export function nuvem(c, x, y, s = 1, cor = '#ffffff', a = 0.95) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.arc(-60, 0, 42, Math.PI * 0.5, Math.PI * 1.5); c.arc(-15, -30, 50, Math.PI, Math.PI * 1.85); c.arc(45, -15, 42, Math.PI * 1.3, Math.PI * 0.2 + Math.PI * 2); c.arc(70, 10, 30, -Math.PI * 0.5, Math.PI * 0.5); c.closePath();
  c.fillStyle = cor; c.fill(); c.fillStyle = 'rgba(120,150,190,.18)'; c.fillRect(-110, 12, 230, 30); c.restore();
}
export function nuvens(c, t, seed = 1, n = 5, yMin = 150, yMax = 650, vel = 8, cor) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const s = 0.7 + R() * 0.9, y = yMin + R() * (yMax - yMin), x = ((R() * (W + 500) + t * vel * s) % (W + 500)) - 250; nuvem(c, x, y, s, cor); }
}

// ---------------- relevo e vegetação ----------------
export function morros(c, x0, x1, base, alt, cor, seed = 1, rug = 1) {
  const R = rng(seed), pts = [[x0, base]];
  for (let x = x0; x <= x1; x += 60) pts.push([x, base - alt * (0.55 + 0.45 * Math.abs(ruido(x / 400 * rug, seed)))]);
  pts.push([x1, base]); suave(c, pts, true, 0.3);
  F(c, grad(c, 0, base - alt, 0, base, [[0, mix(cor, '#ffffff', 0.14)], [0.6, cor], [1, mix(cor, '#000000', 0.1)]]), LW);
  // relevo: cristas iluminadas e manchas de vegetação
  c.save(); suave(c, pts, true, 0.3); c.clip();
  c.fillStyle = 'rgba(0,0,0,.07)'; for (let x = x0 + 30; x < x1; x += 180 + (Math.abs(ruido(x, seed)) * 120)) { elipse(c, x, base - alt * 0.25, 70 + Math.abs(ruido(x * 0.01, seed + 1)) * 80, alt * 0.12); c.fill(); }
  c.restore();
}
/** árvore tropical de copa em tufos (sombra própria + luz superior esquerda) */
export function arvore(c, x, h, cor = '#3f9a4a', t = 0, seed = 1) {
  const R = rng(seed), sw = Math.sin(t * 1.3 + seed) * h * 0.008;
  c.beginPath(); c.moveTo(x - h * 0.05, 0); c.quadraticCurveTo(x - h * 0.03, -h * 0.4, x - h * 0.02 + sw, -h * 0.62); c.lineTo(x + h * 0.03 + sw, -h * 0.62); c.quadraticCurveTo(x + h * 0.03, -h * 0.4, x + h * 0.06, 0); c.closePath();
  F(c, grad(c, x - h * 0.05, 0, x + h * 0.06, 0, [[0, '#8a5a34'], [1, '#5e3a20']]));
  c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + sw, -h * 0.5); c.quadraticCurveTo(x + s * h * 0.08, -h * 0.6, x + s * h * 0.2 + sw, -h * 0.72); c.lineWidth = h * 0.025 + LW * 2; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = h * 0.025; c.strokeStyle = '#6d4a2c'; c.stroke(); }
  const cx = x + sw * 2, cy = -h * 0.7, r0 = h * 0.33;
  const escuro = mix(cor, '#0a2a10', 0.32), claro = mix(cor, '#fff8c0', 0.16);
  const lobos = [[-0.62, 0.12, 0.55, escuro], [0.62, 0.08, 0.58, escuro], [0, -0.42, 0.62, escuro], [-0.32, -0.08, 0.62, cor], [0.34, -0.12, 0.6, cor], [0.02, 0.28, 0.58, cor], [-0.2, -0.38, 0.42, claro]];
  for (const [dx, dy, rs, col] of lobos) {
    const lx = cx + dx * r0 * 1.15 + Math.sin(t * 1.1 + dx * 3 + seed) * h * 0.004, ly = cy + dy * r0 * 0.9, r = r0 * rs, pts = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const k = 0.86 + R() * 0.22; pts.push([lx + Math.cos(a) * r * k * 1.08, ly + Math.sin(a) * r * k * 0.86]); }
    suave(c, pts, true, 0.9); F(c, col, LW * 0.85);
    c.save(); suave(c, pts, true, 0.9); c.clip();
    c.fillStyle = 'rgba(255,255,210,.2)'; elipse(c, lx - r * 0.35, ly - r * 0.4, r * 0.6, r * 0.38); c.fill();
    c.fillStyle = 'rgba(0,30,10,.18)'; elipse(c, lx + r * 0.45, ly + r * 0.55, r * 0.85, r * 0.5); c.fill();
    c.strokeStyle = 'rgba(0,40,10,.25)'; c.lineWidth = Math.max(1.5, h * 0.006);
    for (let k = 0; k < 3; k++) { const ax = lx + (R() - 0.5) * r, ay = ly + (R() - 0.3) * r * 0.8; c.beginPath(); c.arc(ax, ay, Math.abs(r * 0.16), 0.2, 2.4); c.stroke(); }
    c.restore();
  }
}
/** buriti/palmeira */
export function palmeira(c, x, h, t = 0, seed = 1, cor = '#4a9a3a') {
  const sw = Math.sin(t * 1.1 + seed) * h * 0.012;
  c.beginPath(); c.moveTo(x - h * 0.035, 0); c.quadraticCurveTo(x + h * 0.02, -h * 0.5, x + sw, -h * 0.92); c.lineTo(x + h * 0.03 + sw, -h * 0.92); c.quadraticCurveTo(x + h * 0.05, -h * 0.5, x + h * 0.035, 0); c.closePath(); F(c, '#8a6a44');
  c.strokeStyle = 'rgba(60,40,20,.4)'; c.lineWidth = 3; for (let y = -h * 0.1; y > -h * 0.85; y -= h * 0.07) { c.beginPath(); c.moveTo(x - h * 0.03, y); c.lineTo(x + h * 0.035, y - 4); c.stroke(); }
  const tx = x + h * 0.015 + sw, ty = -h * 0.93;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.36 + Math.sin(t * 1.7 + i + seed) * 0.04, L = h * (0.32 + (i % 2) * 0.06);
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.75 + L * 0.25 * Math.abs(i - 4) / 4;
    c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + ex) / 2 + Math.cos(a - 1.2) * L * 0.18, (ty + ey) / 2 - L * 0.22, ex, ey);
    c.quadraticCurveTo((tx + ex) / 2 + Math.cos(a + 1.2) * L * 0.12, (ty + ey) / 2 - L * 0.08, tx, ty); F(c, i % 2 ? cor : mix(cor, '#1d4a1a', 0.25), 3.5);
  }
}
/** árvore do cerrado: tronco retorcido, copa rala */
export function arvoreCerrado(c, x, h, seed = 3, folhas = '#8fa83a', seca = false) {
  const R = rng(seed);
  c.beginPath(); c.moveTo(x - h * 0.05, 0); c.bezierCurveTo(x - h * 0.08, -h * 0.25, x + h * 0.1, -h * 0.35, x - h * 0.02, -h * 0.55); c.lineTo(x + h * 0.04, -h * 0.55);
  c.bezierCurveTo(x + h * 0.15, -h * 0.35, x - h * 0.02, -h * 0.25, x + h * 0.05, 0); c.closePath(); F(c, '#6d4a30');
  const ramos = [[-0.3, -0.75], [0.28, -0.7], [0.02, -0.85]];
  c.lineWidth = h * 0.03; c.strokeStyle = '#6d4a30';
  for (const [dx, dy] of ramos) { c.beginPath(); c.moveTo(x, -h * 0.52); c.quadraticCurveTo(x + dx * h * 0.3, -h * 0.62, x + dx * h, dy * h); c.lineWidth = h * 0.035 + LW * 2; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = h * 0.035; c.strokeStyle = '#6d4a30'; c.stroke(); }
  if (!seca) for (const [dx, dy] of ramos) { const pts = []; const cx = x + dx * h, cy = dy * h - h * 0.05;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; pts.push([cx + Math.cos(a) * h * (0.17 + R() * 0.06), cy + Math.sin(a) * h * (0.09 + R() * 0.03)]); }
    suave(c, pts, true, 0.9); F(c, folhas); }
}
export function capim(c, x0, x1, y, h, cor = '#c9b45a', seed = 5, t = 0) {
  const R = rng(seed); c.strokeStyle = cor; c.lineWidth = 3; c.lineCap = 'round';
  for (let x = x0; x < x1; x += 7) { const hh = h * (0.5 + R() * 0.6), sw = Math.sin(t * 2 + x * 0.02) * hh * 0.15;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * 0.5, y - hh * 0.5, x + sw + (R() - 0.5) * 8, y - hh); c.stroke(); }
}
export function arbusto(c, x, y, r, cor = '#3f8f3f') {
  c.beginPath(); c.arc(x - r * 0.6, y, r * 0.6, Math.PI, Math.PI * 1.9); c.arc(x, y - r * 0.35, r * 0.7, Math.PI * 1.1, Math.PI * 1.95); c.arc(x + r * 0.65, y, r * 0.55, Math.PI * 1.2, 0); c.closePath(); F(c, cor);
}

// ---------------- construções ----------------
/** casa térrea autorada em metros: x (m, centro), largura (m), parede (m), cores */
export function casa(c, x, larg, par, { cor = '#f2d49b', telhado = '#c4573b', porta = '#7b4a2a', janela = '#8fd0f3', noite = false, simples = false, seed = 1, detalhes = true } = {}) {
  const X = m(x), L = m(larg), A = m(par), tel = m(1.2), R = rng(seed * 7 + 3);
  // telhado (atrás), com telhas e cumeeira
  const tp = [[X - L / 2 - m(0.35), -A], [X - L / 2 + m(0.6), -A - tel], [X + L / 2 - m(0.6), -A - tel], [X + L / 2 + m(0.35), -A]];
  poli(c, tp); F(c, grad(c, 0, -A - tel, 0, -A, [[0, mix(telhado, '#ffffff', 0.12)], [1, mix(telhado, '#000000', 0.12)]]));
  c.save(); poli(c, tp); c.clip();
  c.strokeStyle = 'rgba(80,20,10,.35)'; c.lineWidth = 4; for (let y = -A - tel + m(0.2); y < -A; y += m(0.22)) { c.beginPath(); c.moveTo(X - L, y); c.lineTo(X + L, y); c.stroke(); }
  c.lineWidth = 2; c.strokeStyle = 'rgba(80,20,10,.18)'; for (let xx = X - L; xx < X + L; xx += m(0.3)) { c.beginPath(); c.moveTo(xx, -A - tel); c.lineTo(xx, -A); c.stroke(); }
  c.restore();
  rr(c, X - L / 2 + m(0.5), -A - tel - 8, L - m(1.0), 16, 6); F(c, mix(telhado, '#000000', 0.2), 3);
  // parede com luz da esquerda, textura e rodapé
  rr(c, X - L / 2, -A, L, A, 4); F(c, noite ? cor : grad(c, X - L / 2, 0, X + L / 2, 0, [[0, mix(cor, '#ffffff', 0.1)], [1, mix(cor, '#000000', 0.07)]]));
  c.save(); rr(c, X - L / 2, -A, L, A, 4); c.clip();
  c.fillStyle = grad(c, 0, -A, 0, -A + m(0.5), [[0, 'rgba(40,20,10,.28)'], [1, 'rgba(40,20,10,0)']]); c.fillRect(X - L / 2, -A, L, m(0.5));
  for (let i = 0; i < 26; i++) { elipse(c, X - L / 2 + R() * L, -R() * A, m(0.05 + R() * 0.12), m(0.02 + R() * 0.03)); c.fillStyle = R() > 0.5 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.07)'; c.fill(); }
  c.fillStyle = mix(cor, '#000000', 0.22); c.fillRect(X - L / 2, -m(0.28), L, m(0.28)); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(X - L / 2, -m(0.28), L, 4);
  if (simples) { const R2 = rng(seed); c.fillStyle = 'rgba(90,60,40,.18)';
    for (let i = 0; i < 9; i++) { elipse(c, X - L / 2 + R2() * L, -R2() * A, m(0.3 + R2() * 0.4), m(0.12 + R2() * 0.1)); c.fill(); }
    c.strokeStyle = 'rgba(90,60,40,.3)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const sx = X - L / 2 + R2() * L, sy = -A + R2() * A * 0.6; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + m(0.15), sy + m(0.2)); c.lineTo(sx + m(0.05), sy + m(0.4)); c.stroke(); } }
  c.restore();
  c.lineWidth = LW; c.strokeStyle = TINTA; rr(c, X - L / 2, -A, L, A, 4); c.stroke();
  // porta (REF.porta) com batente, almofadas e degrau
  const pw = m(REF.porta.largura), ph = m(REF.porta.altura), px = X + L * 0.18;
  rr(c, px - pw / 2 - 12, -ph - 12, pw + 24, ph + 12, 4); F(c, mix(cor, '#ffffff', 0.35), 3.5);
  rr(c, px - pw / 2, -ph, pw, ph, 3); F(c, porta);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; rr(c, px - pw / 2 + 14, -ph + 16, pw - 28, ph * 0.38, 4); c.stroke(); rr(c, px - pw / 2 + 14, -ph * 0.52, pw - 28, ph * 0.42, 4); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px - pw / 2 + 4, -ph + 4, 8, ph - 8);
  circulo(c, px + pw * 0.32, -ph * 0.48, 6); F(c, '#e8c34a', 3);
  rr(c, px - pw / 2 - 20, -10, pw + 40, 14, 3); F(c, '#cfc6b6', 3);
  // luminária ao lado da porta
  if (detalhes) { rr(c, px + pw / 2 + 22, -ph - 2, 20, 30, 5); F(c, noite ? '#ffe08a' : '#f4efe4', 3);
    if (noite) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, px + pw / 2 + 32, -ph + 14, 4, m(1.4), [[0, 'rgba(255,210,120,.45)'], [1, 'rgba(255,210,120,0)']]); circulo(c, px + pw / 2 + 32, -ph + 14, m(1.4)); c.fill(); c.restore(); } }
  // janela (peitoril REF) com cortinas e reflexo
  const jw = m(REF.janela.largura), jh = m(REF.janela.altura), jx = X - L * 0.22, jy = -m(REF.janela.peitoril) - jh;
  rr(c, jx - jw / 2 - 10, jy - 10, jw + 20, jh + 20, 4); F(c, mix(cor, '#ffffff', 0.35), 3.5);
  rr(c, jx - jw / 2, jy, jw, jh, 3); F(c, noite ? grad(c, 0, jy, 0, jy + jh, [[0, '#ffe8a0'], [1, '#ffc65a']]) : grad(c, 0, jy, 0, jy + jh, [[0, mix(janela, '#ffffff', 0.35)], [1, mix(janela, '#3a6a8a', 0.25)]]));
  c.save(); rr(c, jx - jw / 2, jy, jw, jh, 3); c.clip();
  const cort = ['#e86a6a', '#f2c23a', '#ffffff', '#7fb3d6', '#9ad06a'][seed % 5 < 0 ? 0 : seed % 5 | 0] || '#ffffff';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(jx + s * jw / 2, jy); c.lineTo(jx + s * jw * 0.18, jy); c.quadraticCurveTo(jx + s * jw * 0.34, jy + jh * 0.5, jx + s * jw * 0.3, jy + jh); c.lineTo(jx + s * jw / 2, jy + jh); c.closePath(); c.fillStyle = mix(cort, noite ? '#ffb040' : '#ffffff', 0.15); c.fill(); }
  if (!noite) { c.fillStyle = 'rgba(255,255,255,.4)'; poli(c, [[jx - jw * 0.2, jy], [jx + jw * 0.02, jy], [jx - jw * 0.3, jy + jh], [jx - jw * 0.52, jy + jh]]); c.fill(); }
  c.restore();
  c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx, jy + jh); c.moveTo(jx - jw / 2, jy + jh / 2); c.lineTo(jx + jw / 2, jy + jh / 2); c.lineWidth = 6; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke();
  rr(c, jx - jw / 2 - 14, jy + jh - 2, jw + 28, 14, 3); F(c, '#ffffff', 3);
  if (noite) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, jx, jy + jh / 2, 10, m(1.6), [[0, 'rgba(255,200,100,.35)'], [1, 'rgba(255,200,100,0)']]); circulo(c, jx, jy + jh / 2, m(1.6)); c.fill(); c.restore(); }
  // detalhes por semente: jardineira, ar-condicionado, plantas na porta
  if (detalhes && !noite) {
    if (seed % 2 === 0) { rr(c, jx - jw / 2 - 6, jy + jh + 10, jw + 12, 30, 5); F(c, '#a7703f', 3); for (let i = 0; i < 6; i++) { circulo(c, jx - jw / 2 + 12 + i * (jw - 24) / 5, jy + jh + 4, 13); F(c, ['#e23b3b', '#f2c23a', '#ff7aa8'][i % 3], 2.5); } }
    if (seed % 3 === 0) { const ax = X + L / 2 - m(0.7), ay = -A + m(0.9); rr(c, ax - 50, ay - 34, 100, 68, 6); F(c, '#e9edf2', 3.5); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ax - 38, ay - 18 + i * 11); c.lineTo(ax + 10, ay - 18 + i * 11); c.stroke(); } circulo(c, ax + 28, ay, 18); F(c, '#cfd5dd', 2.5); }
    if (seed % 2 === 1 && !simples) { const vx = px - pw / 2 - m(0.4); poli(c, [[vx - 28, -52], [vx + 28, -52], [vx + 22, 0], [vx - 22, 0]]); F(c, '#c4573b', 3); for (const [a, b] of [[-1, -1], [0, -1.5], [1, -1]]) { elipse(c, vx + a * 18, -52 + b * 34, 16, 30, a * 0.5); F(c, '#3f8f3f', 3); } }
  }
  return { porta: { x: px, altura: ph }, parede: A };
}
export function predio(c, x, w, h, cor = '#e7a86b', jan = '#bfe6f7', noite = false, seed = 2) {
  const R = rng(seed);
  // caixa d'água / antena no topo
  if (seed % 2 === 0) { rr(c, x + w * 0.62, -h - 90, w * 0.24, 90, 6); F(c, mix(cor, '#000000', 0.15)); } else { rr(c, x + w * 0.2, -h - 140, 8, 140, 2); F(c, '#6a6e7a', 2.5); }
  rr(c, x, -h, w, h, 4); F(c, noite ? cor : grad(c, x, 0, x + w, 0, [[0, mix(cor, '#ffffff', 0.08)], [0.68, cor], [0.7, mix(cor, '#000000', 0.1)], [1, mix(cor, '#000000', 0.14)]]));
  rr(c, x - 10, -h - 6, w + 20, 26, 4); F(c, mix(cor, '#ffffff', 0.18), 3.5);
  const cols = Math.max(2, Math.floor(w / 70)), lins = Math.floor((h - 60) / 90);
  for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) {
    const wx = x + 22 + i * (w - 44) / cols, wy = -h + 40 + j * 90; const ww = (w - 44) / cols - 18;
    const acesa = R() > 0.45;
    rr(c, wx, wy, ww, 54, 3); F(c, noite ? (acesa ? '#ffd76a' : '#2d3560') : (R() > 0.85 ? mix(jan, '#3a5a7a', 0.35) : jan), 3);
    if (!noite && R() > 0.9 && j < lins - 1) { rr(c, wx + ww * 0.1, wy + 54, ww * 0.8, 18, 3); F(c, '#e9edf2', 2.5); }
  }
  c.save(); rr(c, x, -h, w, h, 4); c.clip();
  if (!noite) { c.fillStyle = 'rgba(255,255,255,.12)'; poli(c, [[x + w * 0.1, -h], [x + w * 0.35, -h], [x + w * 0.05, 0], [x - w * 0.2, 0]]); c.fill(); }
  c.fillStyle = grad(c, 0, -h * 0.25, 0, 0, [[0, 'rgba(0,0,0,0)'], [1, noite ? 'rgba(0,0,30,.25)' : 'rgba(60,30,20,.16)']]); c.fillRect(x, -h * 0.25, w, h * 0.25);
  c.restore();
}
export function poste(c, x, h, luz = false, t = 0, pisca = 1) {
  rr(c, x - 9, -h, 18, h, 4); F(c, '#5a5f6e');
  c.beginPath(); c.moveTo(x, -h + 10); c.quadraticCurveTo(x + 10, -h - 30, x + 80, -h - 20); c.lineWidth = 14 + LW * 2; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#5a5f6e'; c.stroke();
  rr(c, x + 58, -h - 26, 52, 18, 6); F(c, '#3c404b');
  if (luz && pisca > 0.05) { c.save(); c.globalAlpha = pisca; c.fillStyle = gradR(c, x + 84, -h - 10, 5, 260, [[0, 'rgba(255,230,150,.55)'], [1, 'rgba(255,230,150,0)']]); c.beginPath(); c.moveTo(x + 64, -h - 10); c.lineTo(x - 140, 0); c.lineTo(x + 310, 0); c.lineTo(x + 104, -h - 10); c.fill(); c.restore(); }
}
export function placa(c, x, y, txt, { w = 360, h = 110, cor = '#2e7d4f', txtCor = '#fff', haste = 0, tam = 56 } = {}) {
  if (haste) for (const s of [-1, 1]) { rr(c, x + s * w * 0.3 - 8, y, 16, haste, 3); F(c, '#6c6f78'); }
  rr(c, x - w / 2, y - h / 2, w, h, 12); F(c, cor, 5); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; rr(c, x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 8); c.stroke();
  c.save(); c.font = `${tam}px Anton`; c.fillStyle = txtCor; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 3); c.restore();
}

// ---------------- veículos e máquinas ----------------
export function roda(c, x, y, r, ang) {
  circulo(c, x, y, r); F(c, '#26262e'); circulo(c, x, y, r * 0.55); F(c, '#b9bec9', 3);
  c.strokeStyle = TINTA; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = ang + i * Math.PI * 2 / 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52); c.stroke(); }
  circulo(c, x, y, r * 0.15); F(c, '#7a7f8c', 3);
}
/** caminhonete de luxo (de lado), virada para +x; comprimento ~5,3 m */
export function caminhonete(c, x, cor = '#1f2a3a', ang = 0, brilho = 0) {
  const L = m(5.3), A = m(1.85), r = m(0.42);
  c.save(); c.translate(x, 0);
  sombraChao(c, 0, 0, L * 0.55, 22, 0.35);
  c.beginPath(); c.moveTo(-L / 2, -r * 0.9); c.lineTo(-L / 2, -A * 0.6); c.lineTo(-L * 0.05, -A * 0.6); c.lineTo(L * 0.02, -A); c.lineTo(L * 0.3, -A); c.lineTo(L * 0.4, -A * 0.62); c.lineTo(L / 2 - 8, -A * 0.56); c.quadraticCurveTo(L / 2 + 6, -A * 0.4, L / 2, -r * 0.9); c.closePath(); F(c, cor);
  poli(c, [[L * 0.05, -A * 0.93], [L * 0.28, -A * 0.93], [L * 0.36, -A * 0.64], [L * 0.05, -A * 0.64]]); F(c, '#9fd3ee', 3.5);
  c.fillStyle = 'rgba(255,255,255,.5)'; poli(c, [[L * 0.1, -A * 0.9], [L * 0.16, -A * 0.9], [L * 0.1, -A * 0.68], [L * 0.06, -A * 0.68]]); c.fill();
  c.beginPath(); c.moveTo(-L / 2, -A * 0.45); c.lineTo(L / 2, -A * 0.45); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
  rr(c, L / 2 - 30, -A * 0.5, 24, 16, 4); F(c, '#fff2a8', 3); rr(c, -L / 2 + 2, -A * 0.56, 16, 22, 3); F(c, '#e23b3b', 3);
  rr(c, L * 0.12, -A * 0.52, 34, 8, 3); F(c, '#c9ced8', 2.5);
  roda(c, -L * 0.3, -r, r, ang); roda(c, L * 0.3, -r, r, ang);
  if (brilho > 0) { c.save(); c.globalAlpha = brilho; estrela(c, L * 0.2, -A * 0.95, 26, '#fff'); estrela(c, -L * 0.35, -A * 0.62, 18, '#fff'); c.restore(); }
  c.restore();
}
export function estrela(c, x, y, r, cor = '#fff6c8') {
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = cor; c.fill();
}
/** colheitadeira (de lado), virada para -x (plataforma à esquerda) */
export function colheitadeira(c, x, ang = 0, t = 0) {
  c.save(); c.translate(x, 0);
  const R1 = m(0.85), R2 = m(0.55);
  sombraChao(c, m(0.3), 0, m(4.5), 30, 0.35);
  // plataforma de corte com molinete
  rr(c, -m(5.6), -m(1.2), m(2.6), m(0.7), 10); F(c, '#e8b21c');
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-m(5.6) + i * m(0.21), -m(0.5)); c.lineTo(-m(5.55) + i * m(0.21) - 10, -m(0.32)); c.lineWidth = 5; c.strokeStyle = '#6b6f78'; c.stroke(); }
  circulo(c, -m(4.3), -m(1.55), m(0.55)); F(c, null, 4); c.save(); c.translate(-m(4.3), -m(1.55)); c.rotate(-t * 3);
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(m(0.55), 0); c.lineWidth = 6; c.strokeStyle = '#c23b2e'; c.stroke(); } c.restore();
  poli(c, [[-m(3.1), -m(1.1)], [-m(2.4), -m(1.6)], [-m(2.4), -m(0.8)], [-m(3.1), -m(0.6)]]); F(c, '#2f8a3a');
  // corpo
  poli(c, [[-m(2.5), -m(0.9)], [-m(2.5), -m(3.1)], [m(2.6), -m(3.3)], [m(3.3), -m(2.4)], [m(3.3), -m(0.9)]]); F(c, '#3fa346');
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(m(1.2), -m(3.2), m(2), m(2.3));
  // tanque graneleiro e tubo
  rr(c, -m(0.6), -m(3.9), m(2.8), m(0.8), 8); F(c, '#3fa346');
  c.beginPath(); c.moveTo(m(1.8), -m(3.7)); c.lineTo(m(3.6), -m(4.3)); c.lineWidth = 26 + LW * 2; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 26; c.strokeStyle = '#e8b21c'; c.stroke();
  // cabine
  rr(c, -m(2.3), -m(4.4), m(1.7), m(1.4), 12); F(c, '#3fa346'); rr(c, -m(2.15), -m(4.25), m(1.4), m(1.0), 8); F(c, '#9fd3ee', 4);
  c.fillStyle = 'rgba(255,255,255,.45)'; poli(c, [[-m(2.0), -m(4.2)], [-m(1.7), -m(4.2)], [-m(2.0), -m(3.4)]]); c.fill();
  rr(c, -m(1.6), -m(2.4), m(3.4), m(0.18), 4); F(c, '#e8b21c', 3);
  textoC(c, 'AGRO', m(0.4), -m(1.75), { tam: 80, cor: '#fff', lw: 8, borda: TINTA, sombra: false });
  roda(c, -m(1.3), -R1, R1, ang); roda(c, m(2.4), -R2, R2, ang * 1.5);
  c.restore();
}
export function trator(c, x, ang = 0, cor = '#c23b2e') {
  c.save(); c.translate(x, 0);
  sombraChao(c, 0, 0, m(2), 20, 0.3);
  rr(c, -m(1.4), -m(1.5), m(2.6), m(0.8), 10); F(c, cor); rr(c, -m(1.2), -m(2.7), m(1.1), m(1.25), 8); F(c, '#9fd3ee');
  rr(c, -m(1.3), -m(2.8), m(1.3), m(0.15), 4); F(c, cor); rr(c, m(0.5), -m(2.2), m(0.12), m(0.7), 3); F(c, '#555', 3);
  roda(c, -m(0.9), -m(0.75), m(0.75), ang); roda(c, m(0.9), -m(0.45), m(0.45), ang * 1.6); c.restore();
}

// ---------------- lavoura ----------------
/** fileiras de plantio convergindo ao horizonte (tela). tipo: 'soja' | 'milho' | 'algodao' */
export function lavoura(c, cam, d0, d1, cor1, cor2, { linhas = 26, xFuga = W / 2 } = {}) {
  const y0 = yChao(cam, d0), y1 = yChao(cam, d1);
  c.fillStyle = grad(c, 0, y1, 0, y0, [[0, cor2], [1, cor1]]); c.fillRect(0, y1, W, y0 - y1);
  c.save(); c.beginPath(); c.rect(0, y1, W, y0 - y1); c.clip();
  for (let i = -linhas; i <= linhas; i++) {
    const xb = xFuga + i * 140 * cam.z;
    c.beginPath(); c.moveTo(xFuga + i * 3, y1); c.lineTo(xb - 26 * cam.z, y0 + 2); c.lineTo(xb + 26 * cam.z, y0 + 2); c.closePath();
    c.fillStyle = 'rgba(20,60,10,.28)'; c.fill();
  }
  c.restore();
}
export function pesSoja(c, x, y, s = 1, t = 0, seed = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t * 2 + seed) * 2;
  for (let i = -2; i <= 2; i++) { elipse(c, i * 14 + sw, -30 - Math.abs(i) * -4, 16, 11, i * 0.4); F(c, i % 2 ? '#5fae3e' : '#4c9a32', 3); }
  elipse(c, sw, -44, 15, 11); F(c, '#6cbd47', 3); c.restore();
}
export function silo(c, x, h, w) {
  rr(c, x - w / 2, -h, w, h, 6); F(c, '#c8ccd4');
  c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 3; for (let y = -h + 20; y < 0; y += 22) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke(); }
  c.beginPath(); c.moveTo(x - w / 2 - 6, -h); c.lineTo(x, -h - w * 0.45); c.lineTo(x + w / 2 + 6, -h); c.closePath(); F(c, '#9aa0ab');
}

// ---------------- água e fauna ----------------
export function agua(c, x0, y0, w, h, t, cor1 = '#3fb3d6', cor2 = '#1f7fa8', ondas = true) {
  c.fillStyle = grad(c, 0, y0, 0, y0 + h, [[0, cor1], [1, cor2]]); c.fillRect(x0, y0, w, h);
  if (ondas) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.lineCap = 'round';
    const R = rng(9); for (let i = 0; i < 26; i++) { const yy = y0 + R() * h, xx = x0 + ((R() * w + t * 30 * (0.5 + R())) % w), l = 20 + R() * 40;
      c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + l / 2, yy - 4, xx + l, yy); c.stroke(); } }
}
export function peixe(c, x, y, s = 1, cor = '#f08a3a', dir = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s * dir, s); const ab = Math.sin(t * 9) * 0.25;
  c.beginPath(); c.moveTo(-34, 0); c.lineTo(-52, -14 + ab * 20); c.lineTo(-52, 14 + ab * 20); c.closePath(); F(c, mix(cor, '#000000', 0.15), 3);
  elipse(c, 0, 0, 38, 17); F(c, cor, 3.5);
  circulo(c, 22, -4, 5); F(c, '#fff', 2); circulo(c, 23, -4, 2.2); c.fillStyle = TINTA; c.fill();
  c.restore();
}
/** tuiuiú (jabiru) em voo, asas batendo */
export function tuiuiu(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); const b = Math.sin(t * 6) * 0.6;
  for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sgn * 50, -30 * b - 10, sgn * 110, -60 * b); c.quadraticCurveTo(sgn * 60, 10, 0, 8); c.closePath(); F(c, '#ffffff', 3.5);
    c.beginPath(); c.moveTo(sgn * 85, -46 * b); c.lineTo(sgn * 110, -60 * b); c.lineTo(sgn * 80, -32 * b); c.closePath(); c.fillStyle = TINTA; c.fill(); }
  elipse(c, 0, 4, 32, 13); F(c, '#fff', 3.5);
  c.beginPath(); c.moveTo(-28, 2); c.lineTo(-62, -4); c.lineWidth = 9; c.strokeStyle = TINTA; c.stroke();
  c.beginPath(); c.moveTo(-50, -5); c.lineTo(-46, 2); c.lineWidth = 7; c.strokeStyle = '#d23a2e'; c.stroke();
  c.beginPath(); c.moveTo(-62, -4); c.lineTo(-98, 0); c.lineWidth = 5; c.strokeStyle = '#2a2a2a'; c.stroke();
  c.beginPath(); c.moveTo(28, 6); c.lineTo(64, 12); c.lineWidth = 4; c.strokeStyle = '#2a2a2a'; c.stroke();
  c.restore();
}
export function jacare(c, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-60, -22, 0, -18); c.lineTo(70, -14); c.quadraticCurveTo(100, -10, 110, -2); c.lineTo(-120, 0); c.closePath(); F(c, '#5d7a3a', 3.5);
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-90 + i * 18, -12); c.lineTo(-84 + i * 18, -22); c.lineTo(-78 + i * 18, -14); F(c, '#4a6530', 2.5); }
  circulo(c, 52, -20, 8); F(c, '#e8d35a', 3); c.fillStyle = TINTA; c.fillRect(51, -26, 3, 12);
  c.restore();
}

// ---------------- mapa do Brasil (estilizado) ----------------
// Contorno simplificado (coordenadas normalizadas 0–1000) e o estado de Mato Grosso, com a mesma escala.
export const BRASIL = [[300, 60], [380, 40], [430, 80], [500, 70], [560, 110], [600, 100], [640, 160], [720, 190], [800, 200], [880, 230], [960, 270], [985, 320], [960, 380],
  [900, 430], [880, 520], [860, 600], [800, 650], [740, 700], [700, 760], [640, 820], [600, 900], [560, 960], [520, 990], [490, 940], [520, 880], [500, 840], [450, 800],
  [440, 740], [400, 690], [350, 650], [360, 580], [300, 540], [240, 520], [180, 470], [100, 450], [40, 420], [20, 360], [60, 300], [100, 250], [160, 230], [200, 160], [260, 130]];
export const MATOGROSSO = [[300, 380], [360, 360], [430, 370], [500, 390], [540, 430], [560, 470], [550, 530], [560, 580], [520, 620], [450, 640], [400, 630], [370, 590], [330, 560], [300, 520], [280, 470], [270, 420]];
export function mapa(c, cx, cy, s, { realce = 0, corPais = '#7cc36a', corMT = '#f2a33a', outros = true, brilho = 0 } = {}) {
  c.save(); c.translate(cx - 500 * s, cy - 500 * s); c.scale(s, s);
  suave(c, BRASIL, true, 0.35); c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 30 / s; c.shadowOffsetY = 14 / s; c.fillStyle = corPais; c.fill(); c.restore(); F(c, null, 6 / s * s * 1.2);
  if (outros) { c.save(); suave(c, BRASIL, true, 0.35); c.clip(); c.strokeStyle = 'rgba(30,60,20,.35)'; c.lineWidth = 4;
    const div = [[[300, 380], [250, 300], [200, 160]], [[430, 370], [470, 250], [430, 80]], [[540, 430], [650, 380], [800, 200]], [[560, 470], [700, 450], [900, 430]], [[560, 580], [680, 600], [860, 600]], [[450, 640], [470, 720], [450, 800]], [[300, 520], [200, 480]], [[700, 450], [720, 300]], [[680, 600], [740, 700]]];
    for (const l of div) { suave(c, l, false, 0.4); c.stroke(); } c.restore(); }
  if (realce > 0) {
    c.save(); const k = 1 + 0.06 * Math.sin(realce * Math.PI) ; c.translate(415, 500); c.scale(k, k); c.translate(-415, -500);
    suave(c, MATOGROSSO, true, 0.4); c.fillStyle = mix(corPais, corMT, clamp(realce)); c.fill(); F(c, null, 6);
    if (brilho > 0) { c.globalAlpha = brilho; c.lineWidth = 14; c.strokeStyle = '#fff3a0'; c.stroke(); }
    c.restore();
  }
  c.restore();
}
export const centroMT = (cx, cy, s) => ({ x: cx + (415 - 500) * s, y: cy + (500 - 500) * s });
export function pino(c, x, y, s = 1, cor = '#e23b3b') {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-30, -40, -42, -70, -42, -88); c.arc(0, -88, 42, Math.PI, 0); c.bezierCurveTo(42, -70, 30, -40, 0, 0); c.closePath(); F(c, cor, 6);
  circulo(c, 0, -88, 16); F(c, '#fff', 5); c.restore();
}
