// uso: node render.mjs quadros 1.0,2.5 pasta | node render.mjs video a b saida.mp4 | node render.mjs folha
import * as P from './props.mjs';
import { createCanvas, W, H, FPS, clamp, S, sm, rng, DIR, layer, put, AMB, rgba, vg, M } from './core.mjs';
import { CENAS } from './cenas.mjs'; import { DEC, montar } from './decor.mjs'; import { legenda } from './legendas.mjs';
import fs from 'node:fs'; import { spawn } from 'node:child_process';
const A = createCanvas(W, H), B = createCanvas(W, H), ga = A.getContext('2d'), gb = B.getContext('2d');
const cache = new Map(), FC = new Map();
// granulação sutil de papel
const N = createCanvas(W, H); { const g = N.getContext('2d'), d = g.createImageData(W, H), r = rng(42); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 7; } g.putImageData(d, 0, 0); }
const BL = createCanvas(W / 4, H / 4), BM = createCanvas(W / 4, H / 4);
/** brilho das áreas claras + gradação de cor da cena */
export function acabamento(g, D, t) {
  const b = BL.getContext('2d'), m = BM.getContext('2d'); b.globalCompositeOperation = 'copy'; b.filter = 'none'; b.drawImage(g.canvas, 0, 0, W / 4, H / 4); b.globalCompositeOperation = 'multiply'; b.drawImage(BL, 0, 0); b.drawImage(BL, 0, 0); b.globalCompositeOperation = 'source-over';
  m.globalCompositeOperation = 'copy'; m.filter = 'blur(9px)'; m.drawImage(BL, 0, 0); m.filter = 'none';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'screen'; g.globalAlpha = D.brilho ?? .3; g.drawImage(BM, 0, 0, W, H); g.globalAlpha = 1;
  const [a1, a2, k] = D.cor || ['#ffd9a0', '#2a1a6a', .3]; g.globalCompositeOperation = 'soft-light'; g.fillStyle = vg(g, 0, H, rgba(a1, k), rgba(a1, k * .2), rgba(a2, k * 1.15)); g.fillRect(0, 0, W, H); g.restore();
}
function cena(g, c, t) {
  const D = DEC[c.a] || {}; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; AMB.t = t; AMB.sombra = D.sombra || null; AMB.reflexo = D.reflexo || 0;
  if (!cache.has(c)) { if (cache.size > 2) cache.delete(cache.keys().next().value); AMB.sombra = null; AMB.reflexo = 0; cache.set(c, montar(c.build ? c.build() : {}, D)); AMB.sombra = D.sombra || null; AMB.reflexo = D.reflexo || 0; }
  g.save(); if (D.foco) { const [x, y, z] = D.foco(t, t - c.a); g.translate(540, 900); g.scale(z, z); g.translate(-x, -y); }
  g.save(); c.draw(g, t, cache.get(c), t - c.a); g.restore(); if (D.frente) { g.save(); D.frente(g, t, t - c.a); g.restore(); }
  const fr = D.fr ?? c.fr; if (fr) { if (!FC.has(fr)) { const nit = layer(g => P.FRENTE[fr](g)); FC.set(fr, layer(g => { g.filter = 'blur(4px)'; put(g, nit); g.filter = 'none'; })); } const u = (t - c.a) / (c.b - c.a), z = 1 + .06 * u; g.save(); g.translate(540, 1900); g.scale(z, z); g.rotate(.006 * S(t * 1.1)); g.translate(-540 + 40 - 80 * u, -1900 + 40); put(g, FC.get(fr)); g.restore(); }
  g.restore(); acabamento(g, D, t);
}
export function quadro(t) { A.width = W; B.width = W; // zera o histórico de desenho
  let i = CENAS.findIndex(c => t < c.b); if (i < 0) i = CENAS.length - 1;
  const c = CENAS[i], tr = c.tr || 'fade', d = c.d ?? (tr === 'corte' ? 0 : .3), p = CENAS[i - 1];
  const k = d ? (t - (c.a - d / 2)) / d : 1, n = CENAS[i + 1], dn = n ? (n.d ?? ((n.tr || 'fade') === 'corte' ? 0 : .3)) : 0;
  let X = null, Y = null, kk = 1, T = tr;
  if (p && k < 1) { X = p; Y = c; kk = k; } else if (n && dn && t > n.a - dn / 2) { X = c; Y = n; kk = (t - (n.a - dn / 2)) / dn; T = n.tr || 'fade'; }
  if (!X) cena(ga, c, t); else {
    kk = clamp(kk); const e = sm(kk);
    if (T === 'chicote' || T === 'sobe') { const v = T === 'sobe'; const q = kk < .5 ? 2 * kk * kk : 1 - 2 * (1 - kk) * (1 - kk); cena(gb, X, t); const G = quadroG(); G.setTransform(1, 0, 0, 1, 0, 0); const bl = Math.sin(Math.PI * kk); const dx = v ? 0 : -W * q, dy = v ? -H * q : 0; const cop = createCanvas(W, H), cg = cop.getContext('2d'); cg.drawImage(B, 0, 0); cena(gb, Y, t); G.drawImage(cop, dx, dy); G.drawImage(B, dx + (v ? 0 : W), dy + (v ? H : 0));
      // borrão contínuo: médias sucessivas com deslocamentos em potência de 2 (sem cópias visíveis)
      cg.setTransform(1, 0, 0, 1, 0, 0); let o = 150 * bl; while (o > .75) { o /= 2; cg.globalCompositeOperation = 'copy'; cg.drawImage(G.canvas, 0, 0); G.globalAlpha = .5; G.drawImage(cop, v ? 0 : o, v ? o : 0); G.globalAlpha = 1; } }
    else if (T === 'iris') { cena(ga, X, t); cena(gb, Y, t); ga.setTransform(1, 0, 0, 1, 0, 0); ga.save(); ga.beginPath(); const R = 1300 * e; ga.arc(540, c.iy || 900, R, 0, 7); ga.clip(); ga.drawImage(B, 0, 0); ga.restore(); ga.strokeStyle = '#fff'; ga.lineWidth = 26 * (1 - e); ga.beginPath(); ga.arc(540, 900, R, 0, 7); ga.stroke(); }
    else if (T === 'flash') { cena(ga, kk < .5 ? X : Y, t); ga.setTransform(1, 0, 0, 1, 0, 0); ga.fillStyle = `rgba(255,250,235,${Math.sin(Math.PI * kk) * .92})`; ga.fillRect(0, 0, W, H); }
    else { cena(ga, X, t); cena(gb, Y, t); ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalAlpha = e; ga.drawImage(B, 0, 0); ga.globalAlpha = 1; }
  }
  ga.setTransform(1, 0, 0, 1, 0, 0); const f = Math.round(t * FPS); ga.drawImage(N, 0, 0);
  legenda(ga, t); return A;
}
const quadroG = () => ga;
const [, , m, ...a] = process.argv;
if (m === 'quadros') { fs.mkdirSync(a[1], { recursive: true }); for (const t of a[0].split(',')) fs.writeFileSync(`${a[1]}/${(+t).toFixed(2).padStart(5, '0')}.jpg`, quadro(+t).toBuffer('image/jpeg', 90)); }
if (m === 'folha') { const ts = a[0].split(',').map(Number), n = +a[2] || 5, s = +a[3] || .34, w = W * s | 0, h = H * s | 0, c = createCanvas(n * w, Math.ceil(ts.length / n) * h), g = c.getContext('2d'); ts.forEach((t, i) => { const q = quadro(t); g.imageSmoothingQuality = 'high'; g.drawImage(q, i % n * w, (i / n | 0) * h, w, h); g.fillStyle = '#fff'; g.fillRect(i % n * w, (i / n | 0) * h, 74, 24); g.fillStyle = '#000'; g.font = '20px Inter'; g.fillText(t.toFixed(2), i % n * w + 4, (i / n | 0) * h + 19); }); fs.writeFileSync(a[1], c.toBuffer('image/jpeg', 92)); }
if (m === 'video') {
  const f0 = +a[0], f1 = +a[1]; const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-threads', '2', a[2]], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now(); for (let f = f0; f < f1; f++) { const b = Buffer.from(quadro(f / FPS).data()); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if ((f - f0) % 100 === 99) console.log(a[2], f, ((Date.now() - t0) / (f - f0 + 1)).toFixed(0) + 'ms/q'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('ok', a[2]);
}
