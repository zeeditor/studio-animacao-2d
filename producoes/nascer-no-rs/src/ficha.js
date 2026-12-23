import { createCanvas } from '@napi-rs/canvas'; import fs from 'fs'; import * as C from './core.js';
const cv = createCanvas(2600, 1500), x = cv.getContext('2d'); C.setCtx(x); C.G.T = 1.2; x.fillStyle = '#cfd8e6'; x.fillRect(0, 0, 2600, 1500);
Object.keys(C.CAST).forEach((n, i) => C.ch(n, { x: 150 + (i % 8) * 330, y: i < 8 ? 720 : 1440, s: .95, aR: i % 3 ? {} : { a: 2.4, b: 2.8, open: 1 }, smile: .6, open: i % 2 ? .8 : 0 }));
fs.writeFileSync('out/ficha.png', cv.toBuffer('image/png'));
// tira da caminhada + validação
const c2 = createCanvas(2400, 640), y = c2.getContext('2d'); C.setCtx(y); y.fillStyle = '#cfd8e6'; y.fillRect(0, 0, 2400, 640);
for (let i = 0; i < 8; i++) { const w = C.walk('guri', 1 + i * .115); C.ch('guri', { x: 160 + i * 290, y: 600, s: 1.2, ...w.pose }); }
fs.writeFileSync('out/walk.png', c2.toBuffer('image/png'));
import { validarLocomocao } from './locomocao.js';
for (const n of ['guri', 'mae', 'pai']) console.log(n, JSON.stringify(validarLocomocao(t => { const w = C.walk(n, t), d = C.CAST[n], o = C.ch(n, { x: 0, y: 0, ...w.pose }); const sh = q => ({ x: q.x + w.x, y: q.y }); const m = v => ({ N: sh(v.N), F: sh(v.F) }); return { pes: { N: w.N, F: w.F }, quadris: m(o.quadris), joelhos: m(o.joelhos), tornozelos: m(o.tornozelos), geo: w.geo, coxa: w.L * .505, canela: w.L * .505, frente: 1, escala: 1.5 }; }, { de: .5, ate: 6, subamostras: 2 })));
