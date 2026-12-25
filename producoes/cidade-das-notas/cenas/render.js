// node render.js q0 q1 prefixo — grava <prefixo>_limpo.mp4 e <prefixo>_legenda.mp4 com os quadros [q0,q1)
import { spawn } from 'child_process'; import { once } from 'events'; import { createCanvas, setC, W, H } from './lib.js'; import { quadro, FPS } from './main.js'; import { legenda } from './legenda.js';
const [q0, q1, pre] = [+process.argv[2], +process.argv[3], process.argv[4]];
const abre = n => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-g', '60', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', `${pre}_${n}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
const A = abre('limpo'), B = abre('legenda'), cv = createCanvas(W, H), c = cv.getContext('2d');
const poe = async p => { if (!p.stdin.write(Buffer.from(cv.data()))) await once(p.stdin, 'drain'); };
for (let q = q0; q < q1; q++) { const t = q / FPS; quadro(c, t); await poe(A); setC(c); c.setTransform(1, 0, 0, 1, 0, 0); legenda(t); await poe(B); if ((q - q0) % 100 === 0) console.log(q); }
const fA = once(A, 'close'), fB = once(B, 'close'); A.stdin.end(); B.stdin.end(); const r = [(await fA)[0], (await fB)[0]]; if (r.some(x => x)) process.exit(1); console.log('ok');
