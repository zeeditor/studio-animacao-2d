// capa (versão 2) — uso: node cenas/capa2.mjs saida.png
import fs from 'node:fs';
import { createCanvas, W, H, INK, S, C, TAU, rr, el, ln, shp, vg, glow, at, txt, put, AMB, rng } from './core.mjs';
import { person, CH, F, HE, EXPR } from './rig.mjs';
import * as P from './props.mjs';
import { cidade } from './cenas.mjs'; import { DEC, montar } from './decor.mjs'; import { acabamento } from './render.mjs';
const cv = createCanvas(W, H), g = cv.getContext('2d'), t = 12.4;
AMB.t = t; AMB.sombra = null; AMB.reflexo = 0; EXPR.panico = { ...EXPR.assustado, op: 1, w: 1 };
const L = montar(cidade(1, 5)(), DEC[87.95]);
/** desenha num canvas próprio e cola com contorno (efeito recorte) */
function recorte(fn, cor, r) { const a = createCanvas(W, H), q = a.getContext('2d'); fn(q); const b = createCanvas(W, H), k = b.getContext('2d'); k.drawImage(a, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = cor; k.fillRect(0, 0, W, H); g.save(); g.shadowColor = 'rgba(20,0,30,.6)'; g.shadowBlur = 40; g.drawImage(b, 0, 0); g.restore(); for (let i = 0; i < 40; i++) g.drawImage(b, r * C(i / 40 * TAU), r * S(i / 40 * TAU)); g.drawImage(a, 0, 0); }
// fundo: céu quente, raios, cidade ao longe e coração de néon
g.fillStyle = vg(g, 0, H, '#3a0838', '#c01f4e', '#ff7a3c', '#5a0f4a'); g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1080); for (let i = 0; i < 32; i++) { g.rotate(TAU / 32); if (i % 2) { g.fillStyle = 'rgba(255,214,120,.2)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, -1900); g.lineTo(150, -1900); g.fill(); } } g.restore();
g.save(); g.globalAlpha = .55; g.translate(0, 330); g.filter = 'blur(5px)'; put(g, L.mid); g.filter = 'none'; g.restore();
g.fillStyle = vg(g, 300, 1920, 'rgba(150,15,70,.25)', 'rgba(90,5,70,.55)', 'rgba(40,0,50,.85)'); g.fillRect(0, 0, W, H);
glow(g, 540, 1060, 900, '#ffb04a', .85);
const luz = (side, o = {}) => ({ c: '#ffd07a', a: .4, sh: '#4a0f4a', sa: .45, side, ...o });
// noiva misteriosa
AMB.rim = 0; recorte(q => { person(q, { ch: CH.helena, of: HE.noiva, x: 850, y: 2010, s: 1.0, t, expr: 'neutro', look: [0, 0], hl: [-120, -430], hr: [150, -430], tilt: -.05, light: luz(1, { sh: '#5a2a7a', sa: .6 }) });
  at(q, 860, 1072, 1, -.05, g => { shp(g, 'M0,-340 C-250,-340 -335,-120 -326,60 C-320,280 -380,480 -430,680 Q-320,632 -225,690 Q-110,636 0,692 Q110,636 225,690 Q320,632 430,680 C380,480 320,280 326,60 C335,-120 250,-340 0,-340Z', vg(g, -340, 690, '#ffffff', '#e6d3f2', '#b99ad6'), 13); for (const x of [-190, -100, 100, 190]) ln(g, `M${x * .55},-250 Q${x * 1.25},60 ${x * 1.7},640`, 'rgba(120,80,160,.3)', 8); for (let i = -4; i < 5; i++) P.flor(g, i * 54, -268 + i * i * 8, 2.3, i % 2 ? '#fff' : '#ff8fae', '#ffd34a'); txt(g, '?', 95, 70, 400, '#e01f45', { f: 'Anton', w: 400, lw: 34 }); }); }, '#3a0838', 6); AMB.rim = undefined;
// protagonista em close
const X = 455, Y = 2205, K = 1.1, mao = [[-262, -430], [262, -430]];
recorte(q => { person(q, { ch: CH.prot, of: F.smoking, x: X, y: Y, s: K, t, expr: 'panico', look: [.75, -.1], tilt: -.05, hl: mao[0], hr: mao[1], gl: 'segura', gr: 'segura', light: luz(1),
  face: g => { for (const [x, y, r, k] of [[-205, -90, .3, 1.9], [-238, 60, .2, 1.5], [196, -150, -.3, 1.7], [-120, -190, .2, 1.2]]) at(g, x, y, k, r, g => { shp(g, 'M0,-24 C-14,-4 -14,16 0,18 C14,16 14,-4 0,-24Z', '#7fd0ff', 5); el(g, -4, 6, 3, 5, '#fff'); }); } });
}, '#ffffff', 11);
// antebraços à frente, punhos cerrados e algemas de aliança
const braco = d => { // d = -1 esquerda, 1 direita; eixo y local aponta para a mão
  const ex = X + d * 292, ey = 1750, hx = X + d * 176, hy = 1474, a = Math.atan2(hx - ex, ey - hy), n = Math.hypot(hx - ex, hy - ey);
  at(g, ex, ey, 1, a, g => {
    ln(g, `M0,0 V${-n + 20}`, INK, 104); ln(g, `M0,0 V${-n + 20}`, CH.prot.skin, 80);
    ln(g, 'M0,10 V-62', INK, 142); ln(g, 'M0,10 V-62', '#34303f', 118); ln(g, `M${-d * 32},10 V-60`, '#4a4458', 26); rr(g, -72, -126, 144, 46, 16, '#fbf7f2', 11); el(g, d * 40, -103, 9, 9, '#ffd34a', 5);
    // aliança: parte de trás, pulso, parte da frente
    const y = -n + 106, E = (r0, r1) => { g.beginPath(); g.ellipse(0, y, 92, 36, 0, r0, r1); };
    g.lineCap = 'butt'; E(0, TAU); g.strokeStyle = INK; g.lineWidth = 50; g.stroke(); g.strokeStyle = '#b86f10'; g.lineWidth = 28; g.stroke();
    g.fillStyle = CH.prot.skin; g.fillRect(-40, y - 62, 80, 62); ln(g, `M-46,${y - 64} V${y} M46,${y - 64} V${y}`, INK, 11);
    E(-.12, Math.PI + .12); g.strokeStyle = INK; g.lineWidth = 50; g.stroke(); g.strokeStyle = vg(g, y - 20, y + 54, '#fff3a8', '#ffc52e', '#d98a14'); g.lineWidth = 29; g.stroke(); g.beginPath(); g.ellipse(0, y - 5, 92, 36, 0, 1.7, 2.7); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.stroke();
    at(g, d * 14, y + 34, 1.15, 0, g => { shp(g, 'M-34,-16 L-18,-36 H18 L34,-16 L0,26Z', '#c8f3ff', 9); ln(g, 'M-34,-16 H34 M-12,-16 L0,22 L12,-16', '#5ab4e0', 5); });
    // punho
    at(g, 0, -n, 1, 0, g => { el(g, 0, 0, 80, 72, CH.prot.skin, 12); el(g, -d * 24, -26, 34, 22, 'rgba(255,240,214,.45)'); for (let i = -1; i < 2; i++) ln(g, `M${i * 34 - 2},-46 q8,24 0,46`, INK, 8); rr(g, -46, 2, 84, 38, 19, CH.prot.skin, 10); });
  });
  const k = (n - 106) / n, c = 92; return [ex + (hx - ex) * k - d * c * Math.cos(a), ey + (hy - ey) * k - d * c * Math.sin(a)];
};
const A1 = braco(-1), A2 = braco(1), N = 5;
for (const par of [0, 1]) for (let i = par; i < N; i += 2) { const u = (i + .5) / N, x = A1[0] + (A2[0] - A1[0]) * u, y = A1[1] + (A2[1] - A1[1]) * u + 44 * S(Math.PI * u), a = Math.atan2(44 * Math.PI * C(Math.PI * u), A2[0] - A1[0]), w = (A2[0] - A1[0]) / N + 26, h = par ? 18 : 42; at(g, x, y, 1, a, g => { rr(g, -w / 2, -h / 2, w, h, h / 2, null, 27); rr(g, -w / 2, -h / 2, w, h, h / 2, null, 13, '#ffc52e'); }); }
P.brilho(g, X - 345, 1500, 1.2, '#ffffff'); P.brilho(g, X + 340, 1490, 1, '#ffffff');
// pétalas desfocadas em primeiro plano
const r = rng(21); g.filter = 'blur(5px)'; for (const [x, y, k] of [[60, 1180, 3.4], [40, 1700, 5], [1030, 1760, 5.5], [930, 1850, 3], [180, 1860, 3.6], [1040, 800, 3]]) at(g, x, y, k, r() * 6, g => shp(g, 'M0,-16 C16,-10 16,10 0,18 C-16,10 -16,-10 0,-16Z', '#ff7a9a', 0)); g.filter = 'none';
P.vinheta(g, .5, '#2a0430');
acabamento(g, { cor: ['#ffc070', '#5a0a6a', .25], brilho: .22 }, t); g.setTransform(1, 0, 0, 1, 0, 0);
// título
const tit = (s, y, tam, c1, c2) => at(g, 540, y, 1, -.035, g => { const o = { f: 'Anton', w: 400 }; for (let i = 20; i >= 0; i -= 4) txt(g, s, 0, i, tam, INK, { ...o, lw: 50 }); for (let i = 12; i > 0; i -= 2) txt(g, s, 0, i, tam, '#8a0f2e', { ...o, lw: 14, ink: '#8a0f2e' }); txt(g, s, 0, 0, tam, vg(g, -tam * .45, tam * .45, c1, c2), o); });
tit('OBRIGADO', 402, 192, '#ffffff', '#ffe3ea'); tit('A CASAR!', 632, 236, '#fff27a', '#ffb01f');
// selo
at(g, 146, 880, .9, -.16, g => { let d = ''; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, q = i % 2 ? 128 : 150; d += `${i ? 'L' : 'M'}${q * C(a)},${q * S(a)} `; } shp(g, d + 'Z', '#e01f45', 13); el(g, 0, 0, 108, 108, null, 5, '#fff'); txt(g, 'AOS', 0, -78, 38, '#fff', { f: 'Anton', w: 400 }); txt(g, '25', 0, 4, 100, '#ffe27a', { f: 'Anton', w: 400 }); txt(g, 'ANOS', 0, 78, 38, '#fff', { f: 'Anton', w: 400 }); });
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
