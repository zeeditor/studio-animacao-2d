// node capa.js saida.png — capa vertical 1080x1920 (conteúdo essencial no recorte 3:4 central)
import fs from 'fs'; import * as l from './lib.js'; import * as p from './props.js'; import { boneco, FIG, EL } from './rig.js';
const { G, F, S, T, R4: R, em, ell, rgba, INK, gl, brilho, vinheta, luz, createCanvas, setC } = l;
const cv = createCanvas(1080, 1920), c = cv.getContext('2d'); setC(c); const t = 3.2; G.t = t;
R(0, 0, 1080, 1920, gl(0, 1500, '#2b1463', '#8a2f9e', '#ff7a4a')); p.radial(540, 1050, t, '#ffd98a', .3, 40, 430);
c.save(); c.globalAlpha = .55; p.skyline(1240, '#3a1a6a', 4, 620); c.restore();
em(-60, 1330, () => { p.predio(0, 0, 330, 760, { sd: 3, st: 0, noite: 1 }); p.predio(850, 0, 340, 800, { sd: 6, st: 2, noite: 1 }); });
R(0, 1320, 1080, 600, gl(1320, 1920, '#5a3a86', '#2a1848')); 
const g = [['madame', 105, 1420, .4, 10, 'esnobe'], ['ricaco', 285, 1360, .38, 10, 'esnobe'], ['executivo', 800, 1360, .38, 9, 'esnobe'], ['moca', 980, 1420, .4, 8, 'surpreso']];
for (const [n, x, y, s, nota, exp] of g) boneco({ x, y, s, ch: EL[n], exp, nota, notaS: 1.25, seed: x, look: [x < 540 ? .8 : -.8, .1], turn: x < 540 ? .4 : -.4 });
luz('#3a1a7a', .22); brilho(540, 1150, 620, '#ffd34d', .45);
F(ell(540, 1744, 250, 34), rgba(INK, .4));
boneco({ x: 540, y: 1740, s: .68, ch: FIG.oficial, exp: 'triste', nota: 0, notaS: 1.75, seed: 1, look: [0, -.9], aL: 40, bL: 70, aR: 40, bR: 70 });
vinheta(.4, '#12052e');
const tx = (s, y, tam, cor, r = -.03) => { c.save(); c.translate(540, y); c.rotate(r); c.font = `${tam}px Anton`; const w = c.measureText(s).width; if (w > 940) c.scale(940 / w, 940 / w); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#120c14'; c.lineWidth = tam * .2; c.strokeText(s, 0, 12); c.strokeText(s, 0, 0); c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); };
tx('E SE VOCÊ FOSSE', 342, 112, '#ffffff'); tx('NOTA ZERO?', 526, 206, '#ffd834');
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
