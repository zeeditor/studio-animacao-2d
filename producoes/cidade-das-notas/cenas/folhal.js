// folha de contato: node folha.js saida.png colunas t1 t2 ...
import { createCanvas } from './lib.js'; import { legenda } from "./legenda.js"; import { setC } from "./lib.js"; import { quadro } from './main.js'; import fs from 'fs';
const [out, col, ...ts] = process.argv.slice(2), n = +col, w = Math.floor(1950 / n), h = Math.round(w * 16 / 9), cv = createCanvas(1080, 1920), c = cv.getContext('2d'), o = createCanvas(w * n, h * Math.ceil(ts.length / n)), x = o.getContext('2d');
ts.forEach((t, i) => { quadro(c, +t); setC(c); c.setTransform(1,0,0,1,0,0); legenda(+t); x.drawImage(cv, (i % n) * w, Math.floor(i / n) * h, w - 4, h - 4); x.fillStyle = '#fff'; x.font = '26px Baloo'; x.fillText(t, (i % n) * w + 8, Math.floor(i / n) * h + 28); }); fs.writeFileSync(out, o.toBuffer('image/jpeg', 88));
