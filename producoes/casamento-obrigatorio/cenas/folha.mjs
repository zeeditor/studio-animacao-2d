import { createCanvas, W, H } from './core.mjs'; import { person, CH, F, HE, EXPR } from './rig.mjs'; import fs from 'node:fs';
const c = createCanvas(2000, 2050), g = c.getContext('2d'); g.fillStyle = '#c8d2d7'; g.fillRect(0, 0, 2000, 2050);
const fs1 = Object.keys(F); fs1.forEach((k, i) => person(g, { x: 90 + i * 165, y: 420, s: .28, ch: CH.prot, of: F[k], t: 1, expr: Object.keys(EXPR)[i] }));
Object.keys(CH).slice(1).forEach((k, i) => person(g, { x: 100 + (i % 11) * 180, y: 840 + (i / 11 | 0) * 420, s: .28, ch: CH[k], t: 1 + i * .1, expr: Object.keys(EXPR)[(i + 3) % 19] }));
Object.keys(HE).forEach((k, i) => person(g, { x: 100 + i * 180, y: 1640, s: .28, ch: CH.helena, of: HE[k], t: 1 }));
for (let i = 0; i < 8; i++) person(g, { x: 110 + i * 170, y: 2030, s: .27, ch: CH.prot, t: 1, legs: { mode: 'walk', dist: i * 52 }, look: [.8, 0], hl: [-190 + 70 * Math.sin(i / 8 * 6.28), -400], hr: [190 + 60 * Math.sin(i / 8 * 6.28), -400] });
person(g, { x: 1500, y: 2030, s: .27, ch: CH.prot, t: 1, hl: [-250, -900], hr: [60, -560], gl: 'aponta', expr: 'feliz' }); person(g, { x: 1720, y: 2030, s: .27, ch: CH.prot, of: F.moletom, t: 1, hl: [-300, -700], hr: [260, -760], gr: 'joia', expr: 'surpreso' });
fs.writeFileSync('/tmp/f.png', c.toBuffer('image/png'));
