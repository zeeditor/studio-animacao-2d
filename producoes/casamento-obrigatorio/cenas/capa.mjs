// capa do vídeo — uso: node cenas/capa.mjs saida.png
import fs from 'node:fs';
import { createCanvas, W, H, INK, S, C, TAU, rr, el, ln, shp, vg, glow, at, txt, put, AMB, rgba, rng } from './core.mjs';
import { person, CH, F, HE } from './rig.mjs';
import * as P from './props.mjs';
import { cidade } from './cenas.mjs'; import { DEC, montar } from './decor.mjs'; import { acabamento } from './render.mjs';
const cv = createCanvas(W, H), g = cv.getContext('2d'), t = 12.4, D = DEC[87.95];
AMB.t = t; AMB.sombra = null; AMB.reflexo = 0;
const L = montar(cidade(1, 5)(), D);
// céu, raios e cidade
g.fillStyle = vg(g, 0, 1300, '#2a0f5e', '#8a1f6e', '#ff6a5a'); g.fillRect(0, 0, W, H);
g.save(); g.translate(540, 1010); for (let i = 0; i < 28; i++) { g.rotate(TAU / 28); if (i % 2) { g.fillStyle = 'rgba(255,205,140,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-170, -1800); g.lineTo(170, -1800); g.fill(); } } g.restore();
g.save(); g.translate(540, 1130); g.scale(1.12, 1.12); g.translate(-540, -970); g.filter = 'blur(3px)'; put(g, L.far); put(g, L.mid); put(g, L.chao); g.filter = 'none'; g.restore();
g.fillStyle = vg(g, 500, 1920, 'rgba(60,10,70,.15)', 'rgba(40,6,60,.6)'); g.fillRect(0, 0, W, H);
glow(g, 540, 1060, 760, '#ffb45e', .75);
// título
const tit = (s, y, tam, cor, r) => at(g, 540, y, 1, r, g => { txt(g, s, 0, 12, tam, INK, { f: 'Anton', w: 400, lw: 52 }); txt(g, s, 0, 0, tam, cor, { f: 'Anton', w: 400, lw: 34 }); });
const luz = side => ({ c: '#ffc061', a: .42, sh: '#2a0f4a', sa: .45, side });
// agente com a certidão
person(g, { ch: CH.agente, x: 160, y: 1810, s: .72, t, expr: 'determinado', look: [.8, 0], hl: [-190, -420], hr: [60, -470], light: luz(1) });
// noiva misteriosa, de véu fechado
person(g, { ch: CH.helena, of: HE.noiva, x: 915, y: 1810, s: .74, t, expr: 'neutro', look: [0, 0], hl: [-90, -500], hr: [90, -500], gl: 'segura', gr: 'segura', light: luz(-1),
  face: g => { shp(g, 'M0,-330 C-250,-330 -330,-120 -322,60 C-318,200 -350,300 -372,400 Q-280,370 -200,410 Q-100,372 0,414 Q100,372 200,410 Q280,370 372,400 C350,300 318,200 322,60 C330,-120 250,-330 0,-330Z', vg(g, -330, 410, '#ffffff', '#e9dcf2'), 12); for (const x of [-190, -95, 95, 190]) ln(g, `M${x * .55},-250 Q${x * 1.2},40 ${x * 1.4},370`, 'rgba(140,110,170,.35)', 7); for (let i = -4; i < 5; i++) P.flor(g, i * 52, -262 + i * i * 7, 2, i % 2 ? '#fff' : '#ff9ab0', '#ffd34a'); txt(g, '?', 0, 60, 330, '#d9284a', { f: 'Anton', w: 400, lw: 30 }); } });
P.buque(g, 925, 1440, 1.5);
// protagonista em pânico
person(g, { ch: CH.prot, of: F.smoking, x: 540, y: 1975, s: .87, t, expr: 'assustado', look: [0, 0], hl: [-262, -640], hr: [262, -640], light: luz(-1),
  face: g => { for (const [x, y, r] of [[-215, -110, .3], [212, -130, -.3], [-232, 40, .2]]) at(g, x, y, 1.5, r, g => shp(g, 'M0,-24 C-14,-4 -14,16 0,18 C14,16 14,-4 0,-24Z', '#8fd6ff', 5)); } });
// carimbo do prazo
at(g, 540, 1550, .97, -.06, g => { rr(g, -345, -92, 690, 196, 26, 'rgba(20,6,30,.45)', 0); rr(g, -345, -104, 690, 196, 26, '#ffd34a', 14); rr(g, -323, -82, 646, 152, 14, null, 6, '#c9244a'); txt(g, 'PRAZO: 25 ANOS', 0, 8, 104, '#c9244a', { f: 'Anton', w: 400 }); });
const r = rng(8); for (let i = 0; i < 60; i++) { const x = r() * W, y = 700 + r() * 1200; if ((x > 130 && x < 950 && y > 780 && y < 1690) || y < 860) continue; at(g, x, y, .8 + r() * .9, r() * 6, g => shp(g, 'M0,-16 C16,-10 16,10 0,18 C-16,10 -16,-10 0,-16Z', ['#ff9ab0', '#fff', '#ffd34a'][i % 3], 4)); } g.globalAlpha = 1;
P.vinheta(g, .4, '#1a0630');
acabamento(g, { cor: ['#ffb45e', '#3a0a7a', .3], brilho: .3 }, t); g.setTransform(1, 0, 0, 1, 0, 0);
tit('PROIBIDO', 412, 216, '#ffffff', -.03); tit('SER SOLTEIRO', 632, 184, '#ffd34a', -.03);
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
