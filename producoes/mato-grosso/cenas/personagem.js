// Rig 2D dos personagens (Canvas). Unidades: px de mundo a 300 px/m (escala única da produção).
// Chão do personagem = y 0 (y cresce para baixo). Corpo sempre de frente (gramática das referências);
// em caminhada as pernas trabalham de perfil, com IK anatômica de lib/web/locomocao.js.
import { ikPerna, ik2Lado } from '/lib/web/locomocao.js';
import { TINTA, LW, F, rr, elipse, circulo, membro, suave, clamp, lerp, mix, sombraChao } from './util.js';

const P = (x, y) => ({ x, y });

// ---------------- Fichas de continuidade ----------------
export const PERS = {
  davi: { nome: 'Davi', tipo: 'crianca', alturaM: 1.30, pele: '#b97a4f', peleS: '#9a6140', cabelo: '#1f1510',
    camisa: '#3fa7d6', camisaS: '#2f86b0', calca: '#c9a36b', calcaS: '#a8844f', sapato: '#e0453a', sola: '#f4efe6',
    meia: '#f4efe6', cabeloTipo: 'cachos' },
  mae: { nome: 'Ana', tipo: 'adulta', alturaM: 1.65, pele: '#d29a6c', peleS: '#b57f55', cabelo: '#4a2a18',
    camisa: '#2f9e8f', camisaS: '#247a6f', calca: '#2c3e66', calcaS: '#223152', sapato: '#7b4a2a', sola: '#5a341c',
    cabeloTipo: 'coque', saia: true },
  pai: { nome: 'José', tipo: 'adulto', alturaM: 1.75, pele: '#a8693f', peleS: '#8a5432', cabelo: '#231812',
    camisa: '#c8433a', camisaS: '#a3342d', calca: '#33507e', calcaS: '#283f64', sapato: '#6b4126', sola: '#3e2415',
    cabeloTipo: 'chapeu', bigode: true, xadrez: true, mangaLonga: true },
};

/** geometria derivada da altura (px) e do tipo */
export function geo(d) {
  if (d._g) return d._g;
  const h = d.alturaM * 300, k = d.tipo === 'crianca';
  const g = k ? {
    h, r: 74, quadril: 140, tronco: 250, cabecaC: 316, ombroY: 240, ombroX: 47, larg: 106, coxa: 70, canela: 66,
    tornH: 10, braco: 56, ante: 52, mao: 14, wPerna: 21, wBraco: 17, hx: 21, pe: 24,
  } : {
    h, r: 82 * h / 525, quadril: 0.39 * h, tronco: 0.705 * h, cabecaC: h - 82 * h / 525 * 0.98, ombroY: 0.68 * h, ombroX: 0.112 * h,
    larg: 0.25 * h, coxa: 0.193 * h, canela: 0.187 * h, tornH: 12, braco: 0.152 * h, ante: 0.137 * h, mao: 17 * h / 525,
    wPerna: 29 * h / 525, wBraco: 21 * h / 525, hx: 0.05 * h, pe: 30 * h / 525,
  };
  g.peGeo = { calcanhar: P(-g.pe * 0.42, g.tornH), ponta: P(g.pe * 1.15, g.tornH), alturaTornozelo: g.tornH };
  d._g = g; return g;
}

// ---------------- partes ----------------
function sapatoFrente(c, d, g, x, y, lado) {
  const w = g.pe * 0.95, hh = g.pe * 0.5;
  c.save(); c.translate(x + lado * g.pe * 0.18, y);
  elipse(c, 0, -hh * 0.55, w, hh * 0.75); F(c, d.sapato);
  c.beginPath(); c.ellipse(0, -hh * 0.18, w * 0.98, hh * 0.38, 0, 0.05, Math.PI - 0.05); F(c, d.sola, LW * 0.8);
  c.restore();
}
function sapatoLado(c, d, g, anc, ang, fr) {
  const L = g.pe, H = g.tornH;
  c.save(); c.translate(anc.x, anc.y); c.scale(fr, 1); c.rotate(ang);
  c.beginPath(); c.moveTo(-L * 0.5, H); c.lineTo(L * 1.2, H); c.quadraticCurveTo(L * 1.32, H * 0.1, L * 0.7, -H * 0.55);
  c.quadraticCurveTo(L * 0.2, -H * 1.1, -L * 0.42, -H * 0.9); c.quadraticCurveTo(-L * 0.6, 0, -L * 0.5, H); c.closePath(); F(c, d.sapato);
  c.beginPath(); c.moveTo(-L * 0.5, H); c.lineTo(L * 1.2, H); c.lineTo(L * 1.18, H * 0.45); c.lineTo(-L * 0.52, H * 0.45); c.closePath(); F(c, d.sola, LW * 0.7);
  c.restore();
}
function perna(c, d, g, q, j, tz, escuro) {
  const pele = escuro ? d.peleS : d.pele, calca = escuro ? d.calcaS : d.calca;
  if (d.tipo === 'crianca') {
    membro(c, [q, j, tz], g.wPerna, pele);
    const m = P(lerp(q.x, j.x, 0.78), lerp(q.y, j.y, 0.78));
    membro(c, [P(q.x, q.y - 6), m], g.wPerna + 11, calca);
    membro(c, [P(lerp(j.x, tz.x, 0.82), lerp(j.y, tz.y, 0.82)), tz], g.wPerna + 2, escuro ? '#d8d2c8' : d.meia, LW * 0.8);
  } else if (d.saia) membro(c, [q, j, tz], g.wPerna * 0.8, pele);
  else membro(c, [q, j, tz], g.wPerna, calca);
}
function braco(c, d, g, ombro, cot, mao, escuro, prop) {
  const pele = escuro ? d.peleS : d.pele, cam = escuro ? d.camisaS : d.camisa;
  if (d.mangaLonga) {
    membro(c, [ombro, cot, mao], g.wBraco + 3, cam);
  } else {
    membro(c, [ombro, cot, mao], g.wBraco, pele);
    const m = P(lerp(ombro.x, cot.x, 0.5), lerp(ombro.y, cot.y, 0.5));
    membro(c, [P(ombro.x, ombro.y - 2), m], g.wBraco + 10, cam);
  }
  if (prop) { c.save(); c.translate(mao.x, mao.y); prop(c, g); c.restore(); }
  circulo(c, mao.x, mao.y, g.mao); F(c, pele);
}
/** braço por ângulos: a = abertura do ombro (0 = pendurado, + = para fora/para cima), b = dobra do cotovelo */
export function bracoFK(g, lado, a, b, ox = 0, oy = 0) {
  const o = P(lado * g.ombroX + ox, -g.ombroY + oy);
  const cot = P(o.x + lado * Math.sin(a) * g.braco, o.y + Math.cos(a) * g.braco);
  const a2 = a + b;
  const mao = P(cot.x + lado * Math.sin(a2) * g.ante, cot.y + Math.cos(a2) * g.ante);
  return { o, cot, mao };
}
/** braço por alvo da mão (coordenadas do rig), cotovelo para fora do corpo */
export function bracoIK(g, lado, alvo, ox = 0, oy = 0) {
  const o = P(lado * g.ombroX + ox, -g.ombroY + oy);
  const r = ik2Lado(o, alvo, g.braco, g.ante, lado);
  return { o, cot: r.meio, mao: r.fim };
}

function tronco(c, d, g, resp, inc) {
  const top = -g.tronco, bot = -g.quadril + 8, w = g.larg;
  c.save();
  const pt = new Path2D();
  pt.moveTo(-w * 0.44, bot); pt.lineTo(w * 0.44, bot);
  pt.quadraticCurveTo(w * 0.52, (top + bot) / 2, w * 0.5, top + 22); pt.quadraticCurveTo(w * 0.5, top, w * 0.3, top - 2 * resp);
  pt.lineTo(-w * 0.3, top - 2 * resp); pt.quadraticCurveTo(-w * 0.5, top, -w * 0.5, top + 22); pt.quadraticCurveTo(-w * 0.52, (top + bot) / 2, -w * 0.44, bot);
  pt.closePath();
  c.fillStyle = d.camisa; c.fill(pt);
  c.save(); c.clip(pt);
  // luz lateral (luz principal vinda da esquerda-alta)
  { const gg = c.createLinearGradient(0, 0, w * 0.5, 0); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = gg; c.fillRect(-w, top - 10, 2 * w, bot - top + 20); }
  if (d.xadrez) {
    c.strokeStyle = 'rgba(80,15,15,.45)'; c.lineWidth = 7;
    for (let x = -w; x < w; x += 26) { c.beginPath(); c.moveTo(x, top - 5); c.lineTo(x, bot + 5); c.stroke(); }
    c.strokeStyle = 'rgba(255,230,210,.22)'; c.lineWidth = 5;
    for (let y = top + 12; y < bot; y += 26) { c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
  }
  if (d.tipo === 'crianca') {   // sol amarelo estampado
    const sy = top + (bot - top) * 0.45;
    c.fillStyle = '#ffd43b'; circulo(c, 0, sy, 15); c.fill();
    c.strokeStyle = '#ffd43b'; c.lineWidth = 4;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 20, sy + Math.sin(a) * 20); c.lineTo(Math.cos(a) * 27, sy + Math.sin(a) * 27); c.stroke(); }
  }
  c.restore();
  c.lineWidth = LW; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(pt);
  // gola
  c.beginPath();
  if (d.tipo === 'adulta') { c.moveTo(-w * 0.2, top - 1); c.lineTo(0, top + 26); c.lineTo(w * 0.2, top - 1); }
  else { c.moveTo(-w * 0.2, top - 1); c.quadraticCurveTo(0, top + 16, w * 0.2, top - 1); }
  c.fillStyle = d.pele; c.fill(); F(c, null, LW * 0.8);
  if (d.xadrez) {   // gola de camisa e botões
    c.beginPath(); c.moveTo(-w * 0.24, top - 2); c.lineTo(-w * 0.04, top + 24); c.lineTo(-w * 0.02, top + 2); c.closePath(); F(c, d.camisaS, LW * 0.8);
    c.beginPath(); c.moveTo(w * 0.24, top - 2); c.lineTo(w * 0.04, top + 24); c.lineTo(w * 0.02, top + 2); c.closePath(); F(c, d.camisaS, LW * 0.8);
    for (let i = 0; i < 4; i++) { circulo(c, 0, top + 45 + i * 34, 4.5); F(c, '#f2e6d0', 2); }
  }
  c.restore();
  if (d.saia) {   // saia evasê
    c.beginPath(); c.moveTo(-w * 0.45, bot - 14); c.lineTo(w * 0.45, bot - 14); c.lineTo(w * 0.6, -g.quadril * 0.42); c.lineTo(-w * 0.6, -g.quadril * 0.42); c.closePath();
    F(c, d.calca); c.beginPath(); c.moveTo(-w * 0.45, bot - 14); c.lineTo(w * 0.45, bot - 14); c.lineWidth = 6; c.strokeStyle = d.calcaS; c.stroke();
  } else if (d.tipo === 'crianca' || d.tipo === 'adulto') {   // cós
    rr(c, -w * 0.45, bot - 16, w * 0.9, 22, 6); F(c, d.calca, LW * 0.8);
    if (d.tipo === 'adulto') { rr(c, -12, bot - 14, 24, 17, 3); F(c, '#c9a227', 3); }
  }
}

function cabeca(c, d, g, p) {
  const r = g.r, e = p.expr || {}, vr = (p.virar || 0) * r * 0.16;
  const ol = p.olhar || { x: 0, y: 0 };
  // coque atrás
  if (d.cabeloTipo === 'coque') { circulo(c, 0, -r * 1.08, r * 0.36); F(c, d.cabelo); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3; c.beginPath(); c.arc(-r * 0.05, -r * 1.1, r * 0.22, 3.6, 5.2); c.stroke(); }
  // orelhas
  for (const s of [-1, 1]) { elipse(c, s * r * 0.98 + vr * 0.3, r * 0.06, r * 0.17, r * 0.21); F(c, d.pele); }
  if (d.cabeloTipo === 'coque') for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.99 + vr * 0.3, r * 0.36, r * 0.1, 0, 7); c.lineWidth = 4; c.strokeStyle = '#e8b83a'; c.stroke(); }
  // cabelo atrás (lados) da mãe
  if (d.cabeloTipo === 'coque') { elipse(c, 0, -r * 0.08, r * 1.04, r * 1.0); F(c, d.cabelo); }
  // rosto
  elipse(c, 0, 0, r, r * 0.97); F(c, d.pele);
  c.save(); elipse(c, 0, 0, r, r * 0.97); c.clip();
  c.fillStyle = (() => { const gg = c.createLinearGradient(r * 0.1, 0, r, 0); gg.addColorStop(0, 'rgba(60,20,10,0)'); gg.addColorStop(1, 'rgba(60,20,10,.16)'); return gg; })(); c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
  // bochechas
  c.fillStyle = e.corado ? 'rgba(235,70,60,.55)' : 'rgba(240,110,110,.28)';
  for (const s of [-1, 1]) { elipse(c, s * r * 0.56 + vr, r * 0.3, r * 0.17, r * 0.09); c.fill(); }
  // cabelo frente
  if (d.cabeloTipo === 'cachos') cachos(c, d, r);
  else if (d.cabeloTipo === 'coque') { c.beginPath(); c.moveTo(-r * 1.0, -r * 0.05); c.bezierCurveTo(-r * 1.02, -r * 0.95, r * 1.02, -r * 0.95, r * 1.0, -r * 0.05);
    c.bezierCurveTo(r * 0.85, -r * 0.5, r * 0.2, -r * 0.62, vr * 0.5, -r * 0.5); c.bezierCurveTo(-r * 0.2, -r * 0.62, -r * 0.85, -r * 0.5, -r * 1.0, -r * 0.05); F(c, d.cabelo);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 4; c.beginPath(); c.arc(0, -r * 0.1, r * 0.75, 3.7, 4.4); c.stroke(); }
  else if (d.cabeloTipo === 'chapeu') { c.beginPath(); c.moveTo(-r * 1.0, 0); c.quadraticCurveTo(-r * 1.02, -r * 0.55, -r * 0.7, -r * 0.6); c.lineTo(-r * 0.78, -r * 0.1); c.closePath(); F(c, d.cabelo, LW * 0.8);
    c.beginPath(); c.moveTo(r * 1.0, 0); c.quadraticCurveTo(r * 1.02, -r * 0.55, r * 0.7, -r * 0.6); c.lineTo(r * 0.78, -r * 0.1); c.closePath(); F(c, d.cabelo, LW * 0.8); }
  // olhos
  const ey = -r * 0.04 + (e.olhoY || 0) * r, ex = r * 0.36, erx = r * 0.27 * (e.olhoS || 1), ery = r * 0.33 * (e.olhoS || 1);
  const fech = clamp(Math.max(p.piscar || 0, e.palpebra || 0));
  for (const s of [-1, 1]) {
    const cx = s * ex + vr;
    elipse(c, cx, ey, erx, ery); F(c, '#fff');
    c.save(); elipse(c, cx, ey, erx, ery); c.clip();
    const px = cx + ol.x * erx * 0.42 + s * erx * 0.04, py = ey + ol.y * ery * 0.38 + ery * 0.08;
    circulo(c, px, py, r * 0.12 * (e.pupila || 1)); c.fillStyle = '#17110d'; c.fill();
    circulo(c, px - r * 0.04, py - r * 0.05, r * 0.035); c.fillStyle = '#fff'; c.fill();
    if (fech > 0.02) {   // pálpebra
      const yl = ey - ery + 2 * ery * fech;
      c.fillStyle = d.pele; c.fillRect(cx - erx - 3, ey - ery - 3, 2 * erx + 6, yl - (ey - ery) + 3);
      c.beginPath(); c.moveTo(cx - erx, yl); c.lineTo(cx + erx, yl); c.lineWidth = LW; c.strokeStyle = TINTA; c.stroke();
    }
    c.restore();
    elipse(c, cx, ey, erx, ery); F(c, null);
    // sobrancelha: sob > 0 preocupado (interno sobe), < 0 bravo (interno desce)
    const sb = e.sob || 0, sy = ey - ery - r * 0.12 - (e.sobY || 0) * r;
    const xi = cx - s * erx * 0.75, xo = cx + s * erx * 0.95;
    c.beginPath(); c.moveTo(xi, sy - sb * r * 0.14); c.quadraticCurveTo((xi + xo) / 2, sy - r * 0.06 - Math.abs(sb) * r * 0.02, xo, sy + sb * r * 0.04);
    c.lineWidth = r * 0.1; c.lineCap = 'round'; c.strokeStyle = d.cabelo === '#4a2a18' ? '#3a2012' : '#1c120c'; c.stroke();
  }
  // nariz
  c.beginPath(); c.moveTo(-r * 0.05 + vr * 1.1, r * 0.17); c.quadraticCurveTo(r * 0.05 + vr * 1.1, r * 0.25, r * 0.08 + vr * 1.1, r * 0.17);
  c.lineWidth = LW * 0.8; c.strokeStyle = 'rgba(42,27,20,.75)'; c.stroke();
  if (d.bigode) { c.beginPath(); c.moveTo(vr - r * 0.3, r * 0.4); c.quadraticCurveTo(vr - r * 0.2, r * 0.22, vr, r * 0.3); c.quadraticCurveTo(vr + r * 0.2, r * 0.22, vr + r * 0.3, r * 0.4);
    c.quadraticCurveTo(vr, r * 0.36, vr - r * 0.3, r * 0.4); F(c, d.cabelo, LW * 0.8); }
  boca(c, d, r, e, vr);
  if (e.mascara) {   // camiseta puxada sobre o nariz (fumaça)
    c.beginPath(); c.moveTo(-r * 0.82, r * 0.12); c.quadraticCurveTo(0, r * 0.02, r * 0.82, r * 0.12); c.quadraticCurveTo(r * 0.75, r * 0.85, 0, r * 0.96); c.quadraticCurveTo(-r * 0.75, r * 0.85, -r * 0.82, r * 0.12); F(c, d.camisa);
    c.strokeStyle = d.camisaS; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.5 + i * r * 0.1, r * 0.3); c.quadraticCurveTo(-r * 0.2 + i * 0.1 * r, r * 0.55, -r * 0.3 + i * r * 0.15, r * 0.8); c.stroke(); }
  }
  if (e.termometro) { c.save(); c.translate(vr + r * 0.08, r * 0.47); c.rotate(0.35); rr(c, 0, -4, r * 0.55, 8, 4); F(c, '#eef4f7', 3); circulo(c, r * 0.55, 0, 6); F(c, '#e23b3b', 3); c.restore(); }
  if (e.suor) for (let i = 0; i < Math.round(e.suor * 3); i++) {
    const sx = [-0.78, 0.74, 0.55][i] * r, sy = [-0.42, -0.5, -0.78][i] * r + ((p.t || 0) * 60 + i * 23) % 26;
    c.beginPath(); c.moveTo(sx, sy - 16); c.quadraticCurveTo(sx + 10, sy, sx, sy + 8); c.quadraticCurveTo(sx - 10, sy, sx, sy - 16); F(c, '#9fe0ff', 3);
  }
  if (d.cabeloTipo === 'chapeu' && !p.semChapeu) chapeu(c, r);
}
function cachos(c, d, r) {
  const pts = [];
  for (let i = 0; i <= 22; i++) { const a = Math.PI * (1.02 + i / 22 * 0.96); const rr2 = r * (1.06 + 0.06 * Math.abs(Math.sin(i * 1.7))); pts.push([Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.98 - r * 0.02]); }
  pts.push([r * 0.92, -r * 0.18]);
  for (let i = 0; i <= 8; i++) { const x = lerp(r * 0.88, -r * 0.88, i / 8); pts.push([x, -r * 0.5 + (i % 2 ? -r * 0.07 : r * 0.03) - Math.cos(i / 8 * Math.PI - Math.PI / 2) * r * 0.06]); }
  pts.push([-r * 0.92, -r * 0.18]);
  suave(c, pts, true, 0.6); F(c, d.cabelo);
  c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-r * 0.55 + i * r * 0.22, -r * 0.78 + (i % 2) * r * 0.1, r * 0.1, 3.4, 5.6); c.stroke(); }
}
function chapeu(c, r) {
  const y0 = -r * 0.55;
  c.beginPath(); c.moveTo(-r * 0.62, y0); c.bezierCurveTo(-r * 0.66, -r * 1.42, r * 0.66, -r * 1.42, r * 0.62, y0); c.closePath(); F(c, '#e3c07a');
  c.save(); c.clip(); c.strokeStyle = 'rgba(150,100,40,.35)'; c.lineWidth = 3;
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * r * 0.16, y0); c.lineTo(i * r * 0.12, -r * 1.4); c.stroke(); }
  c.restore();
  rr(c, -r * 0.63, y0 - r * 0.24, r * 1.26, r * 0.2, 5); F(c, '#7a4a26', LW * 0.8);
  elipse(c, 0, y0 + r * 0.02, r * 1.45, r * 0.22); F(c, '#e9c983');
  c.save(); elipse(c, 0, y0 + r * 0.02, r * 1.45, r * 0.22); c.clip(); c.strokeStyle = 'rgba(150,100,40,.3)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { elipse(c, 0, y0 + r * 0.02, r * (0.7 + i * 0.25), r * (0.1 + i * 0.04)); c.stroke(); } c.restore();
}
function boca(c, d, r, e, vr) {
  const t = e.boca || 'neutra', a = e.bocaA ?? 1, y = r * 0.47, x = vr * 1.1;
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (t === 'neutra') { c.beginPath(); c.moveTo(x - r * 0.13, y); c.quadraticCurveTo(x, y + r * 0.03, x + r * 0.13, y); c.lineWidth = LW; c.strokeStyle = TINTA; c.stroke(); }
  else if (t === 'sorriso') { c.beginPath(); c.moveTo(x - r * 0.2, y - r * 0.04); c.quadraticCurveTo(x, y + r * 0.18 * a, x + r * 0.2, y - r * 0.04); c.lineWidth = LW; c.strokeStyle = TINTA; c.stroke(); }
  else if (t === 'triste') { c.beginPath(); c.moveTo(x - r * 0.15, y + r * 0.06); c.quadraticCurveTo(x, y - r * 0.08 * a, x + r * 0.15, y + r * 0.06); c.lineWidth = LW; c.strokeStyle = TINTA; c.stroke(); }
  else if (t === 'ondulada') { c.beginPath(); c.moveTo(x - r * 0.18, y); for (let i = 1; i <= 4; i++) c.quadraticCurveTo(x - r * 0.18 + (i - 0.5) * r * 0.09, y + (i % 2 ? -1 : 1) * r * 0.05, x - r * 0.18 + i * r * 0.09, y); c.lineWidth = LW; c.strokeStyle = TINTA; c.stroke(); }
  else if (t === 'risada' || t === 'aberta') {
    const w = r * (t === 'risada' ? 0.26 : 0.17), hh = r * (t === 'risada' ? 0.24 : 0.2) * a;
    c.beginPath(); c.moveTo(x - w, y - r * 0.03); c.quadraticCurveTo(x, y - r * 0.06, x + w, y - r * 0.03); c.quadraticCurveTo(x + w * 0.8, y + hh * 1.3, x, y + hh * 1.3); c.quadraticCurveTo(x - w * 0.8, y + hh * 1.3, x - w, y - r * 0.03); c.closePath();
    F(c, '#7a1f22'); c.save(); c.clip(); elipse(c, x, y + hh * 1.25, w * 0.6, hh * 0.5); c.fillStyle = '#e86a6a'; c.fill();
    if (t === 'risada') { c.fillStyle = '#fff'; c.fillRect(x - w, y - r * 0.08, w * 2, r * 0.07); } c.restore(); F(c, null);
  } else if (t === 'o') { elipse(c, x, y + r * 0.03, r * 0.08 * a + 3, r * 0.11 * a + 3); F(c, '#7a1f22'); }
  else if (t === 'dentes') { rr(c, x - r * 0.22, y - r * 0.06, r * 0.44, r * 0.16, r * 0.06); F(c, '#fff'); c.beginPath(); c.moveTo(x - r * 0.2, y + r * 0.02); c.lineTo(x + r * 0.2, y + r * 0.02); c.lineWidth = 2.5; c.stroke(); }
}

/**
 * Desenha o personagem. pose:
 *  x, y (ponto no chão), s (escala extra), sq (squash vertical), frente (0 = de frente; ±1 = pernas de perfil)
 *  pernas: { q: P quadril (rig), N:{tornozelo, ang}, F:{tornozelo, ang} }  (caminhada; coords do rig)
 *  bracos: { E: {a,b} | {alvo}, D: ... }, props: { E: fn, D: fn }, cabecaRot, cabecaDY, corpoRot, virar
 *  expr: { sob, sobY, boca, bocaA, palpebra, olhoS, pupila, corado, suor, mascara, termometro }, olhar {x,y}, piscar, t
 */
export function desenhar(c, d, p) {
  const g = geo(d);
  c.save(); c.translate(p.x, p.y);
  const s = p.s || 1, sq = p.sq || 1; c.scale(s / Math.sqrt(sq), s * sq);
  const bx = p.pernas ? p.pernas.q.x : 0;
  sombraChao(c, bx, 0, g.larg * 0.85, g.larg * 0.14, 0.3);
  const resp = Math.sin((p.t || 0) * 2.4 + d.alturaM * 7);       // respiração
  const fr = p.frente || 0, pr = p.pernas;
  let dyQ = 0;
  // ---- pernas
  const juntas = {};
  if (pr) {
    dyQ = pr.q.y + g.quadril;
    for (const nome of ['F', 'N']) {
      const q = P(pr.q.x + (nome === 'F' ? -g.hx * 0.45 : g.hx * 0.45), pr.q.y);
      const ik = ikPerna(q, pr[nome].tornozelo, g.coxa, g.canela, fr);
      juntas[nome] = { q, joelho: ik.joelho, tornozelo: ik.tornozelo };
      if (nome === 'F') { perna(c, d, g, q, ik.joelho, ik.tornozelo, true); sapatoLado(c, { ...d, sapato: mix(d.sapato, '#000000', 0.25), sola: mix(d.sola, '#000000', 0.2) }, g, ik.tornozelo, pr[nome].ang, fr); }
      else { perna(c, d, g, q, ik.joelho, ik.tornozelo, false); sapatoLado(c, d, g, ik.tornozelo, pr[nome].ang, fr); }
    }
  } else {
    const ab = p.abertura || 0;
    for (const sgn of [-1, 1]) {
      const q = P(sgn * g.hx, -g.quadril + (p.agacha || 0)), tz = P(sgn * (g.hx + 4 + ab), -g.tornH);
      if (p.agacha) { const ik = ikPerna(q, tz, g.coxa, g.canela, sgn); perna(c, d, g, q, ik.joelho, ik.tornozelo, false); }
      else perna(c, d, g, q, P((q.x + tz.x) / 2, (q.y + tz.y) / 2), tz, false);
      sapatoFrente(c, d, g, tz.x, 0, sgn);
    }
  }
  c.save();
  c.translate(bx, dyQ + (p.agacha || 0)); c.rotate(p.corpoRot || 0);
  // ---- braço de trás (caminhada) atrás do tronco
  const B = p.bracos || {};
  const armOf = (lado, k) => { const b = B[k] || { a: 0.12, b: 0.1 }; return b.alvo ? bracoIK(g, lado, b.alvo) : bracoFK(g, lado, b.a, b.b); };
  const ladoTras = fr ? (fr > 0 ? 'E' : 'D') : null;
  if (ladoTras) { const a = armOf(ladoTras === 'E' ? -1 : 1, ladoTras); braco(c, d, g, a.o, a.cot, a.mao, true, p.props?.[ladoTras]); }
  tronco(c, d, g, resp, 0);
  // pescoço
  rr(c, -g.r * 0.17, -g.tronco - 18, g.r * 0.34, 26, 6); F(c, d.peleS, LW * 0.8);
  // cabeça
  c.save(); c.translate(0, -g.cabecaC + (p.cabecaDY || 0) + resp * 1.2); c.rotate(p.cabecaRot || 0);
  cabeca(c, d, g, p); c.restore();
  // braços da frente
  for (const [k, lado] of [['E', -1], ['D', 1]]) if (k !== ladoTras) { const a = armOf(lado, k); braco(c, d, g, a.o, a.cot, a.mao, false, p.props?.[k]); }
  c.restore();
  c.restore();
  return juntas;
}

/** caminhada: devolve dados de pernas/braços a partir de passos criados com criarPassos */
export function poseCaminhada(d, pes, t, { x0, L, T, t0, frente = 1, baixa = 7, amp = 3 }) {
  const g = geo(d);
  const u = (t - t0) / T;
  const qx = x0 - frente * L / 2 + frente * u * L;
  const qy = -g.quadril + baixa + amp * Math.cos(2 * Math.PI * u);   // mais baixo no contato do calcanhar
  const N = pes('N', t), Fp = pes('F', t);
  const sw = Math.sin(Math.PI * u);    // balanço dos braços em oposição às pernas
  return {
    pernas: { q: P(qx, qy), N: { tornozelo: N.tornozelo, ang: N.ang }, F: { tornozelo: Fp.tornozelo, ang: Fp.ang } },
    qx, swing: sw, estados: { N, F: Fp },
  };
}
