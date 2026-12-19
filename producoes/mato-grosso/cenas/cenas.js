// Decupagem animada — cada cena desenha o quadro inteiro no instante t (determinístico).
// Tempos tirados dos tempos de palavra da narração original (audio/narracao.palavras.json).
import { W, H, TINTA, LW, F, rr, elipse, circulo, poli, suave, grad, gradR, rng, ruido, lerp, clamp, prog, smooth, easeOut, easeIn, easeInOut, back, mola, chaves, mix, piscada, textoC, etiqueta, sombraChao } from './util.js';
import { PERS, desenhar, geo, poseCaminhada } from './personagem.js';
import { criarPassos, passosRegulares } from '/lib/web/locomocao.js';
import * as S from './cenarios.js';
import * as A from './ambiente.js';
const { m, camada, camChao, yChao, yHoriz, faixaChao, linhaChao } = S;
const { davi, mae, pai } = PERS;

// ---------------- auxiliares ----------------
const sem = { Davi: 3, Ana: 7, 'José': 11 };
/** desenha personagem com piscadas automáticas e respiração */
// luz da cena atual: dir = lado para onde a sombra projetada se alonga (−1/+1), a = opacidade
let LUZ = null;
const luzCena = (dir, a = 0.2) => { LUZ = dir ? { dir, a } : null; };
function ator(c, d, pose, t) {
  const sd = sem[d.nome], ps = { piscar: piscada(t, sd), t, ...pose };
  // vida: micro-movimentos de cabeça e balanço de peso quando parado (determinísticos)
  ps.cabecaRot = (ps.cabecaRot || 0) + ruido(t * 0.55, sd) * 0.035 + ruido(t * 1.7, sd + 9) * 0.008;
  if (!ps.pernas) ps.corpoRot = (ps.corpoRot || 0) + ruido(t * 0.35, sd + 4) * 0.014;
  if (LUZ && pose.sombra !== false) { const bx = (ps.pernas ? ps.pernas.q.x : 0) * (ps.s || 1); c.save(); c.translate(ps.x + bx, ps.chao ?? ps.y); A.sombraProj(c, 0, d.alturaM * S.MUNDO.pxPorMetro * (ps.s || 1), LUZ.dir, LUZ.a); c.restore(); }
  return desenhar(c, d, ps);
}
/** caminhada pronta: passos travados no chão + pose */
export const CAMINHADAS = [];
function caminhada(d, { x0, L, T, t0, frente = 1, de = -3, ate = 30, elev, nome }) {
  const g = geo(d);
  const passos = passosRegulares({ inicio: x0, comprimento: L, periodo: T, t0, de, ate, pes: ['N', 'F'], frente });
  const pes = criarPassos(passos, g.peGeo, { balanco: T * 0.78, saida: T * 0.28, angSaida: 0.5, elevacao: elev ?? g.pe * 0.9, frente });
  const cfg = { x0, L, T, t0, frente, baixa: d.tipo === 'crianca' ? 8 : 10, amp: 3 };
  const pose = t => poseCaminhada(d, pes, t, cfg);
  const w = { d, pes, pose, cfg, nome };
  CAMINHADAS.push(w); return w;
}
function interrog(c, x, y, k, tam = 120, cor = '#ffd43b') { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(mola(k * 2), mola(k * 2)); c.rotate(Math.sin(k * 6) * 0.08); textoC(c, '?', 0, 0, { tam, cor, lw: 12, borda: TINTA }); c.restore(); }
function pop(k) { return k <= 0 ? 0 : mola(k * 2.2, 2.2, 5); }
/** etiqueta com pop no instante t0 (tela) */
function etqPop(c, t, t0, s, x, y, o = {}) { const k = pop(t - t0); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); etiqueta(c, s, 0, 0, o); c.restore(); }
function vinhetaCor(c, cor, a) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
function poeira(c, t, seed, n, cor = 'rgba(255,240,200,', vy = -12) {
  const R = rng(seed); for (let i = 0; i < n; i++) { const x = (R() * W + Math.sin(t * 0.6 + i) * 30), y = ((R() * H + t * vy * (0.5 + R())) % H + H) % H, r = 1.5 + R() * 3;
    circulo(c, x, y, r); c.fillStyle = cor + (0.2 + R() * 0.4) + ')'; c.fill(); }
}
function ondasCalor(c, t, y0, y1, a = 0.25) {
  c.save(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const x = 60 + i * 105, yy = y1 - ((t * 120 + i * 77) % (y1 - y0));
    c.beginPath(); for (let k = 0; k < 6; k++) { const px = x + Math.sin(k * 1.3 + t * 4 + i) * 14, py = yy - k * 24; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore();
}
function cifrao(c, t, t0, x, y) { const R = rng(41); for (let i = 0; i < 9; i++) { const k = t - t0 - i * 0.07; if (k <= 0) continue;
  const a = R() * Math.PI * 2, d = 60 + k * 260, al = clamp(1 - k / 1.2); if (al <= 0) continue;
  c.save(); c.globalAlpha = al; textoC(c, i % 3 ? '$' : 'R$', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - k * 120, { tam: 64 + (i % 3) * 14, cor: '#ffd43b', lw: 8, borda: '#5a3d00' }); c.restore(); } }
/** chão simples: grama/terra com bandas de profundidade */
function solo(c, cam, cores) { const yh = yHoriz(cam); c.fillStyle = grad(c, 0, yh, 0, H, cores.map((col, i) => [i / (cores.length - 1), col])); c.fillRect(0, yh, W, H - yh); }

// =====================================================================================
// CENAS
// =====================================================================================
export const CENAS = [];
const FUMO = (() => { const k = document.createElement('canvas'); k.width = 270; k.height = 480; return k; })();
const cena = (id, ini, fim, draw, trans = 'corte') => CENAS.push({ id, ini, fim, draw, trans });

// 01 — Gancho: o mapa do Brasil e Mato Grosso ------------------------------------------
cena('01-mapa', 0, 2.42, (c, t, lt) => {
  luzCena(null);
  c.fillStyle = gradR(c, W / 2, 820, 50, 1300, [[0, '#1f5a7a'], [0.6, '#123a55'], [1, '#081a2a']]); c.fillRect(0, 0, W, H);
  // oceano: ondulações finas e grade de coordenadas (carta náutica)
  c.save(); c.strokeStyle = 'rgba(160,210,240,.07)'; c.lineWidth = 2;
  for (let y = 40; y < H; y += 46) { c.beginPath(); for (let x = -20; x <= W + 20; x += 30) { const yy = y + Math.sin(x * 0.02 + t * 1.2 + y) * 5; x < 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  c.strokeStyle = 'rgba(200,230,255,.08)'; c.setLineDash([10, 12]); for (let x = 60; x < W; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 100; y < H; y += 160) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.setLineDash([]); c.restore();
  // rosa dos ventos
  c.save(); c.translate(150, 1600); c.rotate(Math.sin(t * 0.8) * 0.05); c.globalAlpha = 0.55;
  circulo(c, 0, 0, 74); c.strokeStyle = 'rgba(220,240,255,.6)'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); poli(c, [[0, -92], [14, -14], [0, 0], [-14, -14]]); c.fillStyle = i % 2 ? 'rgba(220,240,255,.75)' : 'rgba(255,212,59,.85)'; c.fill(); }
  c.restore();
  // raios girando
  c.save(); c.translate(W / 2, 860); c.rotate(t * 0.15); c.fillStyle = 'rgba(255,255,255,.04)';
  for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -120); c.lineTo(1400, 120); c.fill(); } c.restore();
  const z = chaves(t, [[0, 0.82], [1.2, 0.98], [1.5, 1.0], [2.42, 1.55]], easeInOut);
  const mt = S.centroMT(W / 2, 860, 0.95);
  const fx = lerp(W / 2, mt.x, prog(t, 1.5, 2.42) * 0.9), fy = lerp(860, mt.y, prog(t, 1.5, 2.42) * 0.9);
  c.save(); c.translate(W / 2, 860); c.scale(z, z); c.translate(-fx, -fy);
  const realce = easeOut(prog(t, 1.26, 1.6));
  S.mapa(c, W / 2, 860, 0.95, { realce, brilho: realce * (0.5 + 0.5 * Math.sin(t * 8)) * 0.6 });
  mapaDetalhe(c, W / 2, 860, 0.95, t);
  // pino cai com squash
  if (t > 1.1) { const k = prog(t, 1.1, 1.42), y = lerp(-700, 0, easeIn(k)), sq = t < 1.42 ? 1.15 : 1 - 0.25 * Math.exp(-(t - 1.42) * 9) * Math.cos((t - 1.42) * 30);
    c.save(); c.translate(mt.x, mt.y + y); c.scale(1 / Math.sqrt(sq), sq); S.pino(c, 0, 0, 1.0); c.restore();
    if (t > 1.42) { const k2 = prog(t, 1.42, 1.9); c.save(); c.globalAlpha = 1 - k2; c.strokeStyle = '#fff3a0'; c.lineWidth = 8; elipse(c, mt.x, mt.y, 40 + k2 * 220, 12 + k2 * 70); c.stroke(); c.restore(); } }
  c.restore();
  etqPop(c, t, 1.5, 'MATO GROSSO', W / 2, 380, { tam: 82, cor: '#ffd43b', fundo: '#1d1a2b', acento: '#ffd43b' });
  poeira(c, t, 5, 40, 'rgba(200,230,255,', -20);
  A.luz(c, { x: W / 2, y: 820, cor: '150,210,255', forca: 0.18, raio: 900, chao: 0.2, topo: 0.25 });
});
/** rios principais e relevo sutil sobre o mapa (mesmas coordenadas normalizadas de S.mapa) */
function mapaDetalhe(c, cx, cy, s, t) {
  c.save(); c.translate(cx - 500 * s, cy - 500 * s); c.scale(s, s);
  suave(c, S.BRASIL, true, 0.35); c.clip();
  c.fillStyle = 'rgba(255,255,255,.08)'; elipse(c, 380, 260, 260, 150, -0.3); c.fill();
  c.fillStyle = 'rgba(0,40,0,.08)'; elipse(c, 700, 760, 260, 180, 0.4); c.fill();
  const rios = [[[60, 300], [200, 280], [330, 250], [470, 240], [600, 210], [720, 200]], [[430, 370], [440, 300], [470, 250]], [[480, 640], [500, 720], [470, 800], [500, 880]], [[700, 400], [690, 520], [640, 640]]];
  c.lineCap = 'round'; for (const r of rios) { suave(c, r, false, 0.5); c.strokeStyle = 'rgba(40,120,190,.55)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(160,220,255,.5)'; c.lineWidth = 2.5; c.stroke(); }
  c.restore();
}

// 02 — "como seria a sua vida?" — Davi na estrada de entrada do estado -------------------
cena('02-estrada', 2.42, 4.1, (c, t, lt) => {
  const cam = camChao(0, 1345, chaves(lt, [[0, 1.12], [1.7, 1.24]]));
  luzCena(-1, 0.22);
  S.ceu(c, S.CEU.dia); S.sol(c, 860, 330, 70, t); S.nuvens(c, t, 3, 4, 200, 600, 14);
  camada(c, cam, 400, () => S.morros(c, -3000, 3000, 0, 900, '#7fae8a', 4));
  A.nevoa(c, yChao(cam, 400) - 260, yChao(cam, 400) + 40, '220,240,250', 0.45);
  camada(c, cam, 120, () => { S.morros(c, -2000, 2000, 0, 500, '#7fbf62', 7, 1.6); for (let i = -8; i < 9; i++) S.arvore(c, i * 260 + (i % 3) * 40, 160 + (i % 2) * 50, '#4f9a45', t, i + 300); });
  A.nevoa(c, yChao(cam, 120) - 120, yChao(cam, 120) + 30, '230,245,250', 0.3);
  solo(c, cam, ['#a9c45a', '#8fb24a', '#7aa03e']);
  A.tufos(c, cam, 1, 60, 90, { seed: 22, cor: '#6f9a3a', t, alt: 50 });
  // estrada em perspectiva até o horizonte
  const yh = yHoriz(cam); c.fillStyle = '#4b4b55'; poli(c, [[W / 2 - 10, yh], [W / 2 + 10, yh], [W + 500, H], [-500, H]]); c.fill();
  c.fillStyle = '#f5d742'; for (let i = 0; i < 10; i++) { const a = Math.pow((i + (lt * 0.5 % 1)) / 10, 2.2), b = Math.pow((i + 0.45 + (lt * 0.5 % 1)) / 10, 2.2);
    const y0 = lerp(yh, H, a), y1 = lerp(yh, H, b), w0 = lerp(2, 40, a), w1 = lerp(2, 40, b); poli(c, [[W / 2 - w0 / 2, y0], [W / 2 + w0 / 2, y0], [W / 2 + w1 / 2, y1], [W / 2 - w1 / 2, y1]]); c.fill(); }
  camada(c, cam, 30, () => { S.arvoreCerrado(c, -1300, 900, 3); S.arvoreCerrado(c, 1500, 1000, 4); S.capim(c, -2500, 2500, 0, 60, '#c9b45a', 2, t);
    A.cercaArame(c, -m(30), -m(2.5), m(1.3), '#8a5a32', m(2.4)); A.cercaArame(c, m(3), m(30), m(1.3), '#8a5a32', m(2.4)); A.redeEletrica(c, [-m(52), -m(38), -m(24)], m(9), { t }); });
  A.passaros(c, t, { seed: 4, n: 5, x: 120, y: 520, vel: 70, esc: 0.9 });
  camada(c, cam, 4, () => { S.placa(c, -m(1.0), -m(3.2), 'MATO GROSSO', { w: m(1.9), h: m(0.7), haste: m(3.2) - m(0.7) / 2, tam: 100 }); });
  camada(c, cam, 0, () => {
    const olhar = lt < 0.5 ? { x: -0.85, y: 0 } : lt < 0.95 ? { x: 0.85, y: 0 } : { x: 0.15, y: -0.3 };
    const virar = lt < 0.5 ? -0.5 : lt < 0.95 ? 0.5 : 0;
    const coc = prog(lt, 0.85, 1.05);
    ator(c, davi, { x: m(0.7), y: 0, olhar, virar: chaves(lt, [[0, -0.5], [0.45, -0.5], [0.6, 0.5], [0.9, 0.5], [1.05, 0]]),
      cabecaRot: chaves(lt, [[0, -0.05], [0.5, -0.05], [0.65, 0.06], [1, 0.06], [1.2, 0.1]]),
      bracos: { D: coc > 0 ? { alvo: { x: lerp(60, 70, coc), y: lerp(-150, -390 + Math.sin(lt * 25) * 6, easeOut(coc)) } } : { a: 0.12, b: 0.1 }, E: { a: 0.18, b: 0.2 } },
      expr: { sob: coc > 0.5 ? 0.7 : 0.1, boca: coc > 0.5 ? 'ondulada' : 'neutra', sobY: 0.05 } }, t);
    interrog(c, m(0.7) + 120, -470, prog(lt, 0.92, 1.4), 150);
  });
  A.luz(c, { x: 860, y: 330, forca: 0.3, raio: 800, chao: 0.16 });
});

// 03 — calor intenso: caminhada na rua sob sol forte -------------------------------------
const W03 = caminhada(davi, { x0: -380, L: 76, T: 0.42, t0: 4.1, nome: '03-davi' });
cena('03-calor', 4.1, 8.55, (c, t, lt) => {
  const w = W03.pose(t), kx = w.qx;
  const cam = camChao(kx * 0.9 + 60, 1345, chaves(lt, [[0, 1.2], [3, 1.26], [4.45, 1.36]]));
  luzCena(-1, 0.26);
  const solX = 820 - (cam.x * 0.02);
  S.ceu(c, S.CEU.quente); S.sol(c, solX, 300, 120 + 6 * Math.sin(t * 3), t, '#fff8c8', 'rgba(255,200,90,');
  A.raios(c, solX, 300, t, { cor: '255,230,160', a: 0.1, n: 8, ang0: Math.PI * 0.62, leque: 1.5 });
  camada(c, cam, 200, () => S.morros(c, -4000, 4000, 0, 700, '#d6a15a', 2));
  camada(c, cam, 20, () => { for (let i = -3; i < 6; i++) S.predio(c, i * 1200 - 300, 700, 1500 + (i % 3) * 500, ['#e7a86b', '#d88f5b', '#efc27e'][(i + 3) % 3], '#ffe3a8', false, i + 9); });
  A.nevoa(c, yChao(cam, 20) - 500, yChao(cam, 20) + 20, '255,225,170', 0.4);
  // casas, árvores, quintal e calçada
  camada(c, cam, 6, () => { for (let i = -2; i < 4; i++) { S.casa(c, i * 9.5 + 2, 7.5, 3.3, { cor: ['#f2d49b', '#f6b7a0', '#bfe3c0', '#f7e0a3'][(i + 2) % 4], seed: i + 5 });
    A.cerquinha(c, m(i * 9.5 + 2 - 3.75), m(i * 9.5 + 2 - 1.2), m(1.0)); S.arvore(c, m(i * 9.5 - 3), m(5.5), '#4a9a42', t, i); } });
  faixaChao(c, cam, 1.2, 6, '#cdb994'); A.tufos(c, cam, 1.4, 5.5, 50, { seed: 31, cor: '#8a9a4a', t, alt: 34 });
  A.calcada(c, cam, -0.9, 1.2, '#e6d6b6', { passo: 0.9, seed: 3 });
  camada(c, cam, 2.2, () => { A.carro(c, m(5.5), '#3f7fbf', 0, -1); A.lixeira(c, m(1.6)); A.vaso(c, -m(2.2), { cor: '#c4573b' }); A.vaso(c, m(9.2), { cor: '#e8b21c', planta: '#4a9a42' }); });
  A.asfalto(c, cam, -6, -0.9, { seed: 13 });
  ondasCalor(c, t, yHoriz(cam) + 100, H, 0.22);
  camada(c, cam, 0, () => {
    const lim = prog(lt, 2.2, 2.7) * (1 - prog(lt, 3.3, 3.6)), aba = prog(lt, 3.5, 3.7);
    let D = { a: 0.38 * w.swing, b: 0.25 };
    if (lim > 0) D = { alvo: { x: lerp(40, 20 + Math.sin(lt * 14) * 18, lim), y: lerp(-130, -385, easeOut(lim)) } };
    else if (aba > 0) D = { alvo: { x: 95, y: -330 + Math.sin(lt * 22) * 26 } };
    ator(c, davi, { x: 0, y: 0, frente: 1, pernas: w.pernas, bracos: { E: { a: -0.38 * w.swing, b: 0.25 }, D }, cabecaRot: Math.sin(t * 3) * 0.03,
      olhar: lt < 1.6 ? { x: 0.3, y: -0.5 } : { x: 0.5, y: 0.1 }, expr: { sob: 0.65, boca: lt > 1.4 ? 'aberta' : 'ondulada', bocaA: 0.6, suor: 1, corado: 1, palpebra: 0.25 } }, t);
  });
  camada(c, cam, -2.5, () => { A.redeEletrica(c, [m(-7), m(1), m(9), m(17)], m(9), { t }); });
  A.luz(c, { x: solX, y: 300, cor: '255,220,150', forca: 0.42, raio: 1000, tom: '#ffb060', tomA: 0.08, chao: 0.2 });
  // termômetro de rua (indicador gráfico)
  const tv = Math.round(chaves(lt, [[0.3, 30], [3.4, 36]]));
  etqPop(c, t, 4.5, `🌡 ${tv}°C`.replace('🌡 ', ''), 870, 330, { tam: 78, cor: '#ff6b3d', fundo: '#1d1a2b', acento: '#ff6b3d' });
});

// 04 — Cuiabá e os 40 graus -------------------------------------------------------------
cena('04-cuiaba', 8.55, 14.0, (c, t, lt) => {
  const temp = t < 10.3 ? 34 : t < 12.64 ? Math.min(39, 34 + Math.floor((t - 10.3) / 0.45)) : t < 13.35 ? 40 : 41;
  const zoomDisp = prog(t, 11.55, 12.5), tilt = chaves(lt, [[0, -700], [1.6, 0]]);
  const cam = camChao(0, 1345, 1);
  cam.y += tilt; cam.z = lerp(1.08, 2.3, easeInOut(zoomDisp)) * (1 - prog(t, 13.4, 14) * 0.25 * (1 - zoomDisp) );
  if (zoomDisp > 0) { cam.x = lerp(0, m(-2.6), easeInOut(zoomDisp)); cam.y = lerp(cam.y, -m(2.9) - 0, easeInOut(zoomDisp)); }
  luzCena(-1, 0.26);
  const sy4 = 260 - tilt * 0.3;
  S.ceu(c, S.CEU.quente); S.sol(c, 780, sy4, 130, t, '#fff8c8', 'rgba(255,190,80,');
  A.raios(c, 780, sy4, t, { cor: '255,225,150', a: 0.09, n: 8, ang0: Math.PI * 0.6, leque: 1.6, seed: 4 });
  camada(c, cam, 60, () => { for (let i = -4; i < 5; i++) S.predio(c, i * 1100, 850, 2600 + (i % 2) * 1200, ['#d9a073', '#c98e66', '#e6b98a'][(i + 4) % 3], '#ffe7b8', false, i + 30); });
  A.nevoa(c, yChao(cam, 60) - 700, yChao(cam, 60) + 40, '255,215,160', 0.45);
  camada(c, cam, 18, () => { for (let i = -3; i < 4; i++) { const px = i * 1000 - 200; S.predio(c, px, 760, 1700 + (i % 3) * 400, ['#f0b97a', '#e79d6a', '#f6cf8f'][(i + 3) % 3], '#bfe6f7', false, i + 50);
      A.toldo(c, px + 40, -m(3.2), 680, 70, i % 2 ? ['#2e7d4f', '#ffffff'] : ['#e23b3b', '#ffffff']); }
    for (let i = -4; i < 5; i++) S.palmeira(c, i * 1000 + 300, m(7.5), t, i + 200);
    S.placa(c, 0, -m(6.8), 'CUIABÁ', { w: m(4.2), h: m(1.3), cor: '#2e7d4f', tam: 230, haste: m(6.8) - m(0.65) }); });
  faixaChao(c, cam, 2, 18, '#cdb894');
  A.asfalto(c, cam, 7, 15, { cor: '#6a6670', dFaixa: 11, seed: 23 });
  camada(c, cam, 12.5, () => { A.carro(c, m(-12) + (t - 8.55) * m(3.2), '#e8eef4', (t - 8.55) * 9, 1); });
  camada(c, cam, 9.5, () => { A.carro(c, m(16) - (t - 8.55) * m(2.6), '#c23b2e', -(t - 8.55) * 8, -1); });
  A.calcada(c, cam, 2, 7, '#d8c6a2', { passo: 1.0, seed: 25 });
  A.calcada(c, cam, -0.6, 2, '#e3d2b0', { passo: 0.8, seed: 8 });
  camada(c, cam, 1.4, () => { A.banco(c, m(4.6)); A.lixeira(c, m(6.3), '#e8b21c'); A.vaso(c, -m(5.4), { cor: '#8a7a6a', planta: '#3f8f3f', h: 1.3 }); });
  A.asfalto(c, cam, -8, -0.6, { seed: 21 });
  { const y0 = yChao(cam, -1.2), y1 = yChao(cam, -4.2); c.save(); c.fillStyle = 'rgba(245,245,245,.85)';
    for (let k = -6; k <= 6; k++) { const a0 = A.pc(cam, m(k * 0.9 - 9), -1.2), a1 = A.pc(cam, m(k * 0.9 - 9), -4.2), b0 = A.pc(cam, m(k * 0.9 - 8.55), -1.2), b1 = A.pc(cam, m(k * 0.9 - 8.55), -4.2); poli(c, [[a1.x, y1], [b1.x, y1], [b0.x, y0], [a0.x, y0]]); c.fill(); } c.restore(); }
  ondasCalor(c, t, yHoriz(cam) + 50, H, 0.25);
  camada(c, cam, 0.5, () => {   // termômetro digital de rua
    const x = m(-2.6), y = -m(2.9); rr(c, x - 12, y, 24, m(2.9), 4); F(c, '#5a5f6e');
    rr(c, x - m(1.1), y - m(0.55), m(2.2), m(1.1), 18); F(c, '#20222b');
    const alerta = t > 12.64, pis = alerta && Math.sin(t * 18) > 0;
    textoC(c, `${temp}°C`, x, y, { tam: 230, cor: alerta ? (pis ? '#ffffff' : '#ff3b2e') : '#ffb13b', lw: 0, sombra: false });
    if (t > 13.35) { const k = pop(t - 13.35); c.save(); c.translate(x + m(1.05), y - m(0.6)); c.scale(k, k); etiqueta(c, 'MAIS DE 40!', 0, 0, { tam: 56, fundo: '#e23b3b', cor: '#fff' }); c.restore(); }
  });
  camada(c, cam, 0, () => {
    const derr = prog(lt, 0, 5.4);
    ator(c, davi, { x: m(0.9), y: 0, bracos: { D: { a: 0.55, b: 1.55 }, E: { a: 0.25, b: 0.15 } }, props: { D: (c2, g) => picole(c2, derr, t) },
      olhar: zoomDisp > 0 || t > 12.6 ? { x: -0.9, y: -0.6 } : { x: 0.2, y: 0.2 }, virar: t > 11.2 ? -0.4 : 0,
      expr: { sob: 0.7, boca: t > 12.64 ? 'o' : 'ondulada', bocaA: 1.2, suor: 1, corado: 1, palpebra: t > 12.64 ? 0 : 0.35, olhoS: t > 12.64 ? 1.12 : 1 } }, t);
  });
  A.luz(c, { x: 780, y: sy4, cor: '255,220,150', forca: 0.4, raio: 1000, tom: '#ff9a40', tomA: 0.08 + prog(t, 10.3, 13.3) * 0.06, chao: 0.18 });
  if (t > 12.64) vinhetaCor(c, '#ff3b1e', 0.18 * Math.exp(-(t - 12.64) * 2));
});
function picole(c, derr, t) {
  c.save(); c.rotate(-0.25);
  rr(c, -5, -18, 10, 40, 3); F(c, '#e9cf9a', 3);
  const h = 70 * (1 - derr * 0.45);
  rr(c, -22, -18 - h, 44, h, 16); F(c, '#ff7aa8', 4);
  for (let i = 0; i < 3; i++) { const k = ((t * 0.9 + i * 0.33) % 1); circulo(c, -14 + i * 12, -12 + k * 120, 6 * (1 - k * 0.4)); c.fillStyle = '#ff7aa8'; c.fill(); }
  c.restore();
}

// 05 — terceiro maior estado ------------------------------------------------------------
cena('05-terceiro', 14.0, 17.4, (c, t, lt) => {
  luzCena(1, 0.18);
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#f3e6cc'], [1, '#e2cfa8']]); c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(160,120,70,.12)'; for (let x = 0; x < W; x += 90) c.fillRect(x, 0, 44, H);
  // lambri inferior, rodapé e piso de tacos em perspectiva
  c.fillStyle = '#c99a62'; c.fillRect(0, 1180, W, 165); c.fillStyle = 'rgba(90,50,20,.18)'; for (let x = 0; x < W; x += 60) c.fillRect(x, 1180, 3, 165); rr(c, -10, 1170, W + 20, 16, 4); F(c, '#a8743e', 3);
  c.fillStyle = grad(c, 0, 1345, 0, H, [[0, '#a8743e'], [1, '#8a5a32']]); c.fillRect(0, 1345, W, H);
  c.strokeStyle = 'rgba(60,30,10,.25)'; c.lineWidth = 3; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 60, 1345); c.lineTo(W / 2 + i * 190, H); c.stroke(); }
  for (let y = 1345, k = 0; y < H; k++, y += 26 + k * 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = '#8a5a32'; c.fillRect(0, 1330, W, 18);
  // feixe de luz da janela (fora do quadro, à esquerda)
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = grad(c, 0, 200, 700, 1600, [[0, 'rgba(255,240,200,.32)'], [1, 'rgba(255,240,200,0)']]);
  poli(c, [[-40, 120], [220, 120], [760, H], [200, H]]); c.fill(); c.restore();
  A.particulas(c, t, { seed: 15, n: 26, cor: '255,245,215', y0: 200, y1: 1600, vy: -6, a: 0.6 });
  const z = chaves(lt, [[0, 1.0], [3.4, 1.06]]);
  c.save(); c.translate(W / 2, 760); c.scale(z, z); c.translate(-W / 2, -760);
  rr(c, 90, 300, W - 180, 860, 26); F(c, '#2b6f8f', 8); rr(c, 115, 325, W - 230, 810, 18); F(c, '#bfe6f7', 4);
  const real = 0.6 + 0.4 * Math.sin(t * 4);
  S.mapa(c, W / 2 + 40, 740, 0.72, { realce: 1, brilho: t > 16.66 ? real * 0.8 : 0 });
  const mt = S.centroMT(W / 2 + 40, 740, 0.72);
  { const k = pop(t - 14.98); if (k > 0) { c.save(); c.translate(mt.x, mt.y - 10); c.scale(k, k); circulo(c, 0, 0, 84); F(c, '#ffd43b', 7); circulo(c, 0, 0, 66); c.strokeStyle = '#b8860b'; c.lineWidth = 4; c.stroke();
    textoC(c, '3º', 0, 6, { tam: 96, cor: TINTA, lw: 0, sombra: false }); c.restore(); } }
  c.restore();
  const cam = camChao(0, 1345, 1.2);
  // estante com globo e livros, vaso de planta
  camada(c, cam, 0.6, () => { const x = m(1.3); rr(c, x - m(0.55), -m(0.95), m(1.1), m(0.95), 6); F(c, '#a8743e'); rr(c, x - m(0.5), -m(0.48), m(1.0), 12, 3); F(c, '#8a5a32', 3);
    ['#e23b3b', '#3fa7d6', '#f2c23a', '#2e7d4f', '#8a5aa8'].forEach((col, i) => { rr(c, x - m(0.45) + i * 28, -m(0.46) + (i % 2) * 6, 24, m(0.4) - (i % 2) * 6, 3); F(c, col, 3); });
    rr(c, x - 18, -m(0.95) - 30, 36, 30, 4); F(c, '#6a4a2a', 3); circulo(c, x, -m(0.95) - 30 - 62, 60); F(c, '#5fb6ec');
    c.save(); circulo(c, x, -m(0.95) - 92, 60); c.clip(); c.translate(x - 60 + ((t * 20) % 120), -m(0.95) - 92); for (const dx of [-120, 0]) { suave(c, [[dx + 20, -30], [dx + 60, -40], [dx + 80, 0], [dx + 50, 40], [dx + 30, 10]], true, 0.6); c.fillStyle = '#7cc36a'; c.fill(); } c.restore();
    circulo(c, x, -m(0.95) - 92, 60); F(c, null); c.beginPath(); c.arc(x, -m(0.95) - 92, 72, -2.2, 0.9); c.lineWidth = 6; c.strokeStyle = '#c9a040'; c.stroke();
    A.vaso(c, m(0.25), { cor: '#e8b21c', planta: '#3f8f3f', h: 1.5 }); });
  A.luz(c, { x: 80, y: 200, cor: '255,240,200', forca: 0.22, raio: 1100, chao: 0.22, topo: 0.12 });
  etqPop(c, t, 15.64, 'MAIOR ESTADO', W / 2, 230, { tam: 74, cor: '#ffd43b', fundo: '#1d1a2b', acento: '#ffd43b' });
  camada(c, cam, 0, () => {
    const ap = prog(lt, 0.7, 1.1);
    ator(c, davi, { x: -m(1.05), y: 0, virar: 0.4, olhar: { x: 0.8, y: -0.7 }, bracos: { D: { alvo: { x: lerp(40, 110, ap), y: lerp(-150, -380, easeOut(ap)) } }, E: { a: 0.2, b: 0.6 } },
      props: { D: c2 => { c2.save(); c2.rotate(lerp(-0.2, 0.75, ap)); rr(c2, -4, -230, 8, 250, 4); F(c2, '#8a5a32', 3); circulo(c2, 0, -232, 8); F(c2, '#e23b3b', 3); c2.restore(); } },
      expr: { boca: lt > 1.2 ? 'risada' : 'sorriso', sobY: 0.1 } }, t);
  });
});

// 06 — Amazônia, Cerrado e Pantanal --------------------------------------------------------
cena('06-biomas', 17.4, 22.2, (c, t, lt) => {
  // mundo plano largo: Amazônia [−600,1200] Cerrado [1200,2400] Pantanal [2400,4200]
  const cx = chaves(t, [[17.4, 600], [18.6, 600], [19.4, 1800], [20.2, 1800], [20.45, 3000], [21.2, 3000], [21.9, 1800]], easeInOut);
  const z = chaves(t, [[17.4, 1.05], [21.2, 1.05], [21.9, 0.3]], easeInOut);
  const cy = chaves(t, [[21.2, -380], [21.9, -150]]);
  luzCena(null);
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#4aa8e0'], [0.55, '#bfe8f7'], [1, '#e9f6ee']]); c.fillRect(0, 0, W, H);
  S.sol(c, 860, 260, 70, t);
  // serras distantes com perspectiva aérea (paralaxe 0,5)
  c.save(); c.translate(W / 2, 1150); c.scale(z, z); c.translate(-cx * 0.5, -cy);
  S.morros(c, -1500, 4500, -200, 380, '#9cc6c8', 91); c.restore();
  A.nevoa(c, 1150 - (cy + 650) * z, 1150 - (cy - 40) * z, '235,248,250', 0.5);
  c.save(); c.translate(W / 2, 1150); c.scale(z, z); c.translate(-cx, -cy);
  S.nuvem(c, 300 + t * 20, -1250, 1.6); S.nuvem(c, 1900 + t * 15, -1350, 1.9); S.nuvem(c, 3300 + t * 18, -1200, 1.5);
  // chão por zona com transições suaves
  c.fillStyle = grad(c, -600, 0, 4200, 0, [[0, '#2f7a3a'], [0.3, '#3b8a3e'], [0.4, '#c9b45a'], [0.62, '#cfb867'], [0.7, '#6fb3a0'], [1, '#5aa6a6']]); c.fillRect(-2000, 0, 8000, 3000);
  S.morros(c, -700, 1300, 0, 520, '#2d6e35', 3); S.morros(c, 1150, 2450, 0, 300, '#b9a35a', 5); S.morros(c, 2400, 4300, 0, 160, '#7fb08a', 8);
  // Amazônia: floresta densa
  const R = rng(61);
  for (let i = 0; i < 26; i++) { const x = -600 + R() * 1750, h = 520 + R() * 380; S.arvore(c, x, h, ['#2f8a3a', '#3e9b45', '#277a33'][i % 3], t, i); }
  for (let i = 0; i < 6; i++) S.palmeira(c, -500 + i * 300 + R() * 80, 700 + R() * 200, t, i, '#3d8f33');
  // Cerrado
  for (let i = 0; i < 7; i++) S.arvoreCerrado(c, 1260 + i * 170 + R() * 60, 320 + R() * 180, 20 + i, '#8fa83a');
  S.capim(c, 1150, 2450, 0, 90, '#d9be5a', 12, t);
  for (let i = 0; i < 4; i++) { const x = 1350 + i * 280; poli(c, [[x - 40, 0], [x - 18, -120], [x + 8, -150], [x + 30, -90], [x + 44, 0]]); F(c, '#b8743e'); }   // cupinzeiros
  // Pantanal: alagado
  S.agua(c, 2450, 0, 1800, 260, t, '#5fc0cf', '#2f8fa5');
  for (let i = 0; i < 5; i++) S.palmeira(c, 2550 + i * 330, 380 + R() * 150, t, i + 40, '#4a9a3a');
  for (let i = 0; i < 4; i++) S.arbusto(c, 2600 + i * 400, 30, 80, '#4f9a5a');
  S.jacare(c, 3050, 150, 1.2, t);
  // vitórias-régias e garças no alagado
  for (let i = 0; i < 9; i++) { const x = 2500 + i * 190 + (i % 3) * 30, y = 60 + (i % 4) * 45; elipse(c, x, y, 46, 13); F(c, '#4f9a3a', 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y - 4); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); }
  // névoa da floresta e brilho do cerrado
  c.fillStyle = grad(c, 0, -500, 0, 0, [[0, 'rgba(230,250,240,0)'], [1, 'rgba(230,250,240,.35)']]); c.fillRect(-700, -500, 1950, 500);
  S.tuiuiu(c, 2600 + (t - 17.4) * 160, -620, 0.9, t);
  A.passaros(c, t - 17.4, { seed: 61, n: 4, x: -200, y: -980, vel: 90, esc: 1.2, cor: 'rgba(200,40,40,.9)' });
  A.passaros(c, t - 17.4, { seed: 62, n: 6, x: 1500, y: -760, vel: 50, esc: 1.0 });
  c.restore();
  A.raios(c, 860, 260, t, { cor: '255,245,200', a: 0.08, n: 7, ang0: Math.PI * 0.62, leque: 1.4 });
  A.particulas(c, t, { seed: 66, n: 26, cor: '255,250,220', y0: 300, y1: 1500, vy: -5, a: 0.45 });
  A.luz(c, { x: 860, y: 260, forca: 0.22, raio: 900, chao: 0.15 });
  // rótulos (tela), seguem a posição de cada bioma
  const lab = (s, wx, t0, cor) => { const x = W / 2 + (wx - cx) * z, y = z < 0.6 ? 820 : 360; etqPop(c, t, t0, s, x, y, { tam: z < 0.6 ? 52 : 80, cor, fundo: '#1d1a2b', acento: cor }); };
  lab('AMAZÔNIA', 300, 18.64, '#6be36b'); lab('CERRADO', 1800, 19.62, '#ffd43b'); lab('PANTANAL', 3300, 20.48, '#5fe0f0');
  if (t > 21.38) { const k = pop(t - 21.38); c.save(); c.globalAlpha = clamp(k); c.translate(W / 2, 560); c.scale(k, k); etiqueta(c, 'SE ENCONTRAM AQUI', 0, 0, { tam: 66, cor: '#fff', fundo: '#e07b39' }); c.restore(); }
}, 'whip');

// 07 — A família e o trabalho --------------------------------------------------------------
const W07 = caminhada(pai, { x0: m(1.2), L: 118, T: 0.5, t0: 25.55, nome: '07-pai' });
cena('07-familia', 22.2, 27.25, (c, t, lt) => {
  const z = chaves(t, [[22.2, 0.6], [24.3, 0.6], [24.6, 0.98], [27.25, 1.03]], easeInOut);
  const cam = camChao(chaves(t, [[22.2, -m(6)], [24.3, -m(1)], [24.6, 0]], easeInOut), chaves(t, [[22.2, 1300], [24.6, 1345]], easeInOut), z);
  luzCena(-1, 0.22);
  S.ceu(c, S.CEU.dia); S.sol(c, 900, 300, 70, t); S.nuvens(c, t, 8, 5, 150, 650, 10);
  camada(c, cam, 150, () => S.morros(c, -4000, 4000, 0, 700, '#8fbf9a', 11));
  A.nevoa(c, yChao(cam, 150) - 300 * z, yChao(cam, 150) + 20, '230,245,250', 0.4);
  camada(c, cam, 25, () => { for (let i = -4; i < 4; i++) S.casa(c, i * 11 - 3, 8, 3.2 + (i % 2) * 0.6, { cor: ['#f6b7a0', '#bfe3c0', '#f7e0a3', '#c9d4f2'][(i + 4) % 4], telhado: '#b9563b', seed: i });
    poli(c, [[m(14), 0], [m(14), -m(9)], [m(15.5), -m(11)], [m(17), -m(9)], [m(17), 0]]); F(c, '#f2efe6'); rr(c, m(15.3), -m(12.5), m(0.4), m(1.6), 3); F(c, '#d9c8a0'); rr(c, m(14.9), -m(12.1), m(1.2), m(0.35), 3); F(c, '#d9c8a0'); });
  solo(c, cam, ['#9cc25a', '#86b04c']);
  A.tufos(c, cam, 4.5, 24, 60, { seed: 71, cor: '#6f9a3a', t, alt: 44 });
  faixaChao(c, cam, 1.6, 4.5, '#cdb994');
  camada(c, cam, 3, () => { const k = S.casa(c, 0.5, 8.4, 3.4, { cor: '#f2d49b', telhado: '#c4573b', seed: 3 }); S.arvore(c, m(-6), m(5.5), '#3f9a4a', t, 2); S.arvore(c, m(6.5), m(4.8), '#4aa84f', t, 5);
    A.varal(c, m(-9.6), m(-6.8), m(1.9), t); A.bicicleta(c, m(-2.6)); A.vaso(c, m(3.6), { cor: '#c4573b' }); A.vaso(c, m(-1.7), { cor: '#e8b21c' });
    rr(c, -m(4.5), -m(1.6), m(0.2), m(1.6), 2); F(c, '#fff'); });
  camada(c, cam, 1.6, () => { A.cerquinha(c, m(-12), m(-1.3), m(1.0)); A.cerquinha(c, m(0.3), m(12), m(1.0)); });
  A.calcada(c, cam, -0.8, 1.6, '#e3d2b0', { passo: 0.85, seed: 17 });
  A.asfalto(c, cam, -9, -0.8, { cor: '#6a6a74', seed: 27 });
  camada(c, cam, 0, () => {
    const acena = t > 24.6 && t < 25.6, adeus = t > 25.6;
    // mãe
    ator(c, mae, { x: m(-1.4), y: 0, virar: adeus ? 0.5 : 0, olhar: adeus ? { x: 0.9, y: 0 } : { x: 0, y: 0 },
      bracos: { D: acena || adeus ? { a: 2.6 + Math.sin(t * 10) * 0.25, b: -0.3 } : { a: 0.15, b: 0.2 }, E: { a: 0.15, b: 0.2 } }, expr: { boca: 'sorriso', sobY: 0.05 } }, t);
    // Davi
    ator(c, davi, { x: m(-0.45), y: 0, virar: adeus ? 0.5 : 0, olhar: adeus ? { x: 0.9, y: -0.2 } : { x: 0, y: -0.2 },
      bracos: { D: acena || adeus ? { a: 2.7 + Math.sin(t * 12 + 1) * 0.3, b: -0.2 } : { a: 0.12, b: 0.1 }, E: { a: 0.12, b: 0.1 } }, expr: { boca: acena ? 'risada' : 'sorriso' } }, t);
    // pai: em pé, depois sai andando para o trabalho
    if (t < 25.55) ator(c, pai, { x: m(1.2), y: 0, bracos: { E: acena ? { a: 2.5 + Math.sin(t * 9) * 0.2, b: -0.3 } : { a: 0.12, b: 0.1 }, D: { a: 0.12, b: 0.1 } }, expr: { boca: 'sorriso' }, olhar: { x: 0, y: 0 } }, t);
    else { const w = W07.pose(t); ator(c, pai, { x: 0, y: 0, frente: 1, pernas: w.pernas, bracos: { E: { a: -0.35 * w.swing, b: 0.25 }, D: { a: 0.35 * w.swing, b: 0.25 } }, virar: 0.4, olhar: { x: 0.7, y: 0 }, expr: { boca: 'sorriso' } }, t);
    }
  });
  A.passaros(c, t - 22.2, { seed: 77, n: 4, x: 100, y: 480, vel: 45, esc: 0.8 });
  A.luz(c, { x: 900, y: 300, forca: 0.28, raio: 850, chao: 0.16 });
});

// 08 — Agronegócio: soja, milho e algodão -------------------------------------------------
cena('08-lavoura', 27.25, 33.98, (c, t, lt) => {
  const cam = camChao(0, chaves(t, [[27.25, 1345], [29.4, 1345], [30.8, 1560]], easeInOut), chaves(t, [[27.25, 1.2], [29.4, 1.1], [30.8, 0.95]], easeInOut));
  luzCena(-1, 0.22);
  S.ceu(c, S.CEU.dia); S.sol(c, 850, 280, 80, t); S.nuvens(c, t, 21, 5, 160, 600, 12);
  camada(c, cam, 300, () => S.morros(c, -5000, 5000, 0, 400, '#a3c7a0', 3));
  A.nevoa(c, yChao(cam, 300) - 220, yChao(cam, 300) + 30, '235,245,250', 0.5);
  camada(c, cam, 90, () => { S.silo(c, m(-9), m(11), m(4)); S.silo(c, m(-4), m(13), m(4.4)); S.silo(c, m(0.5), m(11), m(4));
    rr(c, m(-14), -m(6), m(4), m(6), 4); F(c, '#c23b2e'); poli(c, [[m(-14.3), -m(6)], [m(-12), -m(8)], [m(-9.7), -m(6)]]); F(c, '#8a2a20'); rr(c, m(-12.6), -m(3.5), m(1.2), m(3.5), 3); F(c, '#f4efe4');
    for (let i = 0; i < 9; i++) S.arvore(c, m(8 + i * 5), m(9), '#3f9a4a', t, i); });
  S.lavoura(c, cam, -9, 600, '#5aa83a', '#8cc860');
  camada(c, cam, 40, () => { const tx = m(-14) + (t - 27.25) * m(1.3); S.trator(c, tx, t * 5);
    const R = rng(8); for (let i = 0; i < 18; i++) { const k = ((t * 0.6 + R()) % 1); circulo(c, tx - m(1.8) - k * m(3), -m(0.4) - k * m(1.4) * R(), 20 + k * 60); c.fillStyle = `rgba(200,170,110,${0.32 * (1 - k)})`; c.fill(); } });
  A.passaros(c, t - 27.25, { seed: 81, n: 6, x: 80, y: 560, vel: 55, esc: 0.8 });
  camada(c, cam, 0, () => {
    const gesto = prog(t, 27.3, 27.9), olha = t > 30.8;
    ator(c, pai, { x: m(-0.4), y: 0, virar: -0.3 + gesto * 0.2, olhar: olha ? { x: 0.2, y: -0.8 } : { x: 0.6, y: -0.1 },
      bracos: { D: { a: lerp(0.15, 1.75, easeOut(gesto)) + Math.sin(t * 2) * 0.05, b: lerp(0.1, -0.3, gesto) }, E: { a: 0.2, b: 1.6 } }, expr: { boca: 'sorriso', sobY: 0.05 } }, t);
  });
  camada(c, cam, -1.2, () => { for (let i = -8; i <= 8; i++) S.pesSoja(c, m(i * 0.55), 0, 1.6, t, i); });
  A.particulas(c, t, { seed: 88, n: 22, cor: '255,250,210', y0: 600, y1: 1500, vy: -6, a: 0.45 });
  A.luz(c, { x: 850, y: 280, forca: 0.3, raio: 900, chao: 0.16 });
  // três cartões
  const card = (t0, x, nome, desenhar) => { const k = pop(t - t0); if (k <= 0) return; c.save(); c.translate(x, 470); c.scale(k, k);
    circulo(c, 0, 0, 128); F(c, '#fff8e8', 7); c.save(); circulo(c, 0, 0, 120); c.clip(); c.fillStyle = '#ffe9b8'; c.fillRect(-130, 40, 260, 100); desenhar(c); c.restore();
    etiqueta(c, nome, 0, 150, { tam: 52, cor: '#ffd43b', fundo: '#1d1a2b' }); c.restore(); };
  card(31.14, 190, 'SOJA', c => { for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.5 + i * 0.5); elipse(c, 0, -30, 24, 62); F(c, '#8bbf3c', 5); for (let k = 0; k < 3; k++) { circulo(c, 0, -62 + k * 30, 12); F(c, '#c8e07a', 3); } c.restore(); } });
  card(31.9, 540, 'MILHO', c => { c.save(); c.rotate(0.35); elipse(c, 0, 0, 40, 92); F(c, '#f7c531', 5); c.strokeStyle = '#c99a14'; c.lineWidth = 3;
    for (let y = -80; y < 80; y += 16) { c.beginPath(); c.moveTo(-36, y); c.lineTo(36, y); c.stroke(); } for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(s * 70, 20, s * 46, -60); c.quadraticCurveTo(s * 30, 30, 0, 90); F(c, '#6cbd47', 4); } c.restore(); });
  card(32.46, 890, 'ALGODÃO', c => { c.beginPath(); c.moveTo(0, 120); c.lineTo(0, 30); c.lineWidth = 10; c.strokeStyle = '#7a4e2c'; c.stroke();
    for (const [x, y, r] of [[-34, -6, 40], [34, -6, 40], [0, -40, 44], [0, 20, 38]]) { circulo(c, x, y, r); F(c, '#ffffff', 5); } for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 40); c.lineTo(s * 50, 60); c.lineTo(s * 20, 70); c.closePath(); F(c, '#7a5a3a', 4); } });
}, 'whip');

// 09 — fazendas gigantescas -----------------------------------------------------------------
cena('09-fazendas', 33.98, 37.78, (c, t, lt) => {
  // vista do alto do barranco: horizonte alto, lavouras a perder de vista
  const k = easeInOut(prog(t, 35.0, 36.8)), zf = lerp(1.35, 1.0, k), yh = lerp(760, 600, k), vx = W / 2 + lerp(120, 0, k);
  S.ceu(c, ['#62b4ea', '#a7dcf5', '#e8f6fb'], 0, yh + 40); S.sol(c, 230, 260, 60, t); S.nuvens(c, t, 31, 5, 90, yh - 150, 9);
  c.save(); c.translate(vx, yh); c.scale(zf, zf); c.translate(-vx, -yh);
  S.morros(c, -400, W + 400, yh + 4, 60, '#8fbf72', 5);
  const cores = ['#7cbf4c', '#d9c15a', '#5aa83a', '#a6cf5a', '#c8a34a', '#6fb848', '#e0cf74'];
  const Y = i => yh + Math.pow(i / 14, 1.8) * (1500 - yh) + 2;
  for (let i = 0; i < 14; i++) { const y0 = Y(i), y1 = Y(i + 1);
    for (let j = -9; j < 9; j++) { const xa = vx + j * 360 * (y0 - yh) / 900, xb = vx + (j + 1) * 360 * (y0 - yh) / 900, xa1 = vx + j * 360 * (y1 - yh) / 900, xb1 = vx + (j + 1) * 360 * (y1 - yh) / 900;
      poli(c, [[xa, y0], [xb, y0], [xb1, y1], [xa1, y1]]); c.fillStyle = cores[(i * 3 + j + 27) % cores.length]; c.fill(); c.strokeStyle = 'rgba(60,40,20,.22)'; c.lineWidth = 2; c.stroke();
      if ((i + j) % 3 === 0 && i > 2) { c.strokeStyle = 'rgba(30,70,10,.18)'; c.lineWidth = 2; for (let q = 1; q < 5; q++) { const u = q / 5; c.beginPath(); c.moveTo(lerp(xa, xb, u), y0); c.lineTo(lerp(xa1, xb1, u), y1); c.stroke(); } } } }
  // pivôs de irrigação circulares
  for (const [u, j, r] of [[0.25, -2.2, 90], [0.4, 1.6, 130], [0.18, 3.5, 60]]) { const y = yh + u * 600, x = vx + j * 360 * (y - yh) / 900; elipse(c, x, y, r * (y - yh) / 120, r * 0.32 * (y - yh) / 120); F(c, '#4f9a32', 3); }
  for (const x of [160, 220, 900]) { c.save(); c.translate(x, yh + 6); c.scale(0.045, 0.045); S.silo(c, 0, m(13), m(4.5)); c.restore(); }
  c.save(); c.translate(vx + 260, yh + 120); c.scale(0.16, 0.16); S.colheitadeira(c, -(t - 34) * 400, t * 2, t); c.restore();
  c.save(); c.translate(vx - 380, yh + 200); c.scale(0.2, 0.2); S.trator(c, (t - 34) * 500, t * 4); c.restore();
  // estrada de terra serpenteando entre os talhões
  c.beginPath(); c.moveTo(vx - 30, yh + 2); c.bezierCurveTo(vx - 60, yh + 120, vx + 160, yh + 260, vx - 140, yh + 560); c.lineTo(vx - 40, yh + 560); c.bezierCurveTo(vx + 230, yh + 270, vx - 20, yh + 120, vx - 22, yh + 2); c.closePath(); c.fillStyle = '#d8b884'; c.fill();
  // sombras de nuvens passando sobre as lavouras
  c.save(); c.globalCompositeOperation = 'multiply'; for (let i = 0; i < 4; i++) { const x = ((i * 420 + t * 40) % 1800) - 400, y = yh + 120 + i * 160; elipse(c, x, y, 240 + i * 60, 50 + i * 16); c.fillStyle = 'rgba(150,160,190,.35)'; c.fill(); } c.restore();
  c.restore();
  A.nevoa(c, yh - 80, yh + 160, '235,245,250', 0.55);
  A.passaros(c, t - 34, { seed: 91, n: 5, x: 600, y: 420, vel: -40, esc: 0.8 });
  // barranco + cerca + Davi
  c.beginPath(); c.moveTo(0, 1180); c.quadraticCurveTo(W * 0.5, 1120, W, 1170); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); F(c, '#9cc25a'); S.capim(c, 0, W, 1185, 50, '#6f9a3a', 3, t);
  c.fillStyle = '#86b04c'; c.fillRect(0, 1250, W, H);
  const cam = camChao(0, 1345, 1.2);
  camada(c, cam, 0, () => {
    for (let i = -4; i < 5; i++) { rr(c, m(i * 1.4) - 10, -m(1.15), 20, m(1.15), 4); F(c, '#8a5a32'); }
    for (const y of [-m(0.95), -m(0.55)]) { rr(c, -m(7), y, m(14), 16, 5); F(c, '#a7703f'); }
    const esp = prog(t, 36.2, 36.6);
    luzCena(1, 0.2);
    ator(c, davi, { x: m(0.9), y: 0, virar: -0.5, olhar: { x: -0.9, y: -0.2 }, cabecaRot: -0.08,
      bracos: { E: { alvo: { x: -70, y: -205 } }, D: esp > 0 ? { a: lerp(0.2, 2.2, easeOut(esp)), b: lerp(0.1, 1.2, esp) } : { a: 0.2, b: 0.4 } },
      expr: { boca: esp > 0 ? 'o' : 'sorriso', bocaA: 1.3, olhoS: 1 + esp * 0.15, sobY: esp * 0.18 } }, t);
  });
  A.luz(c, { x: 230, y: 260, forca: 0.3, raio: 900, chao: 0.16 });
  etqPop(c, t, 36.32, 'A PERDER DE VISTA', W / 2, 230, { tam: 70, cor: '#ffd43b', fundo: '#1d1a2b', acento: '#ffd43b' });
});

// 10 — máquinas agrícolas milionárias ---------------------------------------------------------
cena('10-colheitadeira', 37.78, 39.62, (c, t, lt) => {
  const cam = camChao(0, 1345, chaves(lt, [[0, 1.0], [1.84, 1.08]]));
  luzCena(1, 0.24);
  S.ceu(c, ['#f0b86a', '#f7d79a', '#fdf0cf']); S.sol(c, 220, 420, 90, t, '#fff6d0', 'rgba(255,210,120,');
  A.raios(c, 220, 420, t, { cor: '255,225,150', a: 0.12, n: 9, ang0: Math.PI * 0.25, leque: 1.4, seed: 10 });
  camada(c, cam, 200, () => S.morros(c, -4000, 4000, 0, 500, '#c9a35a', 6));
  A.nevoa(c, yChao(cam, 200) - 220, yChao(cam, 200) + 30, '255,235,190', 0.5);
  S.lavoura(c, cam, -9, 600, '#d9b44a', '#e9cf7a');
  A.tufos(c, cam, -2, 4, 70, { seed: 101, cor: '#c9a03a', t, alt: 60 });
  const cx = m(5.2) - lt * m(1.6);
  camada(c, cam, 7, () => { S.colheitadeira(c, cx, -lt * 3, t);
    // poeira/palha saindo
    const R = rng(4); for (let i = 0; i < 40; i++) { const k = ((lt * 0.8 + R()) % 1); circulo(c, cx + m(3.4) + k * m(2) + R() * 40, -m(0.3) - k * m(1.2) * R(), 6 + k * 20); c.fillStyle = `rgba(190,150,90,${0.35 * (1 - k)})`; c.fill(); } });
  camada(c, cam, 0, () => {
    ator(c, davi, { x: -m(0.95), y: 0, virar: 0.5, olhar: { x: 0.9, y: -0.9 }, cabecaRot: 0.12,
      bracos: { E: { a: 0.3, b: 0.4 }, D: { a: 0.3, b: 0.4 } }, expr: { boca: t > 38.8 ? 'risada' : 'o', bocaA: 1.2, olhoS: 1.15, sobY: 0.18, pupila: 0.85 } }, t);
  });
  A.particulas(c, t, { seed: 104, n: 40, cor: '255,230,160', y0: 500, y1: 1500, vy: -10, a: 0.6 });
  A.luz(c, { x: 220, y: 420, cor: '255,215,140', forca: 0.4, raio: 1000, tom: '#ffb050', tomA: 0.06, chao: 0.18 });
  cifrao(c, t, 38.82, W / 2 + 60, 700);
  if (t > 38.82) { const k = pop(t - 38.82); c.save(); c.translate(W / 2, 330); c.scale(k, k); etiqueta(c, 'R$ MILHÕES', 0, 0, { tam: 80, cor: '#7dff8a', fundo: '#1d1a2b', acento: '#7dff8a' }); c.restore(); }
});

// 11 — caminhonetes de luxo nas ruas ------------------------------------------------------------
cena('11-caminhonetes', 39.62, 43.02, (c, t, lt) => {
  const cam = camChao(0, 1345, 0.95);
  luzCena(-1, 0.22);
  S.ceu(c, S.CEU.dia); S.sol(c, 880, 280, 70, t); S.nuvens(c, t, 111, 3, 150, 500, 10);
  camada(c, cam, 30, () => { for (let i = -4; i < 5; i++) { const px = i * 820 - 300; S.predio(c, px, 700, 1900 + ((i * 7) % 3) * 600, ['#9fc4e8', '#e7a86b', '#c9d4f2', '#f2d49b'][(i + 4) % 4], '#dff3ff', false, i + 70);
    rr(c, px + 30, -m(3), 640, m(3), 4); F(c, '#f4efe4', 3); rr(c, px + 60, -m(2.6), 260, m(2.6), 3); F(c, '#8fc8e8', 3); rr(c, px + 360, -m(2.6), 280, m(2.6), 3); F(c, '#8fc8e8', 3);
    A.toldo(c, px + 30, -m(3.4), 640, 80, i % 2 ? ['#2e7d4f', '#ffffff'] : ['#e8b21c', '#ffffff']); } });
  A.nevoa(c, yChao(cam, 30) - 600, yChao(cam, 30) + 10, '235,245,255', 0.3);
  A.calcada(c, cam, 12, 30, '#d9d2c4', { passo: 1.2, seed: 113 });
  camada(c, cam, 12, () => { for (let i = -4; i < 5; i++) { S.palmeira(c, m(i * 6.5), m(8), t, i); if (i % 2 === 0) A.semaforo(c, m(i * 6.5 + 3.2), m(3.6), t, i); else { rr(c, m(i * 6.5 + 3.2) - 9, -m(7), 18, m(7), 4); F(c, '#6a6e7a'); rr(c, m(i * 6.5 + 3.2) - 50, -m(7) - 14, 100, 24, 8); F(c, '#4a4e5a', 3); } } });
  A.asfalto(c, cam, 1.2, 12, { cor: '#5a5a64', seed: 117 });
  c.fillStyle = '#f2f2f2'; for (let i = -6; i < 7; i++) { const a = S.MUNDO.paraTela({ x: m(i * 3 + ((lt * 0) % 3)), y: S.MUNDO.chaoY(5.5) }, cam, 1); c.fillRect(a.x - 50, a.y - 5, 100, 10); }
  // caminhonetes: uma na faixa de trás para a esquerda, outra na da frente para a direita
  camada(c, cam, 8, () => { const x = m(14) - (lt - 1.3) * m(9); if (lt > 1.3) { c.save(); c.translate(x, 0); c.scale(-1, 1); S.caminhonete(c, 0, '#f4f4f6', (lt) * 8, 0.8 + 0.2 * Math.sin(t * 9)); c.restore(); } });
  faixaChao(c, cam, -0.7, 1.2, '#5a5a64');
  camada(c, cam, 3, () => { const x = -m(9) + (lt - 0.2) * m(8.5); S.caminhonete(c, x, '#1f2a3a', -(lt) * 9, 0.8 + 0.2 * Math.sin(t * 7));
    if (lt > 0.2) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - m(3) - i * 30, -m(0.5) - i * m(0.3)); c.lineTo(x - m(3.8) - i * 30, -m(0.5) - i * m(0.3)); c.stroke(); } } });
  A.calcada(c, cam, -9, -0.7, '#cfc6b2', { passo: 0.8, seed: 119, meioFio: false });
  { const y = yChao(cam, -0.7), h = 16 * cam.z; c.fillStyle = '#e9e2d2'; c.fillRect(-20, y - h, W + 40, h * 0.5); c.fillStyle = '#9a9282'; c.fillRect(-20, y - h * 0.5, W + 40, h * 0.6); c.fillStyle = TINTA; c.fillRect(-20, y - 2, W + 40, 3.5); }
  camada(c, cam, -0.9, () => {
    const seg = chaves(lt, [[0, -0.8], [1.6, 0.9], [2.1, 0.9], [3.0, -0.7]]);
    ator(c, davi, { x: m(-0.6), y: 0, virar: seg * 0.55, olhar: { x: seg, y: 0 }, cabecaRot: seg * 0.06,
      bracos: { D: { a: 0.25, b: 0.3 }, E: { a: 0.25, b: 0.3 } }, expr: { boca: 'o', bocaA: 1, olhoS: 1.1, sobY: 0.12 } }, t);
  });
  A.passaros(c, t - 39.62, { seed: 115, n: 4, x: 150, y: 420, vel: 40, esc: 0.8 });
  A.luz(c, { x: 880, y: 280, forca: 0.3, raio: 900, chao: 0.15 });
  etqPop(c, t, 41.0, 'LUXO', W / 2, 340, { tam: 84, cor: '#ffd43b', fundo: '#1d1a2b', acento: '#ffd43b' });
});

// 12 — "Mas toda essa riqueza não significa..." -------------------------------------------------
cena('12-contraste', 43.02, 48.15, (c, t, lt) => {
  const px = chaves(t, [[43.02, -m(4.5)], [44.5, -m(4.5)], [45.0, m(5.5)]], easeInOut);
  const z = chaves(t, [[43.02, 0.42], [44.5, 0.46], [45.0, 0.85], [48.15, 1.2]], easeInOut);
  const cam = camChao(px, 1345, z);
  const dessat = prog(t, 44.6, 46.0);
  luzCena(-1, 0.22 - dessat * 0.1);
  S.ceu(c, [mix('#5fb6ec', '#8a94a6', dessat), mix('#8fd0f3', '#aab2bf', dessat), mix('#d9f1fb', '#d0d3d8', dessat)]);
  S.nuvens(c, t, 121, 4, 200, 700, 8, mix('#ffffff', '#c9ccd4', dessat));
  camada(c, cam, 120, () => S.morros(c, -4000, 4000, 0, 500, mix('#8fbf9a', '#8c9a88', dessat), 13));
  A.nevoa(c, yChao(cam, 120) - 260 * z, yChao(cam, 120) + 20, '230,240,245', 0.4);
  solo(c, cam, [mix('#9cc25a', '#9a9f86', dessat), mix('#86b04c', '#8a8f78', dessat)]);
  A.tufos(c, cam, 0.5, 20, 70, { seed: 123, cor: mix('#6f9a3a', '#7a7a62', dessat), t, alt: 44 });
  A.asfalto(c, cam, -6, -0.6, { cor: '#6c6c76', seed: 127 });
  camada(c, cam, 3, () => {
    // mansão (esquerda)
    const X = -m(5), Lm = m(9.5), Ah = m(6.6);
    rr(c, X - Lm / 2, -Ah, Lm, Ah, 6); F(c, '#f7f3ea'); poli(c, [[X - Lm / 2 - 40, -Ah], [X, -Ah - m(1.6)], [X + Lm / 2 + 40, -Ah]]); F(c, '#4a5568');
    for (let i = 0; i < 4; i++) { rr(c, X - Lm / 2 + m(0.7) + i * m(2.2), -Ah + m(0.8), m(1.3), m(1.6), 4); F(c, '#bfe6f7'); rr(c, X - Lm / 2 + m(0.7) + i * m(2.2), -m(3.0), m(1.3), m(1.6), 4); F(c, '#bfe6f7'); }
    for (let i = 0; i < 4; i++) { rr(c, X - m(3.3) + i * m(2.2), -m(3.3), m(0.3), m(3.3), 3); F(c, '#ffffff'); }
    rr(c, X - m(0.6), -m(2.4), m(1.2), m(2.4), 4); F(c, '#7b4a2a'); S.estrela(c, X + m(3), -Ah - m(0.4), 30 + 10 * Math.sin(t * 6), '#fff6c8');
    S.palmeira(c, X - m(6), m(6.5), t, 1);
    for (let i = 0; i < 6; i++) S.arbusto(c, X - Lm / 2 + m(0.6) + i * m(1.6), 0, m(0.55), '#3f8f3f');
    rr(c, X - Lm / 2 - m(1.2), -m(0.6), m(1.0), m(0.6), 6); F(c, '#5fc0e0'); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(X - Lm / 2 - m(1.1), -m(0.5), m(0.5), 6);
    S.caminhonete(c, X + m(3.4), '#1f2a3a', 0, 0.6);
    // muro
    rr(c, -m(0.2) - 6, -m(2.2), 12, m(2.2), 3); F(c, '#cfc6b2');
    // casa simples (direita)
    S.casa(c, 5.6, 6.2, 3.0, { cor: mix('#e8b48a', '#b9a796', dessat), telhado: '#8a6a5a', porta: '#6b4a3a', simples: true, seed: 9 });
    A.varal(c, m(9.2), m(11.6), m(1.8), t, ['#c9a0a0', '#a0b4c9', '#d9cf9a']); A.vaso(c, m(8.4), { cor: '#8a6a5a', planta: '#6f8a4a' });
    c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(m(3.2), -m(2.6)); c.lineTo(m(3.5), -m(2.2)); c.lineTo(m(3.35), -m(1.8)); c.lineTo(m(3.6), -m(1.4)); c.stroke();
  });
  camada(c, cam, 0, () => {
    const triste = prog(t, 45.0, 46.5);
    ator(c, davi, { x: m(5.1), y: 0, olhar: { x: lerp(-0.8, 0, triste), y: lerp(-0.3, 0.4, triste) }, virar: lerp(-0.4, 0, triste), cabecaRot: triste * -0.08, cabecaDY: triste * 6,
      bracos: { E: { a: 0.08, b: 0.15 }, D: { a: 0.08, b: 0.15 } }, expr: { sob: triste * 0.9, boca: triste > 0.5 ? 'triste' : 'neutra', palpebra: triste * 0.25 } }, t);
  });
  A.luz(c, { x: 900, y: 250, forca: 0.26 * (1 - dessat * 0.7), raio: 900, chao: 0.16 + dessat * 0.08, tom: dessat > 0 ? '#5a6a8a' : null, tomA: dessat * 0.07 });
  if (t > 44.72 && t < 45.05) { c.save(); c.globalAlpha = 0.5 * (1 - prog(t, 44.72, 45.05)); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.restore(); }
}, 'fade');

// 13 — desigualdade social ----------------------------------------------------------------------
cena('13-desigualdade', 48.15, 51.52, (c, t, lt) => {
  const cam = camChao(chaves(lt, [[0, -m(2.2)], [3.37, m(2.2)]], easeInOut), 1345, 1.05);
  luzCena(1, 0.2);
  S.ceu(c, ['#6d86b3', '#c9a0a0', '#f0c49a']); S.sol(c, 540, 600, 90, t, '#ffd9a0', 'rgba(255,180,120,');
  A.raios(c, 540, 600, t, { cor: '255,210,160', a: 0.08, n: 9, ang0: Math.PI * 0.5, leque: 2.4, seed: 13 });
  // fundo: prédios de luxo à esquerda, morro com barracos à direita
  camada(c, cam, 40, () => { for (let i = 0; i < 4; i++) S.predio(c, -m(30) + i * m(5.5), m(4.2), m(28 + (i % 2) * 8), ['#e9eef5', '#d7e2ef'][i % 2], '#9fd3ee', false, i + 90);
    S.morros(c, m(2), m(40), 0, m(14), '#a77d5a', 17);
    const R = rng(13); for (let i = 0; i < 40; i++) { const x = m(4 + R() * 30), y = -m(1 + R() * 11), w = m(2 + R() * 1.6), h = m(1.6 + R() * 1);
      rr(c, x, y - h, w, h, 3); F(c, ['#e07b5a', '#f2c46a', '#7fb3d6', '#c9d48a', '#e8a0a0', '#d9b48a'][i % 6], 3.5); poli(c, [[x - 8, y - h], [x + w + 8, y - h], [x + w + 8, y - h - 14], [x - 8, y - h - 14]]); F(c, '#9aa0ab', 3);
      rr(c, x + w * 0.3, y - h * 0.7, w * 0.3, h * 0.35, 2); c.fillStyle = 'rgba(40,30,30,.45)'; c.fill(); }
    // pipas no céu da comunidade
    for (let i = 0; i < 3; i++) { const px = m(10 + i * 8) + Math.sin(t * 1.3 + i) * 40, py = -m(20 + i * 2) + Math.cos(t * 1.1 + i) * 30; c.save(); c.translate(px, py); c.rotate(Math.sin(t * 2 + i) * 0.2);
      poli(c, [[0, -70], [50, 0], [0, 60], [-50, 0]]); F(c, ['#e23b3b', '#3fa7d6', '#f2c23a'][i], 4); c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(30, 140, -10, 220); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke(); c.restore(); } });
  A.nevoa(c, yChao(cam, 40) - 500, yChao(cam, 40) + 30, '240,200,170', 0.35);
  solo(c, cam, ['#a59a80', '#8f8670']);
  A.pedrinhas(c, cam, -4, 5, 60, { seed: 131, cor: '#8a7a62' });
  camada(c, cam, 6, () => {
    // muro alto do condomínio com cerca elétrica e palmeiras atrás
    for (let i = 0; i < 4; i++) S.palmeira(c, -m(17) + i * m(3.6), m(7.5), t, i + 3);
    rr(c, -m(20), -m(3), m(19.5), m(3), 4); F(c, '#efe8da'); for (let x = -m(20); x < -m(0.5); x += m(1.2)) { rr(c, x, -m(3.6), 8, m(0.6), 2); F(c, '#555', 2); }
    c.strokeStyle = '#888'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-m(20), -m(3.15) - k * 25); c.lineTo(-m(0.5), -m(3.15) - k * 25); c.stroke(); }
    S.placa(c, -m(4), -m(1.9), 'CONDOMÍNIO', { w: m(3), h: m(0.6), cor: '#3a4256', tam: 90 });
    for (let i = 0; i < 4; i++) S.casa(c, 3 + i * 5.2, 4.4, 2.7, { cor: ['#e8b48a', '#c9d48a', '#b9cfe0', '#e8a0a0'][i], telhado: '#8a7a6a', simples: true, seed: i + 30 });
    A.varal(c, m(5.4), m(7.6), m(1.8), t); A.redeEletrica(c, [m(1.5), m(12), m(22.5)], m(8.5), { t });
  });
  faixaChao(c, cam, -5, -0.4, '#7a6a58'); A.pedrinhas(c, cam, -4.5, -0.5, 40, { seed: 133, cor: '#6a5a48' });
  camada(c, cam, 0, () => {
    const o = chaves(lt, [[0, -0.9], [1.4, -0.9], [2.0, 0.9]]);
    ator(c, davi, { x: lerp(-m(1.4), m(1.2), easeInOut(prog(lt, 0, 3.37))), y: 0, virar: o * 0.5, olhar: { x: o, y: -0.3 }, bracos: { E: { a: 0.1, b: 0.2 }, D: { a: 0.1, b: 0.2 } },
      expr: { sob: 0.7, boca: 'triste', bocaA: 0.6 } }, t);
  });
  A.passaros(c, t - 48.15, { seed: 135, n: 5, x: 700, y: 520, vel: -35, esc: 0.8 });
  A.luz(c, { x: 540, y: 600, cor: '255,200,150', forca: 0.32, raio: 900, tom: '#ff9a70', tomA: 0.06, chao: 0.2 });
});

// 14 — violência urbana (noite) -------------------------------------------------------------------
const W14m = caminhada(mae, { x0: -m(0.5), L: 112, T: 0.34, t0: 51.5, nome: '14-mae' });
const W14d = caminhada(davi, { x0: -m(1.25), L: 74, T: 0.25, t0: 51.47, nome: '14-davi' });
cena('14-violencia', 51.52, 52.98, (c, t, lt) => {
  const wm = W14m.pose(t), wd = W14d.pose(t);
  const cam = camChao(lerp(wm.qx, wd.qx, 0.5) + 40, 1345, 1.15);
  luzCena(-1, 0.3);
  S.ceu(c, S.CEU.noite); A.estrelasCeu(c, t, { seed: 141, n: 80, y1: 800 }); A.lua(c, 830, 330, 56);
  camada(c, cam, 30, () => { for (let i = -4; i < 5; i++) S.predio(c, i * 820 - 300, 700, 1700 + ((i * 5) % 3) * 500, ['#3a3f66', '#2f355a', '#454a75'][(i + 4) % 3], '#2d3560', true, i + 110); });
  A.nevoa(c, yChao(cam, 30) - 500, yChao(cam, 30) + 20, '90,100,160', 0.45);
  faixaChao(c, cam, 0.8, 30, '#3a3a4a');
  camada(c, cam, 3, () => { for (let i = -2; i < 4; i++) S.casa(c, i * 8.5, 6.5, 3.2, { cor: '#6a6f9a', telhado: '#3a3050', porta: '#2a2030', noite: true, seed: i + 60 });
    rr(c, m(5.6), -m(1.9), m(5.4), m(1.9), 3); F(c, '#4a4f78'); A.gato(c, m(8.4), 1.1, t); S.poste(c, m(2.5), m(8), true, t); });
  A.calcada(c, cam, -0.8, 0.8, '#55556a', { passo: 0.8, seed: 143, junta: 'rgba(20,20,40,.35)' });
  A.asfalto(c, cam, -6, -0.8, { cor: '#2a2a36', seed: 147 });
  // asfalto molhado: reflexos do poste e das janelas
  { c.save(); c.globalCompositeOperation = 'lighter'; const q = A.pc(cam, m(2.5) + 84, -2.5);
    c.fillStyle = gradR(c, q.x, q.y, 4, 260, [[0, 'rgba(255,220,140,.3)'], [1, 'rgba(255,220,140,0)']]); c.save(); c.translate(q.x, q.y); c.scale(1, 0.25); circulo(c, 0, 0, 260); c.restore(); c.fill();
    for (let i = -2; i < 4; i++) { const r = A.pc(cam, m(i * 8.5 - 6.5 * 0.22), -1.6); c.fillStyle = 'rgba(255,200,110,.12)'; c.fillRect(r.x - 40, r.y, 80, 90 + Math.sin(t * 3 + i) * 8); }
    c.restore(); }
  // luzes de sirene varrendo a cena
  const sir = Math.sin(t * 14) > 0;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gradR(c, sir ? 0 : W, 900, 50, 1000, [[0, sir ? 'rgba(255,40,40,.45)' : 'rgba(40,90,255,.45)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, W, H); c.restore();
  camada(c, cam, 0, () => {
    // mãos dadas: mãe puxa Davi (mão E da mãe ↔ mão D do Davi)
    const gm = geo(mae), gd = geo(davi);
    const dyM = wm.pernas.q.y + gm.quadril, dyD = wd.pernas.q.y + gd.quadril;
    const mao = { x: lerp(wm.qx, wd.qx, 0.55), y: -m(0.78) };
    ator(c, davi, { x: 0, y: 0, frente: 1, pernas: wd.pernas, virar: 0.3, olhar: { x: -0.8, y: 0 }, bracos: { E: { a: -0.4 * wd.swing, b: 0.3 }, D: { alvo: { x: mao.x - wd.qx, y: mao.y - dyD } } },
      expr: { sob: 0.9, boca: 'aberta', bocaA: 0.6, olhoS: 1.1 } }, t);
    ator(c, mae, { x: 0, y: 0, frente: 1, pernas: wm.pernas, virar: -0.5, olhar: { x: -0.9, y: 0 }, bracos: { E: { alvo: { x: mao.x - wm.qx, y: mao.y - dyM } }, D: { a: 0.4 * wm.swing, b: 0.3 } },
      expr: { sob: 0.9, boca: 'triste', bocaA: 1 } }, t);
  });
  A.nevoa(c, 1250, 1500, '120,130,190', 0.18);
  // viatura na borda (só giroflex visível)
  c.save(); rr(c, -60, 1180, 230, 110, 30); F(c, '#e9eef5', 5); rr(c, 30, 1150, 110, 34, 10); F(c, sir ? '#ff3b3b' : '#3b6bff', 5); c.restore();
});

// 15 — falta de infraestrutura --------------------------------------------------------------------
cena('15-infra', 52.98, 54.62, (c, t, lt) => {
  const cam = camChao(0, 1345, chaves(lt, [[0, 1.12], [1.64, 1.2]]));
  luzCena(-1, 0.2);
  S.ceu(c, ['#8ab9da', '#c3dceb', '#ece7d8']); S.nuvens(c, t, 151, 4, 180, 650, 8, '#f2f4f6');
  camada(c, cam, 80, () => S.morros(c, -4000, 4000, 0, 450, '#9aa77a', 19));
  A.nevoa(c, yChao(cam, 80) - 200, yChao(cam, 80) + 20, '235,235,225', 0.4);
  solo(c, cam, ['#b9905e', '#a57d4f']);
  A.pedrinhas(c, cam, -4, 4, 70, { seed: 153, cor: '#8a6a48' }); A.tufos(c, cam, 1, 5, 30, { seed: 155, cor: '#8a8a4a', t, alt: 34 });
  camada(c, cam, 5, () => { S.casa(c, -4, 6, 3, { cor: '#d9a27a', telhado: '#8a6a5a', simples: true, seed: 2 });
    // casa inacabada de tijolos
    const X = m(2.5), Lx = m(5.5), Ah = m(2.6); rr(c, X - Lx / 2, -Ah, Lx, Ah, 3); F(c, '#c0603e'); c.strokeStyle = 'rgba(80,30,20,.5)'; c.lineWidth = 3;
    for (let y = -Ah + 22; y < 0; y += 24) { c.beginPath(); c.moveTo(X - Lx / 2, y); c.lineTo(X + Lx / 2, y); c.stroke(); for (let x = X - Lx / 2 + ((y / 24) % 2 ? 0 : 30); x < X + Lx / 2; x += 60) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 24); c.stroke(); } }
    rr(c, X - m(0.4), -m(2.1), m(0.85), m(2.1), 2); F(c, '#3a2a20');
    // poste quebrado piscando
    const pisca = (Math.sin(t * 31) + Math.sin(t * 17)) > 0.6 ? 1 : 0.05; S.poste(c, m(6.5), m(8.5), true, t, pisca);
    c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(m(6.5), -m(8)); c.quadraticCurveTo(m(4), -m(4), m(3.2), -m(5.2)); c.stroke();
    // entulho: pneu velho, tijolos soltos e lixo acumulado
    circulo(c, -m(1.2), -m(0.3), m(0.3)); F(c, '#2a2a30'); circulo(c, -m(1.2), -m(0.3), m(0.14)); F(c, '#8a6a48', 3);
    for (let i = 0; i < 5; i++) { rr(c, m(5.2) + i * 34, -24 - (i % 2) * 22, 60, 22, 2); F(c, '#c0603e', 3); }
    A.lixeira(c, -m(6.6), '#6a7a5a'); poli(c, [[-m(6.1), 0], [-m(5.8), -40], [-m(5.3), -30], [-m(5.1), 0]]); F(c, '#3a3a42', 3); });
  // buracos e poça (chão em perspectiva)
  const p0 = S.MUNDO.paraTela({ x: m(0.9), y: 0 }, cam, 1);
  elipse(c, p0.x, p0.y + 10, 160 * cam.z, 34 * cam.z); F(c, '#6f5a42'); elipse(c, p0.x, p0.y + 8, 140 * cam.z, 26 * cam.z); c.fillStyle = grad(c, 0, p0.y - 20, 0, p0.y + 30, [[0, '#8fb3c4'], [1, '#5d7d8a']]); c.fill();
  for (const [dx, dy, r] of [[-380, 120, 60], [360, 160, 80], [-120, 260, 50]]) { elipse(c, p0.x + dx, p0.y + dy, r * 1.6, r * 0.35); F(c, '#7a6046', 3.5); }
  camada(c, cam, 0, () => {
    // pulo por cima da poça... e cai dentro dela
    const k = prog(lt, 0.45, 0.95), alt = Math.sin(k * Math.PI) * 120, x = lerp(-m(0.6), m(0.85), easeInOut(k));
    const sq = lt < 0.45 ? 1 - 0.18 * Math.sin(prog(lt, 0.25, 0.45) * Math.PI) : lt < 0.95 ? 1.12 : 1 - 0.22 * Math.exp(-(lt - 0.95) * 10);
    const raiva = prog(lt, 1.0, 1.2);
    ator(c, davi, { x, y: -alt, chao: 0, sq, olhar: { x: 0.3, y: k > 0.6 ? 0.9 : 0.2 },
      bracos: k > 0 && k < 1 ? { E: { a: 2.0, b: 0.5 }, D: { a: 2.0, b: 0.5 } } : { E: { a: 0.3 + raiva * 0.3, b: 0.3 }, D: { a: 0.3 + raiva * 0.3, b: 0.3 } },
      expr: { boca: raiva > 0 ? 'ondulada' : k > 0 ? 'aberta' : 'neutra', sob: raiva > 0 ? -0.7 : 0.3, corado: raiva > 0 } }, t);
    if (lt > 0.95) { const R = rng(7); const k2 = prog(lt, 0.95, 1.5);
      for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.1 + R() * 0.8), v = 200 + R() * 260; const x2 = m(0.85) + Math.cos(a) * v * k2, y2 = Math.sin(a) * v * k2 + 500 * k2 * k2;
        if (k2 < 1) { circulo(c, x2, y2, 8 + R() * 8); c.fillStyle = `rgba(110,90,60,${0.9 * (1 - k2)})`; c.fill(); } } }
  });
  A.passaros(c, t - 52.98, { seed: 157, n: 3, x: 200, y: 560, vel: 50, esc: 0.8 });
  A.luz(c, { x: 900, y: 200, forca: 0.2, raio: 900, chao: 0.18 });
});

// 16 — atendimento médico longe ----------------------------------------------------------------------
const W16m = caminhada(mae, { x0: -m(0.2), L: 104, T: 0.55, t0: 54.62, nome: '16-mae' });
const W16d = caminhada(davi, { x0: -m(1.05), L: 70, T: 0.37, t0: 54.6, nome: '16-davi' });
cena('16-posto', 54.62, 59.6, (c, t, lt) => {
  const wm = W16m.pose(t), wd = W16d.pose(t);
  const recua = prog(t, 58.2, 59.6);
  const cam = camChao(lerp(lerp(wm.qx, wd.qx, 0.5), wm.qx + m(3), easeInOut(recua)), lerp(1345, 1300, easeInOut(recua)), lerp(1.12, 0.6, easeInOut(recua)));
  luzCena(1, 0.26);
  S.ceu(c, S.CEU.quente); S.sol(c, 200, 300, 100, t, '#fff8c8', 'rgba(255,200,90,');
  A.raios(c, 200, 300, t, { cor: '255,225,150', a: 0.1, n: 8, ang0: Math.PI * 0.4, leque: 1.5, seed: 16 });
  camada(c, cam, 400, () => S.morros(c, -6000, 6000, 0, 600, '#c9a066', 23));
  A.nevoa(c, yChao(cam, 400) - 260, yChao(cam, 400) + 30, '255,225,170', 0.5);
  solo(c, cam, ['#d9b977', '#c9a25e', '#b88f4e']);
  // estrada de terra com sulcos de pneu até o posto
  { const yh = yHoriz(cam), pf = A.pc(cam, m(9), 60); c.fillStyle = grad(c, 0, pf.y, 0, H, [[0, 'rgba(220,190,135,.9)'], [1, 'rgba(214,179,122,.9)']]); poli(c, [[pf.x - 20, pf.y], [pf.x + 20, pf.y], [W * 0.95, H], [W * 0.2, H]]); c.fill();
    c.strokeStyle = 'rgba(120,80,40,.18)'; c.lineWidth = 5; for (const k of [0.3, 0.7]) { c.beginPath(); c.moveTo(pf.x - 20 + 40 * k, pf.y); c.lineTo(W * 0.2 + W * 0.75 * k, H); c.stroke(); } }
  A.pedrinhas(c, cam, -3, 30, 80, { seed: 161, cor: '#a8885a' });
  // estrada de terra em perspectiva rumo ao posto no horizonte (direita)
  camada(c, cam, 60, (cc) => { const X = m(9); rr(c, X - m(4), -m(3.2), m(8), m(3.2), 6); F(c, '#f4f6f8'); rr(c, X - m(4.2), -m(3.6), m(8.4), m(0.5), 4); F(c, '#4fae7a');
    rr(c, X - m(0.6), -m(2.2), m(1.2), m(2.2), 3); F(c, '#7fb3d6'); rr(c, X + m(1.4), -m(2.8), m(1.6), m(0.4), 3); F(c, '#e23b3b'); rr(c, X + m(2.0), -m(3.4), m(0.4), m(1.6), 3); F(c, '#e23b3b'); });
  camada(c, cam, 30, () => { A.boi(c, m(-14), 1.1, t); A.boi(c, m(-9), 1.0, t + 2, '#d9cfc0'); A.boi(c, m(24), 1.0, t + 1); });
  camada(c, cam, 20, () => { for (let i = -6; i < 8; i++) S.arvoreCerrado(c, m(i * 9 + 3), m(5 + (i % 3)), i + 80, '#9aa83a'); S.capim(c, -m(60), m(80), 0, 70, '#c9a85a', 8, t); A.cercaArame(c, -m(60), m(80), m(1.3), '#8a5a32', m(3)); });
  A.tufos(c, cam, -3, 15, 60, { seed: 163, cor: '#b8a050', t, alt: 50 });
  faixaChao(c, cam, -4, 1.2, '#c8a067');
  camada(c, cam, 0, () => {
    const gm = geo(mae), gd = geo(davi);
    const dyM = wm.pernas.q.y + gm.quadril, dyD = wd.pernas.q.y + gd.quadril, mao = { x: lerp(wm.qx, wd.qx, 0.55), y: -m(0.78) };
    ator(c, davi, { x: 0, y: 0, frente: 1, pernas: wd.pernas, cabecaRot: 0.06, olhar: { x: 0.3, y: 0.4 }, bracos: { E: { a: -0.25 * wd.swing, b: 0.4 }, D: { alvo: { x: mao.x - wd.qx, y: mao.y - dyD } } },
      expr: { sob: 0.8, boca: 'triste', palpebra: 0.45, corado: 1, termometro: 1, suor: 1 } }, t);
    ator(c, mae, { x: 0, y: 0, frente: 1, pernas: wm.pernas, virar: 0.3, olhar: { x: 0.8, y: -0.1 }, bracos: { E: { alvo: { x: mao.x - wm.qx, y: mao.y - dyM } }, D: { a: 0.3 * wm.swing, b: 0.3 } },
      expr: { sob: 0.8, boca: 'triste', suor: 1 } }, t);
  });
  // urubus circulando e poeira quente
  for (let i = 0; i < 3; i++) { const a = t * 0.6 + i * 2.1; A.passaros(c, 0, { seed: 165 + i, n: 1, x: 760 + Math.cos(a) * 150, y: 420 + Math.sin(a) * 50, esc: 1.2, cor: 'rgba(30,20,20,.85)' }); }
  ondasCalor(c, t, yHoriz(cam) + 40, H, 0.16);
  A.luz(c, { x: 200, y: 300, cor: '255,220,150', forca: 0.4, raio: 1000, tom: '#ffa050', tomA: 0.07, chao: 0.2 });
  // indicador do posto (tela)
  const pp = S.MUNDO.paraTela({ x: m(9), y: -m(4.2) }, cam, S.MUNDO.p(60));
  etqPop(c, t, 56.3, '✚ POSTO DE SAÚDE'.replace('✚ ', ''), clamp(pp.x, 230, W - 230), clamp(pp.y - 60, 300, 900), { tam: 56, cor: '#fff', fundo: '#2e8a5a' });
  if (t > 58.5) { const k = pop(t - 58.5); c.save(); c.translate(W / 2, 420); c.scale(k, k); etiqueta(c, 'MUITO LONGE...', 0, 0, { tam: 70, cor: '#ffd43b', fundo: '#1d1a2b' }); c.restore(); }
});

// 17 — meses de seca -------------------------------------------------------------------------------
cena('17-seca', 59.6, 61.25, (c, t, lt) => {
  const cam = camChao(0, 1345, chaves(lt, [[0, 1.0], [1.65, 1.1]]));
  luzCena(-1, 0.28);
  S.ceu(c, ['#e8b46a', '#f2cf8f', '#f7e3b8']); S.sol(c, 760, 360, 150, t, '#fff3c0', 'rgba(255,190,80,');
  A.raios(c, 760, 360, t, { cor: '255,220,150', a: 0.12, n: 10, ang0: Math.PI * 0.5, leque: 2.2, seed: 17 });
  camada(c, cam, 200, () => S.morros(c, -4000, 4000, 0, 500, '#c69a5e', 27));
  A.nevoa(c, yChao(cam, 200) - 240, yChao(cam, 200) + 30, '255,220,160', 0.5);
  solo(c, cam, ['#d2a467', '#c08d52']);
  // redemoinho de poeira ao fundo
  { const q = A.pc(cam, m(-5) + lt * m(1.2), 25); c.save(); for (let k = 0; k < 14; k++) { const u = k / 14, r = (14 + u * 60) * q.k * 2, y = q.y - u * 420 * q.k * 2; c.beginPath(); c.ellipse(q.x + Math.sin(t * 6 + k) * 16 * u, y, r, r * 0.3, 0, 0, Math.PI * 2); c.strokeStyle = `rgba(190,140,80,${0.35 * (1 - u * 0.6)})`; c.lineWidth = 4; c.stroke(); } c.restore(); }
  // rachaduras
  const R = rng(17); c.strokeStyle = 'rgba(90,50,20,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 26; i++) { let x = R() * W, y = yHoriz(cam) + 60 + R() * (H - yHoriz(cam)); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 90; y += (R() - 0.3) * 40; c.lineTo(x, y); } c.stroke(); }
  camada(c, cam, 6, () => { S.arvoreCerrado(c, -m(3.2), m(4), 31, '#8fa83a', true); S.arvoreCerrado(c, m(4.2), m(3.4), 32, '#8fa83a', true); S.capim(c, -m(12), m(12), 0, 50, '#b8945a', 21, t);
    A.cercaArame(c, -m(14), m(14), m(1.2), '#7a5a3a', m(2.6)); });
  A.tufos(c, cam, -2, 5, 26, { seed: 171, cor: '#a8884a', t, alt: 40 });
  camada(c, cam, 0, () => {
    rr(c, -14, -m(2), 28, m(2), 4); F(c, '#8a5a32');
    // calendário: folhas viram (cada folha = um mês de sol forte)
    const fk = (lt % 0.42) / 0.42, cy = -m(2.4);
    const folha = (cor) => { rr(c, -130, -120, 260, 240, 16); F(c, cor, 5); rr(c, -130, -120, 260, 64, 16); F(c, '#e23b3b', 5); c.fillStyle = '#e23b3b'; c.fillRect(-127, -80, 254, 22);
      textoC(c, 'SECA', 0, -84, { tam: 46, cor: '#fff', lw: 0, sombra: false }); S.sol(c, 0, 40, 46, t, '#ffb13b', 'rgba(255,150,50,'); };
    c.save(); c.translate(0, cy); folha('#ffffff');
    if (fk < 0.6 && lt < 1.5) { const cs = Math.cos(fk / 0.6 * Math.PI); c.save(); c.translate(0, -120); c.scale(1, cs); c.translate(0, 120); if (cs > 0) folha('#ffffff'); else { rr(c, -130, -120, 260, 240, 16); F(c, '#e9e4da', 5); } c.restore(); }
    for (const sx of [-1, 1]) { circulo(c, sx * 70, -120, 10); F(c, '#555', 4); }
    c.restore();
  });
  ondasCalor(c, t, yHoriz(cam), H, 0.3);
  A.folhasVoando(c, t, { seed: 173, n: 8, cor: '#b8945a', vx: 90, vy: 20, y0: 700, y1: 1500 });
  for (let i = 0; i < 2; i++) { const a = t * 0.5 + i * 3; A.passaros(c, 0, { seed: 175 + i, n: 1, x: 300 + Math.cos(a) * 140, y: 560 + Math.sin(a) * 40, esc: 1.1, cor: 'rgba(40,25,20,.85)' }); }
  A.luz(c, { x: 760, y: 360, cor: '255,215,140', forca: 0.42, raio: 1000, tom: '#ff9a40', tomA: 0.08, chao: 0.2 });
}, 'fade');

// 18 — queimadas e fumaça ----------------------------------------------------------------------------
cena('18-queimadas', 61.25, 67.55, (c, t, lt) => {
  luzCena(-1, 0.18);
  const fum = prog(t, 62.4, 64.2), tosse = (t > 65.6 && t < 66.0) || (t > 66.3 && t < 66.7);
  const cam = camChao(chaves(t, [[61.25, -m(1)], [64.5, m(0.6)]], easeInOut), 1345, chaves(t, [[61.25, 0.85], [64.5, 1.0], [65.2, 1.3]], easeInOut));
  S.ceu(c, [mix('#6fb3df', '#8a5a4a', fum), mix('#a9d6ef', '#c0704a', fum), mix('#e6f2f6', '#e0a070', fum)]);
  S.sol(c, 780, 360, 70, t, mix('#fff3b0', '#ff5a2a', fum), fum > 0.5 ? 'rgba(255,90,40,' : 'rgba(255,230,150,');
  camada(c, cam, 220, () => { S.morros(c, -5000, 5000, 0, 520, mix('#7fa86a', '#6a4a3a', fum), 33);
    // linha de fogo no horizonte
    for (let i = -30; i < 30; i++) { const x = i * 160, h = 180 + 90 * Math.sin(t * 7 + i * 1.7) + 60 * ruido(t * 3 + i, 2);
      c.beginPath(); c.moveTo(x - 70, -300); c.quadraticCurveTo(x - 50, -300 - h * 0.6, x, -300 - h); c.quadraticCurveTo(x + 40, -300 - h * 0.5, x + 70, -300); c.closePath(); c.fillStyle = i % 2 ? '#ff7a1e' : '#ffb21e'; c.fill(); } });
  // colunas de fumaça: desenhadas em 1/4 da resolução e ampliadas (desfoque natural e barato)
  { const k = FUMO.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, 270, 480); k.scale(0.25, 0.25);
    for (let i = 0; i < 7; i++) { const bx = 80 + i * 160, R = rng(i + 5);
      for (let q = 0; q < 14; q++) { const u = ((t * 0.15 + q / 14 + R() * 0.1) % 1), y = yHoriz(cam) - u * 1300, r = 60 + u * 240;
        const px = bx + Math.sin(u * 4 + i) * 80 + u * 200, al = (0.3 + fum * 0.4) * (1 - u * 0.6), cr = `${90 + u * 60 | 0},${70 + u * 50 | 0},${60 + u * 40 | 0}`; circulo(k, px, y, r); k.fillStyle = gradR(k, px, y, 0, r, [[0, `rgba(${cr},${al})`], [0.6, `rgba(${cr},${al * 0.7})`], [1, `rgba(${cr},0)`]]); k.fill(); } }
    c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(FUMO, 0, 0, W, H); c.restore(); }
  solo(c, cam, [mix('#9cbf5a', '#8a7a4a', fum), mix('#86a84c', '#6f6440', fum)]);
  A.tufos(c, cam, -2, 30, 60, { seed: 181, cor: mix('#6f9a3a', '#6a5a3a', fum), t, alt: 44 });
  // árvores queimadas no campo intermediário
  camada(c, cam, 40, () => { for (let i = -5; i < 6; i++) S.arvoreCerrado(c, m(i * 7 + 2), m(4 + (i % 3)), i + 190, mix('#8fa83a', '#5a4a30', fum), fum > 0.6 && i % 2 === 0); });
  A.nevoa(c, yHoriz(cam) - 200, yHoriz(cam) + 120, mix('#ffffff', '#c08060', fum).replace('#', '').match(/../g).map(h => parseInt(h, 16)).join(','), 0.25 + fum * 0.35);
  camada(c, cam, 5, () => { S.casa(c, -3.5, 7, 3.2, { cor: '#f2d49b', telhado: '#c4573b', seed: 4 }); S.arvore(c, m(3.5), m(5), mix('#4a9a42', '#6a6a3a', fum), t, 3); for (let i = -6; i < 6; i++) { rr(c, m(i * 1.6) - 8, -m(1.1), 16, m(1.1), 3); F(c, '#a7703f'); } rr(c, -m(10), -m(0.85), m(20), 12, 4); F(c, '#a7703f'); });
  camada(c, cam, 0, () => {
    const mask = t > 64.9, jerk = tosse ? Math.sin(t * 40) * 0.5 + 0.5 : 0;
    ator(c, davi, { x: m(1.0), y: 0, sq: 1 - jerk * 0.06, cabecaRot: jerk * 0.12, cabecaDY: jerk * 10, olhar: mask ? { x: 0, y: 0.3 } : { x: -0.6, y: -0.7 }, virar: mask ? 0 : -0.3,
      bracos: mask ? { D: { alvo: { x: 20, y: -300 + jerk * 10 } }, E: { a: 0.25, b: 0.35 } } : { D: { a: 0.15, b: 0.2 }, E: { a: 0.15, b: 0.2 } },
      expr: { sob: 0.8, boca: 'o', mascara: mask, palpebra: mask ? 0.55 + jerk * 0.4 : 0, olhoS: mask ? 1 : 1.1 } }, t);
  });
  // brasas subindo e aves fugindo
  A.particulas(c, t, { seed: 185, n: Math.round(40 * fum), cor: '255,150,60', y0: 300, y1: 1500, vy: -60, a: 0.9 });
  if (fum > 0) A.passaros(c, t - 62.4, { seed: 187, n: 6, x: 700, y: 600, vel: -140, esc: 0.9, cor: 'rgba(30,20,20,.85)', dir: 1 });
  // cinzas caindo
  const R = rng(3); c.fillStyle = 'rgba(80,70,65,.6)'; for (let i = 0; i < 70 * fum; i++) { const x = (R() * W + Math.sin(t + i) * 40), y = ((R() * H + t * (60 + R() * 60)) % H); c.fillRect(x, y, 5, 3); }
  vinhetaCor(c, '#7a4a30', fum * 0.18);
  A.luz(c, { x: 780, y: 360, cor: fum > 0.5 ? '255,120,60' : '255,235,180', forca: 0.25 + fum * 0.15, raio: 1000, tom: fum > 0 ? '#ff6a30' : null, tomA: fum * 0.09, chao: 0.22 });
});

// 19 — alimentação: peixe, arroz com pequi e farofa de banana -----------------------------------------
cena('19-comida', 67.55, 73.95, (c, t, lt) => {
  const zoom = chaves(t, [[67.55, 1.0], [69.6, 1.0], [70.0, 1.18], [73.95, 1.22]], easeInOut);
  c.save(); c.translate(W / 2, 1030); c.scale(zoom, zoom); c.translate(-W / 2, -1200);
  // parede de azulejos + janela
  c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#cfe6dd'; c.fillRect(0, 700, W, 500);
  c.strokeStyle = 'rgba(90,140,130,.35)'; c.lineWidth = 3; for (let x = 0; x < W; x += 70) { c.beginPath(); c.moveTo(x, 700); c.lineTo(x, 1200); c.stroke(); } for (let y = 700; y < 1200; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  rr(c, 620, 260, 360, 380, 10); F(c, '#8fd0f3'); c.save(); rr(c, 620, 260, 360, 380, 10); c.clip(); S.arvore(c, 760, 420, '#4aa84f', t, 2); c.restore();
  c.beginPath(); c.moveTo(800, 260); c.lineTo(800, 640); c.moveTo(620, 450); c.lineTo(980, 450); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); rr(c, 620, 260, 360, 380, 10); F(c, null, 6);
  rr(c, 600, 630, 400, 26, 6); F(c, '#fff');
  // cortina, vaso no peitoril e relógio
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(800 + sx * 200, 240); c.lineTo(800 + sx * 140, 240); c.quadraticCurveTo(800 + sx * 170, 440, 800 + sx * 150, 660); c.lineTo(800 + sx * 205, 660); c.closePath(); F(c, '#e86a6a', 4); }
  rr(c, 590, 226, 420, 18, 6); F(c, '#8a5a32', 3);
  c.save(); c.translate(0, 630); A.vaso(c, 700, { cor: '#e8b21c', planta: '#4aa84f', h: 0.7 }); c.restore();
  circulo(c, 500, 200, 54); F(c, '#ffffff', 5); c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(500, 200); c.lineTo(500 + Math.cos(t * 0.5 - 1.5) * 34, 200 + Math.sin(t * 0.5 - 1.5) * 34); c.moveTo(500, 200); c.lineTo(522, 210); c.stroke();
  // armários, panelas penduradas e fogão a lenha
  rr(c, 80, 300, 300, 40, 8); F(c, '#a7703f'); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(140 + i * 90, 340); c.lineTo(140 + i * 90, 350); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke(); circulo(c, 140 + i * 90, 380, 34); F(c, ['#e23b3b', '#f2a33a', '#7fb3d6'][i]); circulo(c, 130 + i * 90, 370, 9); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); }
  for (let i = 0; i < 2; i++) { rr(c, 60 + i * 180, 450, 170, 230, 10); F(c, '#c98a4a'); rr(c, 76 + i * 180, 466, 138, 198, 8); c.strokeStyle = 'rgba(80,40,10,.4)'; c.lineWidth = 4; c.stroke(); circulo(c, 190 + i * 180 - (i ? 100 : 0), 560, 8); F(c, '#e8c34a', 3); }
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = grad(c, 980, 260, 300, 1300, [[0, 'rgba(255,240,200,.35)'], [1, 'rgba(255,240,200,0)']]); poli(c, [[620, 260], [980, 260], [700, 1330], [120, 1330]]); c.fill(); c.restore();
  A.particulas(c, t, { seed: 191, n: 20, cor: '255,245,220', y0: 260, y1: 1300, vy: -5, a: 0.5 });
  // família atrás da mesa
  const sorri = t > 72.8;
  luzCena(null);
  ator(c, pai, { x: 270, y: 1520, bracos: { E: { a: 0.3, b: 1.8 }, D: { a: 0.3, b: 1.8 } }, olhar: t > 70 ? { x: 0.2, y: 0.8 } : { x: 0.6, y: 0 }, expr: { boca: t > 70 ? 'risada' : 'sorriso' } }, t);
  const serve = chaves(t, [[67.55, 0], [69.6, 0], [70.0, 1], [70.8, 0], [71.0, 0], [71.3, 1], [72.0, 0], [72.2, 0], [72.5, 1], [73.2, 0]]);
  ator(c, mae, { x: 820, y: 1560, virar: -0.4, olhar: { x: -0.7, y: 0.6 }, bracos: { E: { a: lerp(0.3, 1.5, serve), b: lerp(0.3, 0.2, serve) }, D: { a: 0.2, b: 0.6 } }, expr: { boca: 'sorriso' } }, t);
  ator(c, davi, { x: 560, y: 1480, bracos: { E: { a: 0.6, b: 1.4 }, D: t > 71 ? { a: 0.9 + Math.sin(t * 8) * 0.15, b: 1.5 } : { a: 0.6, b: 1.4 } }, olhar: { x: 0, y: 0.9 },
    props: t > 71 ? { D: c2 => { c2.save(); c2.rotate(-0.6); rr(c2, -4, -70, 8, 80, 3); F(c2, '#c9ced8', 3); elipse(c2, 0, -76, 12, 16); F(c2, '#c9ced8', 3); c2.restore(); } } : {},
    expr: { boca: sorri ? 'risada' : t > 70 ? 'aberta' : 'sorriso', bocaA: 0.8, sobY: 0.12, palpebra: sorri ? 0.35 : 0 } }, t);
  // mesa em primeiro plano
  rr(c, -40, 1330, W + 80, 60, 10); F(c, '#a7703f', 6); c.fillStyle = '#8a5a32'; c.fillRect(-40, 1385, W + 80, H); c.fillStyle = '#f6efe2'; c.fillRect(-40, 1300, W + 80, 40);
  c.strokeStyle = 'rgba(200,60,60,.35)'; c.lineWidth = 8; for (let x = -40; x < W + 80; x += 60) { c.beginPath(); c.moveTo(x, 1300); c.lineTo(x, 1340); c.stroke(); }
  // pratos chegando
  const prato = (t0, x, desenhar, nome) => { if (t < t0 - 0.3) return; const k = easeOut(prog(t, t0 - 0.3, t0)), y = lerp(1180, 1310, k);
    c.save(); c.translate(x + (1 - k) * 160, y); elipse(c, 0, 0, 140, 38); F(c, '#ffffff', 5); elipse(c, 0, -4, 108, 26); F(c, '#eef2f4', 3); desenhar(c);
    for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; c.lineWidth = 5; c.beginPath(); c.moveTo(-30 + i * 30, -40 - u * 90); c.quadraticCurveTo(-10 + i * 30, -60 - u * 90, -30 + i * 30, -80 - u * 90); c.stroke(); }
    c.restore(); etqPop(c, t, t0 + 0.05, nome, x, 1398, { tam: 40, cor: '#ffd43b', fundo: '#1d1a2b' }); };
  c.restore();
  c.save(); c.translate(W / 2, 1030); c.scale(zoom, zoom); c.translate(-W / 2, -1200);
  prato(70.02, 190, c => { S.peixe(c, 0, -14, 1.7, '#e8a23a', 1, 0); c.strokeStyle = '#8a5a20'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 16 - 6, -30); c.lineTo(i * 16 + 6, 2); c.stroke(); } }, 'PEIXE DE RIO');
  prato(71.3, 540, c => { elipse(c, 0, -16, 92, 30); F(c, '#fbf3d6', 4); for (const [x, y] of [[-40, -22], [0, -30], [40, -18], [-10, -10], [62, -26]]) { circulo(c, x, y, 13); F(c, '#f2b21e', 3); } }, 'ARROZ COM PEQUI');
  prato(72.5, 890, c => { elipse(c, 0, -14, 90, 28); F(c, '#e9c47a', 4); const R = rng(4); for (let i = 0; i < 26; i++) { circulo(c, (R() - 0.5) * 150, -14 + (R() - 0.5) * 36, 3); c.fillStyle = '#b88a3a'; c.fill(); }
    for (const [x, y] of [[-30, -20], [20, -24], [50, -12]]) { elipse(c, x, y, 18, 9); F(c, '#f7d36a', 3); } }, 'FAROFA DE BANANA');
  c.restore();
  A.luz(c, { x: 900, y: 300, cor: '255,235,190', forca: 0.25, raio: 1000, tom: '#ffb070', tomA: 0.05, chao: 0.2 });
}, 'fade');

// 20 — lazer: cachoeiras --------------------------------------------------------------------------------
cena('20-cachoeira', 73.95, 77.7, (c, t, lt) => {
  const z = chaves(lt, [[0, 0.95], [3.75, 1.08]]);
  S.ceu(c, ['#4aa8e0', '#9fd9f2', '#e3f5f0']);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  luzCena(null);
  S.ceu(c, ['#4aa8e0', '#9fd9f2', '#e3f5f0']); S.nuvens(c, t, 201, 3, 120, 330, 8);
  // mata distante em perspectiva aérea
  S.morros(c, -200, 1300, 470, 200, '#8fc0a0', 203); A.nevoa(c, 250, 480, '230,248,250', 0.5);
  // paredão de pedra com queda d'água
  poli(c, [[-100, 1250], [-100, 420], [160, 360], [380, 400], [700, 380], [980, 420], [1200, 380], [1200, 1250]]); F(c, '#8a7a6a');
  c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 7; i++) c.fillRect(-100 + i * 200, 420, 60, 830);
  // musgo e samambaias escorrendo pela pedra
  { const R2 = rng(205); for (let i = 0; i < 26; i++) { const x = -60 + R2() * 1240, y = 460 + R2() * 760; if (x > 360 && x < 720) continue; elipse(c, x, y, 30 + R2() * 40, 12 + R2() * 10); c.fillStyle = i % 2 ? 'rgba(80,140,70,.7)' : 'rgba(60,120,60,.6)'; c.fill(); } }
  c.save(); c.translate(0, 430); for (let i = 0; i < 10; i++) S.arvore(c, -60 + i * 140, 220 + (i % 3) * 50, ['#3f9a4a', '#2f8a3a'][i % 2], t, i + 4); c.restore();
  c.save(); c.translate(0, 400);
  rr(c, 380, -30, 320, 900, 30); c.fillStyle = grad(c, 0, 0, 0, 900, [[0, '#cfefff'], [1, '#7fd0ef']]); c.fill(); F(c, null, 5);
  c.save(); rr(c, 380, -30, 320, 900, 30); c.clip(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 7; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const x = 400 + i * 26; for (let k = 0; k < 6; k++) { const y = ((t * 520 + k * 170 + i * 61) % 1000) - 60; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y + 80); c.stroke(); } } c.restore();
  c.restore();
  // arco-íris na névoa da queda
  c.save(); c.globalAlpha = 0.28 + 0.06 * Math.sin(t * 1.5); c.lineWidth = 16; ['#ff5a48', '#ffb13b', '#ffe45a', '#6be36b', '#5fb6ec', '#8a6ad6'].forEach((col, i) => { c.beginPath(); c.arc(540, 1350, 380 - i * 16, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = col; c.stroke(); }); c.restore();
  // poço
  S.agua(c, -100, 1250, W + 200, 700, t, '#3fb3d6', '#1f7fa8');
  A.nevoa(c, 1080, 1320, '240,252,255', 0.55);
  for (let i = 0; i < 8; i++) { const u = ((t * 0.8 + i / 8) % 1); elipse(c, 540 + (i - 4) * 30, 1260, 60 + u * 220, 14 + u * 40); c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`; c.lineWidth = 4; c.stroke(); }
  for (let i = 0; i < 14; i++) { const R = rng(i + 9); circulo(c, 380 + R() * 320, 1240 - ((t * 200 + R() * 120) % 120), 10 + R() * 18); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); }
  // pedra à esquerda, Davi salta; samambaias no primeiro plano direito
  poli(c, [[-100, 1300], [-100, 1060], [120, 1030], [250, 1080], [300, 1300]]); F(c, grad(c, 0, 1030, 0, 1300, [[0, '#8f7f6a'], [1, '#5f5040']]));
  elipse(c, 60, 1050, 110, 18); c.fillStyle = 'rgba(90,150,70,.75)'; c.fill();
  for (let i = 0; i < 7; i++) { const a = -2.4 + i * 0.28 + Math.sin(t * 1.4 + i) * 0.04; c.save(); c.translate(1060, 1270); c.rotate(a); elipse(c, 120, 0, 130, 22); F(c, i % 2 ? '#3f8f3f' : '#2f7a33', 3.5); c.restore(); }
  const k = prog(t, 75.9, 76.55), salto = t > 75.9;
  if (t < 76.55) { const x = lerp(110, 420, easeInOut(k)), y = 1050 - Math.sin(k * Math.PI) * 260 + (k > 0.5 ? (k - 0.5) * 300 : 0);
    const sq = t < 75.9 ? 1 - 0.18 * Math.sin(prog(t, 75.55, 75.9) * Math.PI) : 1.1;
    c.save(); c.translate(x, y); c.rotate(salto ? k * 0.4 : 0); c.translate(-x, -y);
    ator(c, davi, { x, y, sq, sombra: false, bracos: salto ? { E: { a: 2.8, b: 0.1 }, D: { a: 2.8, b: 0.1 } } : { E: { a: 0.6, b: 0.4 }, D: { a: 0.6, b: 0.4 } }, olhar: { x: 0.7, y: 0.6 },
      expr: { boca: salto ? 'risada' : 'sorriso', sobY: 0.1 } }, t); c.restore();
    if (k > 0.75) { c.save(); c.beginPath(); c.rect(0, 1250, W, 800); c.clip(); S.agua(c, -100, 1250, W + 200, 700, t, '#3fb3d6', '#1f7fa8', false); c.restore(); } }
  if (t >= 76.5) { const k2 = prog(t, 76.5, 77.2); const R = rng(5);
    for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.15 + R() * 0.7), v = 150 + R() * 320; const x2 = 440 + Math.cos(a) * v * k2, y2 = 1250 + Math.sin(a) * v * k2 + 600 * k2 * k2;
      if (k2 < 1) { circulo(c, x2, y2, 10 + R() * 10); c.fillStyle = `rgba(230,250,255,${1 - k2})`; c.fill(); } }
    if (t > 76.95) { const e = easeOut(prog(t, 76.95, 77.3)); c.save(); c.beginPath(); c.rect(0, 0, W, 1262); c.clip();
      ator(c, davi, { x: 440, y: 1262 + lerp(260, 0, e) + 110, bracos: { E: { a: 2.4, b: 0.4 }, D: { a: 2.6 + Math.sin(t * 10) * 0.2, b: 0.2 } }, expr: { boca: 'risada', palpebra: 0.3 } }, t); c.restore();
      elipse(c, 440, 1265, 110, 18); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.stroke(); } }
  c.restore();
  A.raios(c, 700, -80, t, { cor: '255,250,220', a: 0.12, n: 7, ang0: Math.PI * 0.62, leque: 0.9, seed: 20 });
  A.particulas(c, t, { seed: 207, n: 36, cor: '240,252,255', y0: 900, y1: 1400, vy: -14, a: 0.7 });
  A.passaros(c, t - 73.95, { seed: 209, n: 3, x: 900, y: 300, vel: -50, esc: 0.9, cor: 'rgba(220,40,40,.9)' });
  A.luz(c, { x: 700, y: 80, cor: '255,250,220', forca: 0.25, raio: 1000, chao: 0.15 });
  etqPop(c, t, 76.5, 'CACHOEIRAS', W / 2, 320, { tam: 76, cor: '#5fe0f0', fundo: '#1d1a2b', acento: '#5fe0f0' });
});

// 21 — rios cristalinos ------------------------------------------------------------------------------------
cena('21-rio', 77.7, 79.22, (c, t, lt) => {
  luzCena(null);
  c.fillStyle = grad(c, 0, 0, 0, 700, [[0, '#57b7e6'], [1, '#c6ecf7']]); c.fillRect(0, 0, W, 700);
  S.nuvens(c, t, 211, 2, 280, 420, 8); S.morros(c, -100, 1200, 600, 160, '#8fc0a0', 213); A.nevoa(c, 450, 640, '230,248,250', 0.45);
  c.save(); c.translate(0, 712); for (let i = 0; i < 9; i++) S.arvore(c, -40 + i * 140 + (i % 2) * 30, 190 + (i % 3) * 40, ['#3f9a4a', '#2f8a3a', '#4aa84f'][i % 3], t, i + 20); c.restore();
  // água transparente com fundo de pedrinhas
  c.fillStyle = grad(c, 0, 700, 0, H, [[0, '#7fe0e8'], [0.4, '#3fc4d6'], [1, '#1f9ab8']]); c.fillRect(0, 700, W, H - 700);
  const R = rng(3); for (let i = 0; i < 120; i++) { const y = 1000 + R() * 900; elipse(c, R() * W, y, 10 + R() * 26, 6 + R() * 12); c.fillStyle = ['rgba(200,170,120,.55)', 'rgba(150,140,120,.5)', 'rgba(230,210,170,.5)'][i % 3]; c.fill(); }
  // cáusticas
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3; for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = 900 + ((i * 53) % 900); c.beginPath(); c.arc(x + Math.sin(t * 2 + i) * 14, y, 26 + (i % 3) * 8, 0.3, 2.6); c.stroke(); }
  // plantas aquáticas balançando no fundo
  for (let i = 0; i < 16; i++) { const x = (i * 71 + 20) % W, base = 1920 - (i % 3) * 40, h = 160 + (i % 4) * 60; c.beginPath(); c.moveTo(x - 10, base);
    c.quadraticCurveTo(x + Math.sin(t * 1.5 + i) * 40, base - h * 0.6, x + Math.sin(t * 1.5 + i + 1) * 30, base - h); c.quadraticCurveTo(x + 10 + Math.sin(t * 1.5 + i) * 30, base - h * 0.5, x + 12, base); c.closePath(); F(c, i % 2 ? 'rgba(70,150,90,.85)' : 'rgba(90,170,80,.8)', 3); }
  // feixes de sol atravessando a água
  A.raios(c, 700, 640, t, { cor: '230,255,255', a: 0.14, n: 8, ang0: Math.PI * 0.55, leque: 0.8, comp: 1400, seed: 21 });
  for (let i = 0; i < 6; i++) S.peixe(c, ((i * 230 + t * (60 + i * 15)) % (W + 300)) - 150, 1050 + i * 120, 1 + (i % 2) * 0.4, ['#f08a3a', '#f2c23a', '#9ad06a'][i % 3], 1, t + i);
  // bolhas
  { const R2 = rng(215); for (let i = 0; i < 18; i++) { const x = R2() * W, y = 1900 - ((t * (60 + R2() * 60) + R2() * 1100) % 1100); circulo(c, x + Math.sin(t * 3 + i) * 6, y, 4 + R2() * 7); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.stroke(); } }
  // Davi boiando, cabeça para fora d'água
  c.save(); c.beginPath(); c.rect(0, 0, W, 760); c.clip();
  ator(c, davi, { x: 540 + Math.sin(t * 1.2) * 20, y: 760 + 250 + Math.sin(t * 2.3) * 6, s: 1.25, sombra: false, bracos: { E: { a: 1.6, b: 0.3 }, D: { a: 1.6, b: 0.3 } }, olhar: { x: 0.3, y: 0.9 }, expr: { boca: 'sorriso', sobY: 0.1 } }, t);
  c.restore();
  c.save(); c.globalAlpha = 0.55; c.beginPath(); c.rect(0, 760, W, 600); c.clip(); ator(c, davi, { x: 540 + Math.sin(t * 1.2) * 20, y: 760 + 250 + Math.sin(t * 2.3) * 6, s: 1.25, bracos: { E: { a: 1.6, b: 0.3 }, D: { a: 1.6, b: 0.3 } }, olhar: { x: 0.3, y: 0.9 }, expr: { boca: 'sorriso' } }, t); c.restore();
  c.fillStyle = 'rgba(160,235,245,.35)'; c.fillRect(0, 760, W, 600);
  for (let i = 0; i < 4; i++) { const u = ((t * 0.6 + i / 4) % 1); elipse(c, 540, 762, 140 + u * 260, 14 + u * 22); c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; c.lineWidth = 4; c.stroke(); }
  // brilhos na superfície
  { const R2 = rng(217); for (let i = 0; i < 24; i++) { const x = R2() * W, y = 765 + R2() * 40, tw = Math.max(0, Math.sin(t * 4 + i * 2.3)); if (tw > 0.6) S.estrela(c, x, y, 10 * tw, 'rgba(255,255,255,.9)'); } }
  A.luz(c, { x: 700, y: 300, cor: '230,255,255', forca: 0.2, raio: 1000, chao: 0.25 });
  etqPop(c, t, 78.0, 'ÁGUA CRISTALINA', W / 2, 330, { tam: 70, cor: '#5fe0f0', fundo: '#1d1a2b', acento: '#5fe0f0' });
});

// 22 — Chapada dos Guimarães --------------------------------------------------------------------------------
cena('22-chapada', 79.22, 80.84, (c, t, lt) => {
  const z = chaves(lt, [[0, 1.12], [1.62, 1.0]]);
  S.ceu(c, ['#3f8fd0', '#8fcbee', '#f3e2c0']);
  c.save(); c.translate(W / 2, 1100); c.scale(z, z); c.translate(-W / 2, -1100 + 200);
  S.ceu(c, ['#3f8fd0', '#8fcbee', '#f3e2c0']); S.nuvens(c, t, 51, 4, 150, 500, 10);
  // chapadões distantes azulados (perspectiva aérea)
  poli(c, [[-200, 1300], [-200, 760], [200, 740], [260, 700], [980, 690], [1040, 730], [1300, 740], [1300, 1300]]); F(c, '#c9a0a0', 3); A.nevoa(c, 640, 1100, '240,225,215', 0.55);
  // paredões de arenito vermelho com topo plano
  const pared = (x0, x1, top, cor) => { poli(c, [[x0, 1400], [x0 + 30, top + 40], [x0 + 60, top], [x1 - 60, top], [x1 - 30, top + 30], [x1, 1400]]); F(c, cor);
    c.save(); poli(c, [[x0, 1400], [x0 + 30, top + 40], [x0 + 60, top], [x1 - 60, top], [x1 - 30, top + 30], [x1, 1400]]); c.clip(); c.strokeStyle = 'rgba(90,20,10,.3)'; c.lineWidth = 5;
    for (let y = top + 50; y < 1400; y += 70) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y + 10); c.stroke(); } for (let x = x0 + 80; x < x1; x += 130) { c.beginPath(); c.moveTo(x, top); c.lineTo(x - 20, 1400); c.stroke(); } c.restore();
    c.fillStyle = '#4f9a3a'; c.fillRect(x0 + 60, top - 22, x1 - x0 - 120, 24); };
  pared(-200, 420, 560, '#c4573b'); pared(600, 1300, 480, '#b84a32');
  // luz rasante do fim de tarde nas faces
  c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = grad(c, -200, 0, 1300, 0, [[0, 'rgba(255,220,150,.6)'], [1, 'rgba(60,20,40,.5)']]); c.fillRect(-200, 470, 1500, 930); c.restore();
  // véu d'água entre os paredões
  rr(c, 470, 640, 90, 700, 20); c.fillStyle = 'rgba(230,248,255,.9)'; c.fill(); F(c, null, 4);
  c.strokeStyle = 'rgba(160,210,235,.9)'; c.lineWidth = 4; for (let k = 0; k < 8; k++) { const y = 640 + ((t * 400 + k * 90) % 700); c.beginPath(); c.moveTo(490, y); c.lineTo(492, y + 50); c.moveTo(530, y + 30); c.lineTo(532, y + 80); c.stroke(); }
  A.nevoa(c, 1050, 1330, '235,245,240', 0.5);
  c.fillStyle = '#3f8a3a'; c.fillRect(-200, 1300, W + 400, 200); c.save(); c.translate(0, 1330); for (let i = 0; i < 12; i++) S.arvore(c, -150 + i * 120, 140 + (i % 3) * 30, '#2f7a33', t, i + 60); c.restore();
  A.passaros(c, lt, { seed: 221, n: 3, x: 100, y: 700, vel: 70, esc: 1.0, cor: 'rgba(220,50,40,.95)' });
  c.restore();
  A.raios(c, 100, 120, t, { cor: '255,235,190', a: 0.1, n: 8, ang0: Math.PI * 0.3, leque: 1.0, seed: 22 });
  // mirante em primeiro plano com a família
  c.fillStyle = grad(c, 0, 1250, 0, H, [[0, '#c4a676'], [1, '#9a7c52']]); c.fillRect(0, 1250, W, H - 1250);
  c.strokeStyle = 'rgba(90,60,30,.25)'; c.lineWidth = 3; for (let y = 1270, k = 0; y < H; k++, y += 22 + k * 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  rr(c, -20, 1150, W + 40, 18, 6); F(c, '#8a5a32'); for (let x = 30; x < W; x += 150) { rr(c, x, 1150, 16, 100, 4); F(c, '#8a5a32'); } rr(c, -20, 1200, W + 40, 12, 5); F(c, '#8a5a32', 3);
  luzCena(1, 0.18);
  const o = { x: 0, y: -0.6 };
  ator(c, pai, { x: 290, y: 1345, s: 1.05, bracos: { D: { a: 1.6 + Math.sin(t * 2) * 0.05, b: -0.2 }, E: { a: 0.2, b: 0.2 } }, olhar: { x: 0.6, y: -0.6 }, virar: 0.3, expr: { boca: 'sorriso' } }, t);
  ator(c, mae, { x: 800, y: 1345, s: 1.05, bracos: { E: { a: 0.4, b: 1.8 }, D: { a: 0.4, b: 1.8 } }, olhar: { x: -0.4, y: -0.6 }, virar: -0.2, expr: { boca: 'risada' } }, t);
  ator(c, davi, { x: 560, y: 1360, s: 1.05, bracos: { E: { a: 2.7, b: 0.1 }, D: { a: 2.7, b: 0.1 } }, olhar: o, expr: { boca: 'risada', sobY: 0.15 } }, t);
  A.luz(c, { x: 100, y: 120, cor: '255,230,180', forca: 0.3, raio: 1000, tom: '#ffb070', tomA: 0.05, chao: 0.15 });
  etqPop(c, t, 79.4, 'CHAPADA DOS GUIMARÃES', W / 2, 330, { tam: 64, cor: '#ffd43b', fundo: '#1d1a2b', acento: '#ffd43b' });
}, 'fade');

// 23 — Pantanal ao entardecer -------------------------------------------------------------------------------------
cena('23-pantanal', 80.84, 83.56, (c, t, lt) => {
  const z = chaves(lt, [[0, 1.0], [2.7, 1.1]]);
  c.save(); c.translate(W / 2, 1000); c.scale(z, z); c.translate(-W / 2 - lt * 25, -1000);
  S.ceu(c, S.CEU.tarde, 0, 1050); S.sol(c, 700, 880, 120, t, '#ffe2a0', 'rgba(255,170,90,');
  S.morros(c, -200, 1400, 1050, 70, '#5a4a6a', 2);
  S.agua(c, -200, 1050, W + 400, 900, t, '#e8a070', '#6a5a8a');
  c.fillStyle = 'rgba(255,220,150,.5)'; for (let i = 0; i < 10; i++) c.fillRect(640 + Math.sin(t * 2 + i) * 30 - (40 - i * 3), 1070 + i * 26, 2 * (40 - i * 3), 8);
  for (let i = 0; i < 6; i++) { c.save(); c.translate(-100 + i * 260 + (i % 2) * 60, 1060); S.palmeira(c, 0, 360 + (i % 3) * 90, t, i + 70, '#2a3a2a'); c.restore(); }
  c.fillStyle = '#2f3f2a'; for (let i = 0; i < 6; i++) elipse(c, -100 + i * 260, 1060, 120, 16), c.fill();
  // vitórias-régias e aguapés
  for (let i = 0; i < 14; i++) { const x = -100 + (i * 113) % 1400, y = 1120 + (i % 5) * 60, r = 30 + (i % 3) * 14; elipse(c, x, y, r * 1.5, r * 0.35); F(c, i % 2 ? '#3f6a3a' : '#4a7a3f', 3); if (i % 4 === 0) { circulo(c, x + 10, y - 8, 9); F(c, '#f0a0c0', 2.5); } }
  A.nevoa(c, 960, 1130, '255,200,170', 0.4);
  A.passaros(c, lt, { seed: 231, n: 7, x: 200, y: 420, vel: 30, esc: 0.8, cor: 'rgba(40,25,40,.7)' });
  S.tuiuiu(c, -200 + lt * 520, 520 - Math.sin(lt * 1.2) * 60, 1.2, t);
  S.tuiuiu(c, -420 + lt * 480, 640 - Math.sin(lt * 1.4) * 40, 0.8, t + 0.4);
  S.jacare(c, 860, 1180, 1.3, t);
  c.restore();
  // barco com pai e Davi
  const by = 1290 + Math.sin(t * 2) * 8, bx = 420 + lt * 30;
  c.save(); c.beginPath(); c.rect(0, 0, W, by - 40); c.clip();
  luzCena(null);
  ator(c, pai, { x: bx - 150, y: by + 150, bracos: { D: { a: 0.7, b: 1.2 }, E: { a: 0.3, b: 1.4 } }, props: { D: c2 => { c2.save(); c2.rotate(-0.9); rr(c2, -6, -200, 12, 360, 4); F(c2, '#8a5a32', 3); c2.restore(); } }, olhar: { x: 0.6, y: -0.5 }, virar: 0.3, expr: { boca: 'sorriso' } }, t);
  ator(c, davi, { x: bx + 120, y: by + 110, bracos: { E: { a: 2.4, b: 0.2 }, D: { a: 0.3, b: 0.3 } }, olhar: { x: -0.4, y: -0.9 }, cabecaRot: -0.1, expr: { boca: 'o', olhoS: 1.12, sobY: 0.15 } }, t);
  c.restore();
  c.beginPath(); c.moveTo(bx - 360, by - 40); c.lineTo(bx + 330, by - 40); c.quadraticCurveTo(bx + 300, by + 60, bx + 220, by + 70); c.lineTo(bx - 300, by + 70); c.quadraticCurveTo(bx - 360, by + 30, bx - 360, by - 40); c.closePath(); F(c, '#8a5a32');
  c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 340, by); c.lineTo(bx + 310, by); c.stroke();
  // reflexo do barco e marolas
  c.save(); c.globalAlpha = 0.25; c.fillStyle = '#3a2a3a'; elipse(c, bx - 20, by + 110, 330, 30); c.fill(); c.restore();
  for (let i = 0; i < 3; i++) { const u = ((t * 0.5 + i / 3) % 1); c.strokeStyle = `rgba(255,230,190,${0.5 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 380 - u * 160, by + 80 + u * 20); c.lineTo(bx - 300 - u * 120, by + 80 + u * 20); c.stroke(); }
  A.luz(c, { x: 700, y: 880, cor: '255,180,110', forca: 0.4, raio: 1000, tom: '#ff8a50', tomA: 0.06, chao: 0.22 });
  etqPop(c, t, 83.04, 'PANTANAL', W / 2, 330, { tam: 80, cor: '#5fe0f0', fundo: '#1d1a2b', acento: '#5fe0f0' });
}, 'fade');

// 24 — Contraste: três realidades ----------------------------------------------------------------------------------
cena('24-contraste', 83.56, 92.25, (c, t, lt) => {
  // 1ª parte: Davi pensativo ao entardecer
  if (t < 86.85) {
    const cam = camChao(0, 1345, chaves(t, [[83.56, 1.1], [86.85, 1.35]]));
    luzCena(-1, 0.22);
    S.ceu(c, S.CEU.tarde); A.estrelasCeu(c, t, { seed: 241, n: 40, y1: 500, a: prog(t, 83.56, 86.85) * 0.8 }); S.sol(c, 540, 1000, 110, t, '#ffd9a0', 'rgba(255,170,90,');
    A.raios(c, 540, 1000, t, { cor: '255,190,130', a: 0.1, n: 10, ang0: -Math.PI * 0.5, leque: 2.6, seed: 24 });
    camada(c, cam, 200, () => { S.morros(c, -4000, 4000, 0, 400, '#6a4a6a', 41); });
    A.nevoa(c, yChao(cam, 200) - 200, yChao(cam, 200) + 40, '255,170,140', 0.4);
    camada(c, cam, 60, () => { S.colheitadeira(c, -m(16), 0, t); for (let i = 0; i < 5; i++) S.casa(c, 10 + i * 5.5, 4.5, 2.8, { cor: '#8a7aa0', telhado: '#4a3a5a', noite: true, seed: i + 70 }); A.redeEletrica(c, [m(7), m(19), m(31)], m(8.5), { t, cor: '#4a3a50' }); });
    solo(c, cam, ['#8a6a5a', '#6a4a4a']);
    A.tufos(c, cam, -2, 30, 60, { seed: 243, cor: '#5a3a3a', t, alt: 46 });
    A.passaros(c, t - 83.56, { seed: 245, n: 6, x: 100, y: 640, vel: 50, esc: 0.8, cor: 'rgba(40,20,40,.8)' });
    camada(c, cam, 0, () => { ator(c, davi, { x: 0, y: 0, virar: 0.2, olhar: { x: 0.5, y: -0.6 }, cabecaRot: 0.08, bracos: { D: { alvo: { x: 26, y: -268 } }, E: { a: 0.5, b: 1.6 } }, expr: { boca: 'neutra', sob: 0.4, sobY: 0.03 } }, t);
      interrog(c, 130, -470, prog(t, 84.3, 84.8) * (1 - prog(t, 86.5, 86.85)), 110, '#fff'); });
    A.luz(c, { x: 540, y: 1000, cor: '255,170,110', forca: 0.35, raio: 900, tom: '#a050a0', tomA: 0.05, chao: 0.25 });
    vinhetaCor(c, '#2a1a3a', 0.12);
    return;
  }
  c.fillStyle = gradR(c, W / 2, H / 2, 100, 1200, [[0, '#26223a'], [1, '#0e0c16']]); c.fillRect(0, 0, W, H);
  A.particulas(c, t, { seed: 247, n: 40, cor: '255,220,170', vy: -10, a: 0.35 });
  const painel = (i, t0, cor, fn, rotulo, corR) => {
    const y0 = 250 + i * 375, h = 360, k = easeOut(prog(t, t0, t0 + 0.4)); if (k <= 0) return;
    c.save(); c.translate((1 - k) * (i % 2 ? W : -W), 0); rr(c, 40, y0, W - 80, h, 22); c.save(); c.clip(); fn(c, y0, h); c.restore(); F(c, null, 8);
    etiqueta(c, rotulo, W / 2, y0 + h - 40, { tam: 44, cor: corR, fundo: '#1d1a2b' }); c.restore();
  };
  painel(0, 87.0, '#e8b21c', (c, y0, h) => { c.fillStyle = grad(c, 0, y0, 0, y0 + h, [[0, '#f0b86a'], [1, '#fdf0cf']]); c.fillRect(0, y0, W, h); c.fillStyle = '#d9b44a'; c.fillRect(0, y0 + h * 0.62, W, h);
    c.save(); c.translate(540 - (t - 87) * 60, y0 + h * 0.86); c.scale(0.33, 0.33); S.colheitadeira(c, 0, -t * 3, t); c.restore(); cifrao(c, t, 87.4, 900, y0 + 120); }, 'RIQUEZA DO AGRONEGÓCIO', '#ffd43b');
  painel(1, 89.0, '#3fa346', (c, y0, h) => { c.fillStyle = grad(c, 0, y0, 0, y0 + h, [[0, '#57b7e6'], [1, '#c6ecf7']]); c.fillRect(0, y0, W, h);
    c.save(); c.translate(0, y0 + h * 0.75); for (let i = 0; i < 9; i++) S.arvore(c, i * 140, 200 + (i % 3) * 40, ['#3f9a4a', '#2f8a3a'][i % 2], t, i); c.restore();
    S.agua(c, 0, y0 + h * 0.75, W, h * 0.3, t); S.tuiuiu(c, 200 + (t - 89) * 140, y0 + 90, 0.6, t); S.jacare(c, 820, y0 + h * 0.82, 0.8, t); }, 'DIVERSIDADE NATURAL', '#6be36b');
  painel(2, 90.56, '#c4573b', (c, y0, h) => { c.fillStyle = grad(c, 0, y0, 0, y0 + h, [[0, '#8a5a4a'], [1, '#d9a06e']]); c.fillRect(0, y0, W, h);
    for (let k = 0; k < 8; k++) { const u = ((t * 0.2 + k / 8) % 1); circulo(c, 200 + k * 100, y0 + h * 0.6 - u * 260, 40 + u * 90); c.fillStyle = `rgba(90,70,60,${0.4 * (1 - u)})`; c.fill(); }
    c.save(); c.translate(60, y0 + h * 0.9); c.scale(0.2, 0.2); for (let i = 0; i < 5; i++) S.casa(c, 1 + i * 5.3, 4.4, 2.7, { cor: ['#e8b48a', '#c9d48a', '#b9cfe0', '#e8a0a0', '#d9b48a'][i], telhado: '#8a7a6a', simples: true, seed: i + 30 }); c.restore();
    c.fillStyle = '#7a6a58'; c.fillRect(0, y0 + h * 0.9, W, h); }, 'PROBLEMAS SOCIAIS', '#ff6b5a');
}, 'whip');

// 25 — "E aí, você gostaria de nascer no Mato Grosso?" ------------------------------------------------------------
cena('25-pergunta', 92.25, 95.25, (c, t, lt) => {
  c.fillStyle = gradR(c, W / 2, 700, 50, 1400, [[0, '#f7c66c'], [0.55, '#e07b39'], [1, '#7a2f3a']]); c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.35; S.mapa(c, W / 2 + 120, 700, 1.0, { realce: 1, outros: false, corPais: '#f2b06a', corMT: '#fff1c2' }); c.restore();
  c.save(); c.translate(W / 2, 960); c.rotate(t * 0.1); c.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -100); c.lineTo(1500, 100); c.fill(); } c.restore();
  A.particulas(c, t, { seed: 251, n: 50, cor: '255,240,200', vy: -14, a: 0.55 });
  c.fillStyle = grad(c, 0, 1345, 0, H, [[0, 'rgba(90,30,40,.0)'], [1, 'rgba(90,30,40,.45)']]); c.fillRect(0, 1345, W, H);
  const cam = camChao(0, 1345, chaves(lt, [[0, 1.6], [3, 1.72]]));
  luzCena(null);
  camada(c, cam, 0, () => {
    sombraChao(c, 0, 0, m(0.55), m(0.08), 0.35);
    const dar = prog(lt, 0.05, 0.4) * (1 - prog(lt, 1.0, 1.3)), incl = prog(lt, 1.8, 2.2);
    ator(c, davi, { x: 0, y: 0, cabecaRot: incl * 0.14, olhar: { x: 0, y: 0 },
      bracos: { E: { a: lerp(0.15, 1.0, dar), b: lerp(0.1, -1.4, dar) }, D: incl > 0 ? { alvo: { x: 40, y: -250 } } : { a: lerp(0.15, 1.0, dar), b: lerp(0.1, -1.4, dar) } },
      expr: { boca: dar > 0.3 ? 'dentes' : 'sorriso', sobY: dar * 0.15 + incl * 0.1, sob: incl * 0.3 } }, t);
  });
  A.luz(c, { x: W / 2, y: 700, cor: '255,220,160', forca: 0.25, raio: 900, chao: 0.15 });
  interrog(c, W / 2 + 280, 640, prog(t, 94.55, 95.0), 200);
  interrog(c, W / 2 - 300, 760, prog(t, 94.7, 95.1), 140, '#fff');
}, 'whip');

// 26 — CTA: comenta e segue -----------------------------------------------------------------------------------------
cena('26-cta', 95.25, 101.3, (c, t, lt) => {
  luzCena(null);
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#1c2550'], [0.6, '#2e2f66'], [1, '#43306e']]); c.fillRect(0, 0, W, H);
  A.estrelasCeu(c, t, { seed: 261, n: 70, y1: H, a: 0.6 });
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gradR(c, W / 2 - 40, 640, 40, 700, [[0, 'rgba(120,160,255,.35)'], [1, 'rgba(120,160,255,0)']]); c.fillRect(0, 0, W, H); c.restore();
  poeira(c, t, 9, 50, 'rgba(255,240,200,', -16);
  c.fillStyle = grad(c, 0, 1300, 0, H, [[0, 'rgba(10,8,30,0)'], [1, 'rgba(10,8,30,.5)']]); c.fillRect(0, 1300, W, H);
  // mapa com estados piscando e "?"
  const mz = pop(t - 95.3);
  c.save(); c.translate(W / 2 - 40, 640); c.scale(mz, mz); c.translate(-(W / 2 - 40), -640);
  S.mapa(c, W / 2 - 40, 640, 0.62, { realce: 1 });
  const R = rng(11); for (let i = 0; i < 7; i++) { const px = W / 2 - 40 + (R() - 0.5) * 420, py = 640 + (R() - 0.5) * 380, k = prog(t, 95.9 + i * 0.15, 96.3 + i * 0.15);
    if (k > 0) { c.save(); c.translate(px, py); c.scale(mola(k * 2), mola(k * 2)); textoC(c, '?', 0, 0, { tam: 64, cor: i % 2 ? '#fff' : '#ffd43b', lw: 8, borda: TINTA }); c.restore(); } }
  c.restore();
  // balão de comentário
  { const k = pop(t - 95.3); if (k > 0) { c.save(); c.translate(860, 330); c.scale(k, k); c.rotate(Math.sin(t * 3) * 0.05);
    rr(c, -120, -80, 240, 150, 40); F(c, '#ffffff', 7); poli(c, [[-40, 66], [-70, 120], [10, 66]]); F(c, '#ffffff', 7); c.fillStyle = '#ffffff'; c.fillRect(-46, 58, 60, 14);
    for (let i = 0; i < 3; i++) { circulo(c, -50 + i * 50, -5, 15); c.fillStyle = '#24305e'; c.fill(); } c.restore(); } }
  // botão seguir
  const bk = pop(t - 98.74), apertado = t > 99.2;
  if (bk > 0) { c.save(); c.translate(W / 2 + 170, 1060); c.scale(bk * (t > 99.1 && t < 99.3 ? 0.9 : 1), bk * (t > 99.1 && t < 99.3 ? 0.9 : 1));
    rr(c, -230, -62, 460, 124, 62); F(c, apertado ? '#3fa346' : '#e23b3b', 7); textoC(c, apertado ? '✓ SEGUINDO' : '+ SEGUIR', 0, 4, { tam: 70, cor: '#fff', lw: 0, sombra: false }); c.restore(); }
  const cam = camChao(0, 1345, 1.15);
  camada(c, cam, 0, () => {
    let D = { a: 0.15, b: 0.1 }, E = { a: 0.15, b: 0.1 };
    if (t < 98.5) D = { alvo: { x: 190, y: -330 + Math.sin(t * 5) * 6 } };   // aponta o mapa/balão
    else if (t < 99.6) D = { alvo: { x: lerp(190, 150, prog(t, 98.8, 99.15)), y: lerp(-300, -255, prog(t, 98.8, 99.15)) } };
    else D = { a: 2.7 + Math.sin(t * 11) * 0.3, b: -0.2 };   // tchau
    sombraChao(c, m(-0.75), 0, m(0.55), m(0.08), 0.4);
    ator(c, davi, { x: m(-0.75), y: 0, virar: t < 99.6 ? 0.35 : 0, olhar: t < 98.5 ? { x: 0.8, y: -0.8 } : t < 99.6 ? { x: 0.7, y: -0.4 } : { x: 0, y: 0 },
      bracos: { D, E }, expr: { boca: t > 99.6 ? 'risada' : 'sorriso', sobY: 0.1 } }, t);
  });
  vinhetaCor(c, '#000', prog(t, 100.75, 101.3));
});
