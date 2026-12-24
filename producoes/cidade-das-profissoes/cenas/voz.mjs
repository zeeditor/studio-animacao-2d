// Palavras corrigidas pelo roteiro, visemas por grafema e envelope real do áudio
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { AQUI, cl, lerp, max, min } from './base.mjs';
const A = path.join(AQUI, '../audio/'); export const DUR = 2858 / 30;
let w = JSON.parse(fs.readFileSync(A + 'narracao.palavras.json'));
w = w.flatMap(x => { const f = x.texto; if (/^determinavas/.test(f)) { const m = lerp(x.inicio, x.fim, .82); return [{ ...x, texto: 'determinava', fim: m }, { inicio: m, fim: x.fim, texto: 'as' }]; } if (f === 'estava' && x.inicio < 24.5) return [{ ...x, texto: 'tava' }]; if (f === 'empregado.') return [{ ...x, texto: 'empregado!' }]; if (f === 'Agora,') return [{ ...x, texto: 'Agora' }]; if (f === 'bizarras.') return [{ ...x, texto: 'bizarras!' }]; if (f === 'seria?') return [x]; return [x]; });
export const PAL = w;
const sr = 8000, buf = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', A + 'narracao.mp3', '-ac', '1', '-ar', '' + sr, '-f', 's16le', '-'], { maxBuffer: 1e8 }), pcm = new Int16Array(buf.buffer, buf.byteOffset, buf.length >> 1);
const hop = 80, ENV = []; for (let i = 0; i + 240 < pcm.length; i += hop) { let s = 0; for (let k = 0; k < 240; k++) s += pcm[i + k] ** 2; ENV.push(Math.sqrt(s / 240) / 32768); }
const ref = [...ENV].sort((a, b) => a - b)[Math.floor(ENV.length * .9)];
export const env = t => cl((ENV[Math.round(t * sr / hop)] || 0) / ref, 0, 1.2);
const V = { a: [54, 66, 0], e: [60, 40, 0], i: [62, 24, 0], o: [38, 58, 1], u: [26, 42, 1], m: [48, 0, 0], f: [44, 14, 0], s: [52, 20, 0], l: [46, 30, 0] };
const g = ch => { const c = ch.normalize('NFD')[0].toLowerCase(); if ('aeou'.includes(c)) return c; if ('iy'.includes(c)) return 'i'; if ('mbp'.includes(c)) return 'm'; if ('fv'.includes(c)) return 'f'; if ('szcjgxq'.includes(c)) return 's'; if (/[a-z]/.test(c)) return 'l'; return null; };
const TR = []; for (const p of w) { const l = [...p.texto].map(g).filter(Boolean), pe = l.map(v => 'aeoiu'.includes(v) ? 2 : 1), tot = pe.reduce((a, b) => a + b, 0); let t = p.inicio; l.forEach((v, i) => { const d = (p.fim - p.inicio) * pe[i] / tot; TR.push([t, t + d, v]); t += d; }); }
const em = t => { const q = TR.find(x => t >= x[0] && t < x[1]); if (!q) return [44, 0, 0]; const e = env(t), v = V[q[2]]; return [v[0], e < .1 ? 0 : v[1] * min(1.1, .35 + e * .75), v[2]]; };
export function fala(t) { const s = [-.05, -.02, .01, .04].map(d => em(t + .03 + d)), k = [.18, .32, .32, .18], r = [0, 0, 0]; s.forEach((v, i) => v.forEach((x, j) => r[j] += x * k[i])); return r[1] < 8 ? null : { w: r[0], h: r[1], o: r[2] > .55 ? 1 : 0, c: 12, open: 1 }; }
// legendas: blocos curtos por pausa/sentido
const BL = []; let cur = []; const fl = () => { if (cur.length) BL.push(cur); cur = []; };
for (const p of w) { const n = cur.reduce((a, b) => a + b.texto.length + 1, 0); if (cur.length && n + p.texto.length > 25) fl(); if (p.texto === 'e') fl(); cur.push(p); if (/[,.!?]$/.test(p.texto)) fl(); } fl();
for (let i = 1; i < BL.length; i++) { const a = BL[i - 1], b = BL[i]; while (a.length > 1 && !/[,.!?]$/.test(a.at(-1).texto) && /^(um|uma|o|os|a|as|de|da|do|que|e|para|pelos|nas|no|seu|sua|mais|em|foi|já|pelo|maior|assim|são|sem|ele|você|com|ter|se|aqui|nessa|primeiros|próprio|era|quantos)$/i.test(a.at(-1).texto)) b.unshift(a.pop()); }
export const LEG = BL.map((b, i) => ({ ini: b[0].inicio - .04, fim: min(b.at(-1).fim + .3, BL[i + 1] ? BL[i + 1][0].inicio - .04 : 99), pal: b }));
