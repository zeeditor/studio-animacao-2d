// Palavras alinhadas → visemas e legendas
import fs from 'fs'; import { fileURLToPath } from 'url'; import { lerp, cl } from './lib.js';
const f = n => fileURLToPath(new URL('../audio/' + n, import.meta.url));
export const PAL = JSON.parse(fs.readFileSync(f('palavras.json')));
const FIMSIL = [1.29, 5.93, 7.44, 9.97, 17.27, 22.71, 24.82, 26.31, 30.23, 31.3, 33.15, 35.3, 36.19, 37.97, 45.28, 49.21, 50.72, 58.39, 61.94, 64.04, 68.04, 72.16, 73.78, 79.84, 84.73, 88.19, 90.95, 92.7, 93.97, 96.24, 97.14];
for (const s of FIMSIL) { const w = PAL.find(p => p.inicio > s - .06 && p.inicio < s + .45); const q = PAL.indexOf(w); if (w && (q === 0 || PAL[q - 1].fim <= s + .02)) w.inicio = s; }
const V = { X: [48, 0, 0], A: [48, 62, 0], E: [60, 34, 0], O: [32, 52, 1], U: [24, 32, 1], M: [50, 0, 0], F: [46, 11, 0], S: [52, 17, 0], L: [48, 27, 0] };
const mp = ch => /[aáâãà]/.test(ch) ? 'A' : /[eéêií]/.test(ch) ? 'E' : /[oóôõ]/.test(ch) ? 'O' : /[uú]/.test(ch) ? 'U' : /[mbp]/.test(ch) ? 'M' : /[fv]/.test(ch) ? 'F' : /[szcçjxg]/.test(ch) ? 'S' : 'L';
const seq = []; for (const p of PAL) { const ls = [...p.texto.toLowerCase().replace(/[^a-zà-ú]/g, '')].filter(x => x !== 'h'); const ws = ls.map(l => /[aeiouáâãàéêíóôõú]/.test(l) ? 2 : 1), tot = ws.reduce((a, b) => a + b, 0); let t = p.inicio; ls.forEach((l, i) => { const d = (p.fim - p.inicio) * ws[i] / tot; seq.push([t, t + d, mp(l)]); t += d; }); }
const bruto = t => { const s = seq.find(q => t >= q[0] && t < q[1]); return V[s ? s[2] : 'X']; };
export function boca(t) { const o = [0, 0, 0]; const k = [-.045, -.02, .01, .035, .06]; for (const d of k) { const v = bruto(t + d); for (let i = 0; i < 3; i++) o[i] += v[i] / k.length; } return { w: o[0], o: o[1] < 5 ? 0 : o[1], r: o[2] }; }
