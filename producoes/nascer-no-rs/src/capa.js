// Capa do vídeo: node src/capa.js saida.png
import { createCanvas } from '@napi-rs/canvas'; import fs from 'fs';
import * as Z from './core.js'; import * as P from './props.js'; import * as O from './objetos.js';
const { W, H, G, lg, rect, poly, line, at, glow, ell, text, AMB, ch } = Z;
const cv = createCanvas(W, H), c = cv.getContext('2d'); Z.setCtx(c); G.T = 14.62; Z.setCam();
Object.assign(AMB, { key: '#ffd890', ka: .26, sh: '#3a2a80', sa: .3, rim: '#fff0c8', ra: 1, lado: 1, so: 0, sc: '#1a1040', sk: .8, sl: .25, dof: 1, ha: 0 });
// cuia de porongo (boca larga, gargalo, bojo) com a mão envolvendo pelo lado do braço
const cuiaNaMao = () => at(9, -4, .78, () => {
  const c = Z.c, F = Z.fs, sk = '#fbcfa8', L = Z.limb;
  L([[2, -64], [14, -122]], 7, '#d5d8e2', 4.5); ell(15, -124, 11, 6.5, '#e8c45a', 4.5, Z.OUT, -.3);
  c.beginPath(); c.moveTo(-42, -62); c.bezierCurveTo(-36, -40, -26, -34, -30, -18); c.bezierCurveTo(-62, 0, -56, 62, 0, 64); c.bezierCurveTo(56, 62, 62, 0, 30, -18); c.bezierCurveTo(26, -34, 36, -40, 42, -62); c.closePath();
  F(Z.lg(-56, 0, 56, 0, ['#b06a35', '#8a4a26', '#5e2d1a']), 6); c.save(); c.clip(); Z.tex('pintura', .35); c.restore();
  Z.curve([32, -6, 48, 20, 28, 46], 6, 'rgba(255,220,170,.45)');
  ell(0, -62, 44, 13, '#dfe3ec', 5.5); ell(0, -63, 35, 9, '#4f8a35', 3); ell(-8, -67, 24, 8, '#7fb84f', 0);
  Z.rr(-37, -56, 74, 13, 5, '#cfd4e0', 5);
  ell(-50, 20, 20, 34, sk, 5.5);
  // dedos: saem da palma (à esquerda) e cruzam a frente do bojo
  for (const [y, x] of [[44, 8], [29, 17], [13, 20], [-3, 14]]) L([[-50, y - 3], [-18, y + 2], [x, y]], 13, sk, 4.5);
  ell(-49, 20, 18, 31, sk, 0);
});
const lado = (pts, fn) => { c.save(); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); fn(); c.restore(); };
const A = 640, B = 440; // diagonal da divisão
lado([[-10, -10], [A, -10], [B, H + 10], [-10, H + 10]], () => {
  P.sky('#4f78b8', '#9fc0e4', '#eef4fb'); P.mount(1010, 260, '#a9bad6', 3); O.nevoa(1010, 120, '#ffffff', .6);
  P.hill(1130, 26, '#e2eaf6', 1); for (let i = 0; i < 5; i++) P.araucaria(-10 + i * 140, 1160, .6, '#4b7a70', 1);
  P.hill(1290, 12, '#f1f6fc', 3); P.enx(110, 1420, 1.25, '#f5ead2', '#a8432f', { snow: 1, on: 1 }); P.araucaria(400, 1440, 1.25, '#3a7060', 1);
  rect(-100, 1440, 900, 700, lg(0, 1440, 0, 1920, ['#fbfdff', '#c3d3ec'])); O.lampiao(60, 1560, 1.35, 1); P.neve(120, 0, 9, .95, 0, 0);
});
lado([[A, -10], [W + 10, -10], [W + 10, H + 10], [B, H + 10]], () => {
  P.sky('#d9503f', '#ff9a4d', '#ffe39a'); O.raios(900, 940, '#ffe6a8', .4, 3.14, 11, 1500); glow(900, 940, 460, '#ffd06a', .7); ell(900, 940, 105, 105, '#fff3c0', 0);
  P.hill(1130, 30, '#c9954f', 1); for (let i = 0; i < 4; i++) P.araucaria(790 + i * 110, 1200, .5, '#8a6a3a');
  P.hill(1250, 22, '#a8923f', 3); P.casa(960, 1420, 1.0, '#f0d9a8', '#a8432f', { on: 1 }); P.hill(1430, 12, '#7f9440', 5); P.cerca(1500, 560, 1200, '#8b6142', 130); O.plumas(1010, 1620, 1.5, 2); O.plumas(700, 1640, 1.1, 5);
});
line([[A, -20], [B, H + 20]], 30); line([[A, -20], [B, H + 20]], 15, '#fff2c8');
glow(540, 1300, 760, '#fff0c0', .42);
ch('guri', { x: 540, y: 2225, s: 2.85, shadow: 0, big: 1.08, browY: 1.1, smile: .7, open: .95, lx: 0, ly: -.15, tilt: -.04, blush: 1.3, aR: { a: .95, b: 2.65, open: 1 }, aL: { to: [-101, -92], bend: 1 }, hold: { L: Object.assign(() => cuiaNaMao(), { front: 1 }) } });
c.filter = 'blur(6px)'; O.moita(-30, 2060, .95, '#c3d6ea', null, 1); O.moita(1120, 2070, .95, '#7a6a2c', '#ffd23f', 5); c.filter = 'none';
rect(0, 0, W, 900, lg(0, 0, 0, 900, ['rgba(16,6,34,.62)', 'rgba(16,6,34,.34)', 'rgba(16,6,34,0)']));
const tit = (s, y, z, col) => at(540, y, 1, () => { c.miterLimit = 2; text(s, 5, 13, z, 'rgba(10,4,20,.6)', 36, 'rgba(10,4,20,.6)'); text(s, 0, 0, z, col, 34, '#120a16'); });
tit('E SE VOCÊ NASCESSE', 384, 118, '#ffffff'); tit('NO RIO GRANDE', 540, 168, '#ffd23f'); tit('DO SUL?', 716, 186, '#ffd23f');
const t = createCanvas(W, H), x = t.getContext('2d'); x.filter = 'saturate(1.18) contrast(1.06)'; x.drawImage(cv, 0, 0);
fs.writeFileSync(process.argv[2], t.toBuffer('image/png'));
