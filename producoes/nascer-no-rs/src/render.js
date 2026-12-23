// node render.js quadros t1,t2,... saida.png [escala] | node render.js video f0 f1 saida.mp4
import { createCanvas } from '@napi-rs/canvas'; import fs from 'fs'; import { spawn } from 'child_process';
import * as Z from './core.js'; import { cenas } from './cenas.js'; import { preparar } from './luz.js'; import * as O from './objetos.js';
const { W, H, OUT, G, clamp, lerp, io, back, rnd, rect, text, at, alpha, cam, setCam } = Z;
export const FPS = 30, DUR = 123.8727; const leg = JSON.parse(fs.readFileSync('audio/legendas.json'));
const cv = createCanvas(W, H), c = cv.getContext('2d'), tmp = createCanvas(W, H), tc = tmp.getContext('2d');
const vin = createCanvas(W, H); { const x = vin.getContext('2d'), g = x.createRadialGradient(540, 880, 560, 540, 960, 1240); g.addColorStop(0, 'rgba(15,6,30,0)'); g.addColorStop(1, 'rgba(15,6,30,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
const grao = createCanvas(W + 128, H + 128); { const x = grao.getContext('2d'), im = x.createImageData(W + 128, H + 128); let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; const v = (s >> 16) & 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 6; } x.putImageData(im, 0, 0); }
function legenda(T) {
  const b = leg.find(q => T >= q.a - .001 && T < q.b); if (!b) return; const linhas = b.br < b.w.length ? [b.w.slice(0, b.br), b.w.slice(b.br)] : [b.w];
  c.font = '100px Anton'; const larg = l => l.reduce((s, w) => s + c.measureText(w.t).width, 0) + (l.length - 1) * 25; const sz = Math.min(100, 100 * 900 / Math.max(...linhas.map(larg))), k = sz / 100, y0 = linhas.length === 2 ? 1432 : 1490;
  linhas.forEach((l, j) => { let x = 540 - larg(l) * k / 2; for (const w of l) { c.font = '100px Anton'; const lw = c.measureText(w.t).width * k, q = clamp((T - w.a + .04) / .16); if (q > 0) alpha(clamp(q * 2.2), () => at(x + lw / 2, y0 + j * 122 * k + (1 - io(q)) * 14, k * lerp(.8, 1, back(q)) * (w.cor !== '#ffffff' ? 1 + .06 * Math.sin(q * Math.PI) : 1), () => { c.miterLimit = 2; text(w.t, 3, 8, 100, 'rgba(10,4,20,.55)', 24, 'rgba(10,4,20,.55)'); text(w.t, 0, 0, 100, w.cor, 21, '#120a16'); })); x += lw + 25 * k; } });
}
// acabamento de imagem: grade de cor, bloom e partículas de luz (antes de vinheta e legendas)
const pq = createCanvas(270, 480), px2 = pq.getContext('2d'), pb = createCanvas(270, 480), pbx = pb.getContext('2d');
function acabamento() {
  const A = Z.AMB; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (!A.key) return; if (A.pt) O.poeira(A.pt[1], A.pt[0], A.pt[2]);
  const g = (col, a, y0, y1, m) => { c.save(); c.globalCompositeOperation = m; const q = c.createLinearGradient(A.lado > 0 ? W : 0, y0, A.lado > 0 ? 200 : W - 200, y1); q.addColorStop(0, Z.rgba(col, a)); q.addColorStop(1, Z.rgba(col, 0)); c.fillStyle = q; c.fillRect(0, 0, W, H); c.restore(); };
  g(A.g1[0], A.g1[1], 0, 1300, 'soft-light'); g(A.g1[0], A.g1[1] * .5, 0, 1100, 'screen'); g(A.g2[0], A.g2[1], H, 700, 'multiply');
  tc.clearRect(0, 0, W, H); tc.filter = 'saturate(1.16) contrast(1.06)'; tc.drawImage(cv, 0, 0); tc.filter = 'none'; c.drawImage(tmp, 0, 0);
  if (A.bloom) { px2.globalCompositeOperation = 'source-over'; px2.drawImage(cv, 0, 0, 270, 480); px2.globalCompositeOperation = 'multiply'; px2.drawImage(pq, 0, 0); px2.drawImage(pq, 0, 0); pbx.clearRect(0, 0, 270, 480); pbx.filter = 'blur(7px)'; pbx.drawImage(pq, 0, 0); pbx.filter = 'none'; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = A.bloom * .75; c.drawImage(pb, 0, 0, W, H); c.restore(); }
}
export function quadro(f) {
  const T = f / FPS; G.T = T; Z.setCtx(c); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const i = cenas.findIndex(s => T >= s[0] && T < s[1]), [a, b, tr, fn] = cenas[i], t = T - a, px = cenas[i + 1]; preparar(i); setCam(); c.save(); fn(t, b - a); Z.extras(9, true); c.restore(); acabamento();
  // borrão de movimento contínuo (64 amostras por duplicação), sem ecos de contorno
  const smear = k => { if (k <= .01) return; for (let o = 300 * k; o >= 2; o /= 2) { tc.clearRect(0, 0, W, H); tc.drawImage(cv, 0, 0); c.globalAlpha = 1; c.drawImage(tmp, -o / 2, 0); c.globalAlpha = .5; c.drawImage(tmp, o / 2, 0); } c.globalAlpha = 1; };
  if (tr === 'whip') smear(1 - clamp(t / .17)); if (px && px[2] === 'whip') smear(clamp((t - (b - a) + .13) / .13));
  c.drawImage(vin, 0, 0); c.save(); c.globalCompositeOperation = 'overlay'; c.drawImage(grao, -Math.floor(rnd(f) * 128), -Math.floor(rnd(f + .5) * 128)); c.restore();
  if (tr === 'fade') { const k = 1 - clamp(t / (i ? .28 : .2)); if (k > 0) rect(0, 0, W, H, `rgba(12,6,22,${k})`); } if (px && px[2] === 'fade') { const k = clamp((t - (b - a) + .22) / .22); if (k > 0) rect(0, 0, W, H, `rgba(12,6,22,${k})`); }
  if (tr === 'flash') { const k = 1 - clamp(t / .3); if (k > 0) rect(0, 0, W, H, `rgba(255,248,225,${k})`); }
  legenda(T); return cv;
}
const [, , modo, ...ar] = process.argv;
if (modo === 'quadros') { const ts = ar[0].split(',').map(Number), e = +(ar[2] || .35), n = Math.min(ts.length, +(ar[3] || 6)), o = createCanvas(Math.round(W * e) * n, Math.round(H * e) * Math.ceil(ts.length / n)), x = o.getContext('2d'); ts.forEach((t, i) => { x.drawImage(quadro(Math.round(t * FPS)), (i % n) * Math.round(W * e), Math.floor(i / n) * Math.round(H * e), Math.round(W * e), Math.round(H * e)); }); fs.writeFileSync(ar[1], o.toBuffer('image/png')); }
if (modo === 'video') { const [f0, f1, out] = [+ar[0], +ar[1], ar[2]]; const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-g', '60', '-threads', '1', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] }); for (let f = f0; f < f1; f++) { const d = Buffer.from(quadro(f).data()); if (!p.stdin.write(d)) await new Promise(r => p.stdin.once('drain', r)); } p.stdin.end(); await new Promise(r => p.on('close', r)); }
