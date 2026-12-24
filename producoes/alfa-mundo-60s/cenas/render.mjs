// Captura rápida: node render.mjs <dirQuadros> [de] [até] [parte] [partes]  (quadros; um navegador por processo)
import fs from 'node:fs'; import { serve, open } from './shot.mjs';
const [, , dir, de = 0, ate = 1800, k = 0, n = 1] = process.argv; fs.mkdirSync(dir, { recursive: true });
const s = await serve(), [b, p] = await open(s, 'video.html'); await p.waitForFunction(() => window.__pronto, null, { timeout: 40000 });
const a = +de, z = +ate, i0 = a + Math.floor((z - a) * k / n), i1 = a + Math.floor((z - a) * (+k + 1) / n);
for (let f = i0; f < i1; f += 5) {
  const fs5 = []; for (let i = f; i < Math.min(i1, f + 5); i++) fs5.push(i);
  const r = await p.evaluate(l => { const cv = document.getElementById('cv'); return l.map(i => { __cena.seek(i / 30); return cv.toDataURL('image/png').split(',')[1]; }); }, fs5);
  fs5.forEach((i, j) => fs.writeFileSync(`${dir}/f${String(i).padStart(4, '0')}.png`, Buffer.from(r[j], 'base64')));
}
await b.close(); s.close(); console.log(`ok ${i0}-${i1}`);
