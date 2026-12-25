import { createCanvas, G, setC, W, H, Path2D } from './lib.js'; import * as A from './cenas1.js'; import * as B from './cenas2.js'; import * as C from './cenas3.js';
export const FPS = 30, DUR = 100.8;
// [início, função, transição de entrada, duração da transição]
export const CENAS = [[0, A.c1a, 'corte'], [3.55, A.c1b, 'zoom'], [5.65, A.c2, 'baixo'], [9.7, A.c3a, 'chicote'], [12.85, A.c3b, 'chicote'], [14.72, A.c3c, 'fade'], [17.1, A.c4a, 'chicote'], [19.7, A.c4b, 'corte'], [22.45, A.c5, 'iris'], [26.13, A.c6, 'chicote'], [29.96, A.c7a, 'chicote'], [33.0, A.c7b, 'zoom'], [35.05, B.c8a, 'chicote'], [38.0, B.c8b, 'zoom'], [39.6, B.c8c, 'corte'], [40.52, B.c8p, 'corte'], [41.35, B.c8d, 'chicote'], [43.0, B.c8e, 'chicote'], [45.45, B.c9a, 'chicote'], [49.05, B.c9b, 'zoom'], [50.6, B.c10a, 'chicote'], [53.12, B.c10b, 'chicote'], [56.72, B.c10c, 'corte'], [58.26, B.c11a, 'chicote'], [61.8, B.c11b, 'fade'], [63.9, B.c12a, 'chicote'], [65.95, B.c12b, 'zoom'], [67.88, C.c13a, 'fade'], [70.95, C.c13b, 'chicote'], [73.65, C.c14a, 'fade'], [77.55, C.c14b, 'zoom'], [79.62, C.c15a, 'chicote'], [81.65, C.c15b, 'corte'], [84.53, C.c16a, 'fade'], [88.06, C.c16b, 'fade'], [90.78, C.c17a, 'iris'], [96.05, C.c17b, 'chicote']];
const bA = createCanvas(W, H), bB = createCanvas(W, H), xA = bA.getContext('2d'), xB = bB.getContext('2d');
const TD = { chicote: .3, zoom: .26, fade: .4, iris: .5, baixo: .4, corte: 0 };
const des = (x, i, t) => { setC(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.save(); G.t = t; CENAS[i][1](t, t - CENAS[i][0]); x.restore(); };
export function quadro(c, t) {
  let i = 0; while (i + 1 < CENAS.length && t >= CENAS[i + 1][0]) i++;
  let ni = i, tp = 'corte', k = 1; if (i > 0) { const d = TD[CENAS[i][2]]; if (d && t < CENAS[i][0] + d / 2) { tp = CENAS[i][2]; k = .5 + (t - CENAS[i][0]) / d; } } if (tp === 'corte' && i + 1 < CENAS.length) { const d = TD[CENAS[i + 1][2]]; if (d && t > CENAS[i + 1][0] - d / 2) { ni = i + 1; tp = CENAS[ni][2]; k = .5 + (t - CENAS[ni][0]) / d; } }
  if (tp === 'corte') { des(c, i, t); return; }
  des(xA, ni - 1, t); des(xB, ni, t); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; k = Math.min(1, Math.max(0, k)); const s = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, v = 1 - Math.abs(2 * k - 1);
  if (tp === 'chicote' || tp === 'baixo') { const n = 7; for (let j = 0; j < n; j++) { c.globalAlpha = 1 / (j + 1); const o = (j / (n - 1) - .5) * 150 * v; if (tp === 'chicote') { c.drawImage(bA, -s * W + o, 0); c.drawImage(bB, W - s * W + o, 0); } else { c.drawImage(bA, 0, -s * H + o); c.drawImage(bB, 0, H - s * H + o); } } }
  else if (tp === 'fade') { c.drawImage(bA, 0, 0); c.globalAlpha = s; c.drawImage(bB, 0, 0); }
  else if (tp === 'zoom') { const n = 6, im = k < .5 ? bA : bB, z = k < .5 ? 1 + s * 1.0 : 1 + (s - 1) * -.5; for (let j = 0; j < n; j++) { const q = z * (1 + j * .025 * v); c.globalAlpha = 1 / (j + 1); c.drawImage(im, W / 2 - W * q / 2, H * .45 - H * q * .45, W * q, H * q); } }
  else if (tp === 'iris') { const o = k < .5; c.fillStyle = '#120a18'; c.fillRect(0, 0, W, H); c.save(); const r = Math.max(1, (o ? 1 - k * 2 : k * 2 - 1)) * 1150; const r2 = Math.pow(o ? 1 - k * 2 : k * 2 - 1, 1.5) * 1150 + 1; const pth = new Path2D(); pth.arc(540, 900, r2, 0, 7); c.clip(pth); c.drawImage(o ? bA : bB, 0, 0); c.restore(); }
  c.globalAlpha = 1;
}
