// node capa.js saida.png — capa vertical 1080x1920 (conteúdo essencial no recorte 3:4 central, y 240–1680)
import fs from 'fs'; import * as l from './lib.js'; import * as p from './props.js'; import { boneco, selo, FIG, EL } from './rig.js'; import { filma, quadra } from './base.js';
const { G, F, S, D, R4: R, em, ell, poly, rgba, INK, gl, gr, brilho, vinheta, luz, rnd, createCanvas, setC } = l;
const cv = createCanvas(1080, 1920), c = cv.getContext('2d'); setC(c); const t = 3.2; G.t = t;
// fundo: rua noturna em tons frios
R(0, 0, 1080, 1920, gl(0, 1300, '#0d0a33', '#3b1a78', '#c2356e')); p.estrelas(t, 70, 700);
quadra(-150, 1270, 1.15, 5, 2, { noite: 1 }); luz('#1d1260', .62);
brilho(540, 700, 760, '#ff3a4a', .6); p.radial(540, 640, t, '#ff8a7a', .22, 34, 400);
R(0, 1262, 1080, 700, gl(1262, 1920, '#3a2a70', '#150c33'));
// multidão que filma e julga
const g = [['madame', 128, 1470, .46, 10, 'alegria'], ['moca', 952, 1470, .46, 10, 'alegria']];
g.forEach(([n, x, y, s, nota, exp], i) => { const e = x < 540; boneco({ ...filma(EL[n], x, y, s, t, i), exp, nota, notaS: 1.3, look: [e ? .9 : -.9, 0], turn: e ? .5 : -.5, ...(e ? {} : { aR: 20, bR: 10, zR: 0, objR: null, aL: 66, bL: 88, zL: 1, objL: () => em(0, -52, () => p.celCostas(92, 158, '#c23a62')) }) }); });
luz('#241058', .34);
for (const [x, y] of [[262, 1120], [818, 1120]]) brilho(x, y, 170, '#ffffff', .75);
// herói em destaque
brilho(540, 412, 420, '#ff2a3a', .7);
brilho(540, 1050, 560, '#ffb45a', .75);
boneco({ x: 540, y: 1836, s: .92, ch: FIG.oficial, exp: { w: 54, k: -36, ba: -20, by: -8, te: 1, es: 1.08 }, seed: 1, look: [0, -.75], aL: 14, bL: 4, aR: 14, bR: 4, tilt: -.03 });
// a nota: enorme, vermelha e rachada
selo(540, 428, 2.05, 0, { cor: '#e0222f', r: -.05 });
for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, q = 350 + rnd(i) * 120; em(540 + Math.cos(a) * q, 410 + Math.sin(a) * q * .55, () => S(poly([[-14, -9], [12, -14], [15, 8], [-6, 14]]), i % 2 ? '#e0222f' : '#ff7a6a', 5), .7 + rnd(i + 3) * .7, .7 + rnd(i + 3) * .7, i); }
// base escura para o título
R(0, 1180, 1080, 740, gl(1180, 1640, rgba('#0c0626', 0), rgba('#0c0626', .7), '#0c0626')); vinheta(.35, '#080320');
const tx = (s, y, tam, cor, larg, r = -.035) => { c.save(); c.translate(540, y); c.rotate(r); c.font = `${tam}px Anton`; const w = c.measureText(s).width, k = larg / w; c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#0c0614'; c.lineWidth = tam * .17; c.strokeText(s, 0, tam * .06); c.strokeText(s, 0, 0); c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); };
tx('E SE VOCÊ FOSSE', 1325, 120, '#ffffff', 690); tx('NOTA ZERO?', 1520, 230, gl(-110, 110, '#fff06a', '#ffb81f'), 960);
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
