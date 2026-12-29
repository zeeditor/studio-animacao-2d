import { INK, lerp, clamp, sm, S, C, TAU, rng, mix, rgba, dk, lt, shp, ln, el, rr, vg, hg, at, clip, blob, createCanvas, drawSprite, W, H, sh, Path2D, AMB } from './core.mjs';
import { ik2Lado, ikPerna } from '../../../lib/web/locomocao.js';
import { visema, energia } from './fala.mjs';
// ───────── expressões oficiais (16) + extras, como vetores numéricos interpoláveis
const B = { o: 1, a: 0, h: 0, w: 1, op: 0, c: .8, r: 0, ps: 1, arc: 0, bl: 0, te: 0, he: 0, as: 0, lo: 0 };
export const EXPR = {
  neutro: { c: 0, w: .6 }, sorriso: {}, feliz: { op: .45, c: 1, h: 10 }, alegria: { op: .7, c: 1, arc: 1, bl: 1, h: 16 },
  triste: { c: -.7, w: .7, a: -.75, h: 2, o: .9 }, chorando: { c: -.6, op: .55, a: -.8, arc: 1, te: 1 }, irritado: { c: -.35, w: .6, a: .7, h: -22, o: .85 },
  furioso: { c: -.7, op: .75, w: .9, a: 1.05, h: -26, o: .85 }, apaixonado: { op: .4, c: 1, he: 1, bl: 1, h: 10 }, assustado: { c: -.6, op: .6, a: -.6, h: 16, ps: .62 },
  surpreso: { op: .55, w: .5, r: 1, c: 0, h: 24, ps: .85 }, preocupado: { c: -.45, w: .5, op: .12, a: -.7, h: 4 }, desconfiado: { c: -.2, w: .45, a: .25, o: .6, as: 1 },
  envergonhado: { c: .8, w: .75, a: -.5, bl: 1, o: .85 }, cansado: { o: .42, op: .1, c: -.2, w: .6, h: 10 }, determinado: { c: .6, w: .8, a: .8, h: -20 },
  dormindo: { o: 0, c: .3, w: .5 }, ternura: { c: .9, bl: 1, o: .82, h: 6, a: -.2 }, esnobe: { c: -.25, w: .6, o: .5, h: 14, as: .6 },
};
for (const k in EXPR) EXPR[k] = { ...B, ...EXPR[k] };
export function expr(e) { if (typeof e === 'string') return EXPR[e]; const [a, b, k] = e, p = EXPR[a], q = EXPR[b], r = {}, m = sm(k); for (const i in B) r[i] = lerp(p[i], q[i], m); return r; }
const darkSkin = c => mix(c, '#7a2f1c', .24);

function boca(g, e, t, say, x, y) {
  let op = e.op, w = e.w, r = e.r;
  if (say) { const v = visema(t); op = Math.max(0, v[0]) * .95; w = lerp(e.w, 1, .5) * v[1]; r = v[2]; }
  const hw = 64 * w * (1 - .25 * r), cv = e.c * (say ? .75 : 1);
  if (op < .07) { ln(g, `M${x - hw},${y - 16 * cv} Q${x},${y + 34 * cv} ${x + hw},${y - 16 * cv}`, INK, 12); return; }
  if (cv < -.15) {
    const H0 = 96 * op, yb = y + 34, d = `M${x - hw},${yb} C${x - hw * 1.02},${yb - H0 * 1.35} ${x + hw * 1.02},${yb - H0 * 1.35} ${x + hw},${yb} Q${x},${yb - H0 * .3} ${x - hw},${yb}Z`, P = new Path2D(d);
    g.fillStyle = '#5b1a1c'; g.fill(P); g.save(); g.clip(P); el(g, x, yb - H0 * .02, hw * .62, H0 * .42, '#ee6d78'); g.restore(); g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke(P); return;
  }
  const h = 92 * op, top = y - 14 - h * .25 * (cv < 0 ? 1.6 : 1), k = r;
  const d = `M${x - hw},${top - 8 * cv + h * .4 * k} C${x - hw * .6},${top - h * .5 * k + 12 * cv} ${x + hw * .6},${top - h * .5 * k + 12 * cv} ${x + hw},${top - 8 * cv + h * .4 * k} C${x + hw * (cv < 0 ? 1.15 : .95)},${top + h * 1.15} ${x - hw * (cv < 0 ? 1.15 : .95)},${top + h * 1.15} ${x - hw},${top - 8 * cv + h * .4 * k} Z`;
  const P = new Path2D(d); g.fillStyle = '#5b1a1c'; g.fill(P);
  g.save(); g.clip(P); el(g, x, top + h * 1.02, hw * .72, h * .42, '#ee6d78'); if (op > .3 && r < .5 && cv > -.3) rr(g, x - hw * .7, top - 14, hw * 1.4, 14 + h * .16, 6, '#fff', 0); g.restore();
  g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = 'round'; g.stroke(P);
}
function rosto(g, o, ch, t) {
  const e = expr(o.expr || 'sorriso'), en = o.say ? energia(t) : 0, sac = k => { const q = t * .9 + (ch.seed || 1) * 1.7 + k * .31, i = Math.floor(q), f = sm(clamp((q - i) * 9)), h = n => { const v = S(n * 127.1 + k * 311.7) * 43758.5; return (v - Math.floor(v) - .5) * .22; }; return lerp(h(i - 1), h(i), f); }, lk = [(o.look || [0, 0])[0] + sac(1), (o.look || [0, 0])[1] + sac(2) * .7], fx = (o.turn ?? lk[0] * .5) * 26, seed = ch.seed || 1;
  // piscada irregular
  const bt = (t + seed * 1.37) % (2.7 + (seed * .61) % 1.6), bl = bt < .16 ? 1 - Math.abs(bt / .16 * 2 - 1) : 0;
  const sk = ch.skin, open = e.o * (1 - bl);
  for (const s of [-1, 1]) {
    const x = (s < 0 ? -98 : 105) + fx * (1 + s * .06 * lk[0]), y = (s < 0 ? 5 : -2) + lk[1] * 7, rx = 70, ry = 79;
    const as = e.as * (s > 0 ? 1 : -.3);
    if (e.arc > .5) { ln(g, `M${x - 62},${y + 18} Q${x},${y - 62} ${x + 62},${y + 18}`, INK, 14); }
    else if (open < .14) { ln(g, `M${x - 64},${y + 2} Q${x},${y + 52} ${x + 64},${y + 2}`, INK, 14); }
    else {
      el(g, x, y, rx, ry, '#fff');
      g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip();
      g.fillStyle = 'rgba(120,130,170,.22)'; g.beginPath(); g.ellipse(x, y - ry * .95, rx * 1.1, ry * .5, 0, 0, TAU); g.fill();
      const px = x + clamp(lk[0], -1, 1) * 27 - 6 * clamp(1 - Math.abs(lk[0]) * 3), py = y + clamp(lk[1], -1, 1) * 27 + 1, ps = e.ps;
      if (e.he > .5) { at(g, px, py + 6, 1.05 + .08 * S(t * 7), 0, g => shp(g, 'M0,44 C-70,-6 -44,-50 -8,-34 Q0,-28 0,-20 Q0,-28 8,-34 C44,-50 70,-6 0,44Z', '#ff4f6d', 7)); el(g, px - 14, py - 12, 8, 7, '#fff'); }
      else {
        el(g, px, py, 41 * ps, 46 * ps, '#160b08'); g.fillStyle = 'rgba(120,66,40,.55)'; g.beginPath(); g.ellipse(px, py + 14 * ps, 27 * ps, 24 * ps, 0, 0, TAU); g.fill(); el(g, px, py + 2, 22 * ps, 26 * ps, '#160b08');
        el(g, px + 9 * ps, py - 17 * ps, 15 * ps, 15 * ps, '#fff'); el(g, px - 15 * ps, py + 21 * ps, 6 * ps, 6 * ps, '#fff');
      }
      const tilt = e.a * s * 12;
      if (open < .97) { const ly = y - ry + (1 - open) * 2 * ry; g.fillStyle = darkSkin(sk); g.globalAlpha = 1; g.beginPath(); g.moveTo(x - 90, y - 120); g.lineTo(x + 90, y - 120); g.lineTo(x + 90, ly - tilt); g.quadraticCurveTo(x, ly + 14 * (1 - open) + 4, x - 90, ly + tilt); g.fillStyle = mix(sk, darkSkin(sk), .35); g.fill(); ln(g, `M${x - 90},${ly + tilt} Q${x},${ly + 14 * (1 - open) + 4} ${x + 90},${ly - tilt}`, INK, 12); }
      g.restore(); el(g, x, y, rx, ry, null, 13);
    }
    if (ch.fem && (e.arc > .5 || open < .14)) { const X = x + s * 62, Y = y + (e.arc > .5 ? 16 : 4); ln(g, `M${X},${Y} l${s * 22},${e.arc > .5 ? 8 : 12} M${X - s * 10},${Y + (e.arc > .5 ? -12 : 14)} l${s * 22},${e.arc > .5 ? -6 : 15}`, INK, 9); }
    else if (ch.fem) for (const q of [0, 1, 2]) { const an = (s < 0 ? Math.PI + .28 + q * .24 : -.28 - q * .24), a = [x + C(an) * (rx + 3), y + S(an) * (ry + 3)]; ln(g, `M${a[0]},${a[1]} L${a[0] + C(an) * 22},${a[1] + S(an) * 24 - 5}`, INK, 9); }
    // sobrancelha
    const by = y - 113 - en * 13 - e.h * .7 + e.a * 6 - as * 18 + (e.arc > .5 ? 26 : 0), an = -s * e.a * .36;
    at(g, x + s * 2, by, 1, an * (s < 0 ? 1 : 1), g => ln(g, `M-44,${10} Q0,${-20 + Math.abs(e.a) * 16} 44,${10}`, ch.brow || INK, ch.browW || 11));
    if (e.bl > .1) { g.globalAlpha = e.bl * .8; for (const q of [-1, 0, 1]) ln(g, `M${x + s * 34 + q * 19 + 6},${y + 92} l-11,24`, '#f0525c', 8); g.globalAlpha = 1; }
    if (e.te > .3) { const f = (t * 1.4 + (s > 0 ? .5 : 0)) % 1; shp(g, `M${x + s * 46},${y + 10} c${-22},30 -24,${70} 0,${92} c24,-22 22,-62 0,-92Z`, '#7fd0ff', 6, '#2b78c0'); el(g, x + s * 46 - 6, y + 45 + f * 40, 5, 8, '#fff'); }
  }
  // nariz discreto
  if (ch.nose !== 0) ln(g, `M${2 + fx * 1.3},${70 + lk[1] * 7} q10,6 18,-2`, darkSkin(sk), 7);
  if (ch.beard) { shp(g, `M-235,40 C-215,60 -190,70 -150,74 C-100,80 -70,86 ${fx},84 C80,86 110,80 160,72 C200,66 220,50 236,36 C246,150 150,262 0,258 C-150,262 -248,150 -235,40Z`, ch.beard, 9); el(g, 8 + fx, 142, 84, 44, sk); }
  boca(g, e, t, o.say, 8 + fx * 1.15, 130 + lk[1] * 7);
  if (ch.mustache) at(g, 8 + fx * 1.2, 92 + lk[1] * 7, 1 + .02 * S(t * 3), 0, g => { shp(g, 'M0,-14 C26,-34 84,-26 118,22 C84,20 40,34 0,12 C-40,34 -84,20 -118,22 C-84,-26 -26,-34 0,-14Z', ch.mustache, 9); ln(g, 'M-70,2 Q-40,-14 -16,-2 M70,2 Q40,-14 16,-2', lt(ch.mustache, .4), 5); });
  if (ch.glasses) { for (const x of [-98, 105]) { el(g, x + fx, 3, 88, 92, 'rgba(190,230,255,.16)', 10, ch.glasses); } ln(g, `M${-12 + fx},-4 q14,-14 30,0`, ch.glasses, 10); }
  if (e.o < .01 && ch.zzz) { }
}
// cabelos: [trás, frente]
const HAIR = {
  prot: [],
  long: [(g, c) => { shp(g, 'M-262,-60 C-300,-240 -150,-312 6,-310 C190,-312 308,-220 282,-40 C286,60 330,130 300,230 C290,290 220,330 160,300 C100,340 40,320 0,320 C-60,330 -120,330 -165,300 C-230,330 -300,290 -306,225 C-330,120 -276,60 -262,-60Z', c, 13); ln(g, 'M-262,120 Q-290,190 -262,270 M270,110 Q300,190 262,275', lt(c, .18), 12); },
    (g, c) => { shp(g, 'M-254,40 C-300,-200 -140,-306 10,-304 C180,-304 300,-190 256,40 C250,-30 226,-80 190,-112 C120,-140 70,-170 36,-214 C10,-130 -110,-96 -190,-88 C-226,-60 -244,-10 -254,40Z', c, 12); ln(g, 'M-190,-170 C-140,-240 -60,-262 -4,-262', lt(c, .25), 16); ln(g, 'M86,-250 C140,-232 180,-200 204,-160', lt(c, .25), 14); }],
  bun: [(g, c) => { el(g, 40, -330, 84, 74, c, 12); ln(g, 'M-6,-350 Q30,-386 74,-366', lt(c, .25), 11); shp(g, 'M-262,-20 C-300,-230 -150,-306 6,-304 C180,-306 300,-220 270,-10 C270,60 240,90 200,110 L-200,110 C-250,90 -262,40 -262,-20Z', c, 13); }, (g, c) => HAIR.long[1](g, c)],
  pony: [(g, c) => { shp(g, 'M200,-120 C330,-190 400,-60 372,60 C366,140 390,190 340,220 C280,190 262,110 250,20Z', c, 13); shp(g, 'M-262,-20 C-300,-230 -150,-306 6,-304 C180,-306 300,-220 270,-10 L200,80 L-200,80Z', c, 13); }, (g, c) => HAIR.long[1](g, c)],
  afro: [(g, c) => blob(g, Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (.86 + i / 12 * 1.28); return [C(a) * 262, S(a) * 262 + 6, 86]; }), c, 12), (g, c) => { blob(g, [[-190, -150, 66], [-110, -205, 72], [0, -226, 74], [110, -205, 72], [190, -145, 66]], c, 11); blob(g, [[-190, -156, 62], [-110, -212, 70], [0, -236, 72], [110, -212, 70], [190, -150, 62]], c, 0); g.fillStyle = lt(c, .18); for (const a of [[-150, -210], [-60, -262], [50, -260], [140, -216]]) { g.beginPath(); g.arc(a[0], a[1], 17, 0, TAU); g.fill(); } }],
  short: [null, (g, c) => { shp(g, 'M-258,-10 C-292,-190 -190,-300 -40,-312 C100,-330 270,-250 258,-10 C244,-40 232,-80 214,-112 C140,-130 60,-150 -20,-196 C-60,-150 -140,-124 -206,-112 C-232,-80 -246,-40 -258,-10Z', c, 12); ln(g, 'M-190,-190 C-140,-256 -60,-276 20,-274', lt(c, .25), 16); }],
  spike: [null, (g, c) => { shp(g, 'M-258,-20 C-280,-120 -262,-180 -220,-216 L-236,-262 L-160,-262 L-150,-322 L-70,-292 L-20,-352 L44,-300 L120,-332 L142,-272 L222,-262 L214,-206 C262,-160 272,-90 256,-20 C240,-60 224,-90 200,-118 L130,-150 L96,-112 L30,-160 L-16,-118 L-80,-156 L-130,-112 L-196,-116 C-226,-90 -244,-60 -258,-20Z', c, 12); ln(g, 'M-170,-210 Q-100,-262 -10,-272', lt(c, .25), 15); }],
  slick: [null, (g, c) => { shp(g, 'M-262,30 C-286,-70 -270,-190 -190,-252 C-110,-312 110,-316 196,-250 C276,-186 286,-70 262,30 C246,10 236,-40 226,-92 C190,-170 110,-206 0,-206 C-110,-206 -190,-170 -226,-92 C-236,-40 -246,10 -262,30Z', c, 12); ln(g, 'M-196,-196 C-120,-270 -20,-282 60,-280 M-150,-196 C-90,-244 0,-256 80,-250 M150,-244 C190,-220 214,-190 226,-160', lt(c, .3), 11); }],
  bald: [null, (g, c) => { shp(g, 'M-258,40 C-280,-40 -276,-100 -240,-130 C-226,-90 -226,-30 -236,40Z', c, 11); shp(g, 'M258,40 C280,-40 276,-100 240,-130 C226,-90 226,-30 236,40Z', c, 11); g.globalAlpha = .5; ln(g, 'M-110,-196 Q-40,-230 30,-222', '#fff', 16); g.globalAlpha = 1; }],
};
const HAT = {
  policia: g => { shp(g, 'M-262,-110 C-330,-200 -260,-330 0,-336 C260,-330 330,-200 262,-110Z', '#28386f', 13); shp(g, 'M-250,-150 Q0,-196 250,-150 L256,-104 Q0,-150 -256,-104Z', '#f1b92e', 9); shp(g, 'M-250,-104 Q0,-152 250,-104 Q180,-46 0,-60 Q-180,-46 -250,-104Z', '#1a2142', 11); shp(g, 'M0,-300 l40,14 q4,60 -40,84 q-44,-24 -40,-84Z', '#f8c53a', 8); },
  festa: g => { shp(g, 'M-110,-236 L20,-480 L130,-226 Q10,-190 -110,-236Z', vg(g, -480, -220, '#ffd24a', '#ff6a9c'), 11); clip(g, 'M-110,-236 L20,-480 L130,-226 Q10,-190 -110,-236Z', g => { for (let i = 0; i < 4; i++) ln(g, `M${-140 + i * 10},${-240 - i * 66} L${160},${-190 - i * 66}`, '#4bc3e8', 17); }); blob(g, [[20, -484, 26], [2, -500, 18], [38, -500, 18]], '#fff', 7); },
  bone: (g, c = '#e0483e') => { shp(g, 'M-256,-90 C-280,-250 -150,-318 0,-318 C150,-318 280,-250 256,-90 Q0,-170 -256,-90Z', c, 12); shp(g, 'M-150,-128 Q90,-200 300,-120 Q330,-90 296,-76 Q90,-140 -140,-90Z', dk(c, .25), 11); el(g, 0, -316, 17, 12, dk(c, .2), 8); },
  quepe: g => { shp(g, 'M-250,-120 C-280,-250 -150,-300 0,-300 C150,-300 280,-250 250,-120Z', '#7a1f3a', 12); rr(g, -254, -160, 508, 52, 14, '#d9a32c', 9); shp(g, 'M-214,-110 Q0,-40 214,-110Z', '#2a1420', 10); },
  chef: g => { blob(g, [[-150, -330, 80], [-60, -385, 90], [60, -385, 90], [150, -330, 80], [0, -320, 100]], '#fff', 11); rr(g, -190, -270, 380, 120, 20, '#f2f2f6', 11); ln(g, 'M-90,-240 v60 M0,-240 v60 M90,-240 v60', '#c9cad6', 8); },
};
// ───────── roupas do tronco (origem: pés; tronco de y=-690 a y=-345)
const T = 'M-128,-684 Q0,-700 132,-684 Q160,-660 164,-600 L172,-352 Q0,-326 -172,-352 L-164,-600 Q-156,-660 -128,-684Z';
const TOP = {
  moletom(g, c) { shp(g, 'M-86,-470 L86,-470 L128,-384 L-128,-384Z', lt(c, .08), 9); g.fillStyle = dk(c, .06); g.fillRect(-190, -386, 380, 60); ln(g, 'M-170,-384 Q0,-366 170,-384', INK, 9); },
  moletomGola(g, c) { shp(g, 'M-150,-700 C-170,-736 -120,-752 0,-752 C120,-752 180,-736 160,-694 C120,-664 60,-664 14,-640 C-40,-664 -120,-666 -150,-700Z', lt(c, .06), 11); shp(g, 'M-30,-706 L62,-706 L16,-664Z', '#f3a871', 7); for (const x of [-36, 62]) { ln(g, `M${x},-650 l-2,98`, INK, 24); ln(g, `M${x},-650 l-2,98`, '#fff', 15); } },
  camiseta(g, c, o) { if (o.star) shp(g, 'M0,-570 l20,42 46,5 -34,31 9,46 -41,-23 -41,23 9,-46 -34,-31 46,-5Z', '#fff', 6); if (o.faixa) { g.fillStyle = o.faixa; g.fillRect(-190, -560, 380, 70); ln(g, 'M-190,-560 h380 M-190,-490 h380', INK, 5); } if (o.list) for (let i = 0; i < 6; i++) { g.fillStyle = o.list; g.fillRect(-190, -650 + i * 56, 380, 26); } if (o.flor) for (const p of [[-90, -600], [40, -560], [-40, -470], [100, -450], [-120, -410], [110, -630], [20, -390]]) flor(g, p[0], p[1], .8, '#fff', '#ffcf3f'); },
  camisa(g, c, o) { ln(g, 'M8,-680 V-340', dk(c, .35), 6); for (let i = 0; i < 4; i++) el(g, 24, -610 + i * 72, 8, 8, o.bt || dk(c, .4)); if (o.cinto) { g.fillStyle = '#3a2620'; g.fillRect(-190, -388, 380, 60); ln(g, 'M-190,-388 h380', INK, 8); rr(g, -30, -384, 60, 38, 6, '#d6a23b', 7); } if (o.xadrez) { g.globalAlpha = .35; for (let i = -3; i < 4; i++) { g.fillStyle = o.xadrez; g.fillRect(i * 58 - 10, -700, 22, 380); g.fillRect(-190, -520 + i * 58, 380, 22); } g.globalAlpha = 1; } },
  terno(g, c, o) { shp(g, 'M-66,-700 L0,-470 L72,-700Z', o.cs || '#fff', 7); if (o.borb) shp(g, 'M4,-640 l-46,-24 v50Z M4,-640 l46,-24 v50Z', o.grav || '#1a1420', 7); else { shp(g, 'M-15,-674 h36 l8,28 -26,20 -26,-20Z', o.grav || '#c2283a', 7); shp(g, 'M-10,-628 h26 l16,96 -28,46 -30,-46Z', o.grav || '#c2283a', 7); } shp(g, 'M-104,-698 L-150,-620 L-112,-596 L-126,-572 L0,-452 L-58,-700Z', lt(c, .1), 8); shp(g, 'M104,-698 L156,-620 L118,-596 L132,-572 L4,-452 L66,-700Z', lt(c, .1), 8); ln(g, 'M2,-456 V-330', INK, 8); el(g, 22, -430, 9, 9, dk(c, .5)); el(g, 22, -386, 9, 9, dk(c, .5)); ln(g, 'M-140,-436 h64 M80,-436 h60', INK, 7); if (o.lenco) shp(g, 'M80,-560 l14,-30 16,16 16,-18 8,32Z', o.lenco, 6); if (o.flor) flor(g, 100, -575, 1.1, '#ff6d8f', '#ffd34a'); },
  pijama(g, c) { ln(g, 'M8,-680 V-340', INK, 6); for (let i = 0; i < 4; i++) el(g, 24, -600 + i * 72, 9, 9, '#ffd84f', 4); for (const p of [[-90, -610, .9], [-50, -500, 1], [-120, -430, .8], [90, -560, 1], [70, -440, .9], [130, -380, .8], [-40, -390, .7]]) at(g, p[0], p[1], p[2], .2, g => { g.fillStyle = '#ffdf67'; g.fill(new Path2D('M0,-22 l7,15 16,2 -12,11 3,16 -14,-8 -14,8 3,-16 -12,-11 16,-2Z')); }); },
  colete(g, c, o) { shp(g, 'M-60,-700 L4,-540 L70,-700Z', o.cs || '#fff', 7); shp(g, 'M4,-640 l-44,-24 v50Z M4,-640 l44,-24 v50Z', o.grav || '#1a1420', 7); ln(g, 'M4,-540 V-330', INK, 7); for (let i = 0; i < 3; i++) el(g, 22, -500 + i * 60, 8, 8, '#e7b63c', 4); },
  farda(g, c) { ln(g, 'M6,-680 V-340', INK, 6); shp(g, 'M70,-600 l36,10 q2,46 -36,64 q-38,-18 -36,-64Z', '#f8c53a', 7); rr(g, -124, -600, 70, 60, 8, lt(c, .1), 7); g.fillStyle = '#17161c'; g.fillRect(-190, -396, 380, 66); rr(g, -26, -392, 54, 42, 5, '#c9ccd4', 7); },
  vestido(g, c, o) { shp(g, 'M-84,-706 Q6,-600 96,-706Z', o.pele, 8); if (o.bolas) for (const p of [[-90, -580], [0, -560], [90, -590], [-50, -500], [50, -490], [-120, -470], [120, -480], [-10, -420], [-90, -390], [80, -400]]) el(g, p[0], p[1], 13, 13, '#fff'); if (o.fita) { g.fillStyle = o.fita; g.fillRect(-190, -410, 380, 44); ln(g, 'M-190,-410 h380 M-190,-366 h380', INK, 7); } if (o.brilho) for (let i = 0; i < 14; i++) el(g, -140 + (i * 83) % 290, -600 + (i * 47) % 240, 5, 5, '#fff3c0'); if (o.renda) { g.globalAlpha = .7; for (let i = -3; i < 4; i++) flor(g, i * 48, -450, .7, '#fff', '#e8d9ef'); g.globalAlpha = 1; } },
  avental(g, c, o) { TOP.camisa(g, c, o); shp(g, 'M-96,-600 H100 L120,-330 H-116Z', o.av || '#d8443c', 8); ln(g, 'M-90,-600 L-70,-700 M94,-600 L74,-700', INK, 20); ln(g, 'M-90,-600 L-70,-700 M94,-600 L74,-700', o.av || '#d8443c', 9); rr(g, -56, -480, 116, 90, 14, lt(o.av || '#d8443c', .1), 7); },
  floral(g, c, o) { shp(g, 'M-70,-705 L4,-500 L4,-330 H-50 L-60,-520 Z M76,-705 L4,-500 L4,-330 H60 L70,-520 Z', '#fff', 0); g.fillStyle = '#fff'; g.fillRect(-52, -700, 110, 380); ln(g, 'M-60,-700 L-50,-330 M66,-700 L58,-330', INK, 9); for (const p of [[-110, -600], [-120, -480], [-100, -390], [110, -610], [118, -500], [104, -400]]) flor(g, p[0], p[1], .9, '#fff', '#ffcf3f'); },
};
export function flor(g, x, y, s, c, m) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; g.beginPath(); g.arc(x + C(a) * 14 * s, y + S(a) * 14 * s, 10 * s, 0, TAU); g.fill(); } g.fillStyle = m; g.beginPath(); g.arc(x, y, 8 * s, 0, TAU); g.fill(); }
const GOLA = { camisa: 1, avental: 1, farda: 1, pijama: 1 };

function braco(g, o, ch, of, sd) {
  const X = 126 * (ch.w || 1), sx = sd * X, sy = -640;
  const tg = (sd < 0 ? o.hl : o.hr) || [sd * (226 + (ch.w > 1 ? 24 : 0)) + 5 * wobb(o.t || 0, sd + 2), -362 + 5 * S((o.t || 0) * 1.7 + sd) - (o.say ? 26 * energia((o.t || 0) - .05) : 0)];
  const lado = (sd < 0 ? o.el : o.er) ?? sd;
  const k = ik2Lado({ x: sx, y: sy }, { x: tg[0], y: tg[1] }, 154, 154, lado), e = k.meio, h = k.fim;
  const Wd = 90, path = new Path2D(), cut = of.sl === 'curta' ? .5 : .9;
  const q = u => { const a = 1 - u; return [a * a * sx + 2 * a * u * (e.x * 1.12 - (sx + h.x) * .06) + u * u * h.x, a * a * sy + 2 * a * u * (e.y * 1.12 - (sy + h.y) * .06) + u * u * h.y]; };
  const strip = (a, b) => { const p = new Path2D(); for (let i = 0; i <= 14; i++) { const [x, y] = q(lerp(a, b, i / 14)); i ? p.lineTo(x, y) : p.moveTo(x, y); } return p; };
  const stroke = (p, c, w, cap = 'butt') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(p); };
  const sk = ch.skin, hand = o[sd < 0 ? 'gl' : 'gr'] || 'mao', prop = o[sd < 0 ? 'pl' : 'pr'], pback = o[sd < 0 ? 'pbl' : 'pbr'];
  const an = Math.atan2(h.y - q(.8)[1], h.x - q(.8)[0]);
  if (pback) at(g, h.x, h.y, 1, 0, pback);
  if (cut < .9 || of.sl === 'nua') { const p = strip(of.sl === 'nua' ? 0 : cut - .1, .95); stroke(p, INK, 76, of.sl === 'nua' ? 'round' : 'butt'); stroke(p, sk, 54, of.sl === 'nua' ? 'round' : 'butt'); }
  // mão
  at(g, h.x, h.y, 1, an, g => {
    if (hand === 'aponta') { ln(g, 'M20,-6 H92', INK, 46); ln(g, 'M20,-6 H92', sk, 24); }
    if (hand === 'joia') { at(g, 0, 0, 1, -an, g => { ln(g, 'M0,0 V-84', INK, 50); ln(g, 'M0,0 V-84', sk, 28); }); }
    el(g, 8, 0, 54, 52, sk, 12);
    if (hand === 'aponta') { ln(g, 'M30,-6 H90', sk, 24); }
    if (hand === 'joia') at(g, 0, 0, 1, -an, g => ln(g, 'M0,-6 V-82', sk, 28));
    if (hand === 'mao') { ln(g, `M18,${-sd * 46} q26,${-sd * 20} 34,${sd * 2}`, INK, 34); ln(g, `M18,${-sd * 44} q24,${-sd * 18} 32,${sd * 2}`, sk, 14); el(g, 10, 0, 46, 44, sk); }
    if (hand === 'segura' || hand === 'joia') ln(g, 'M22,-26 q26,4 28,14 M26,0 q24,2 24,12', darkSkin(sk), 7);
    g.globalAlpha = .35; el(g, -4, 24, 34, 18, darkSkin(sk)); g.globalAlpha = 1;
  });
  if (of.sl !== 'nua') {
    const p = strip(0, cut), c = of.sc || of.c; const w = of.sl === 'curta' ? Wd + 4 : Wd;
    const [ex, ey] = q(cut), [ex2, ey2] = q(cut - .05), ca = Math.atan2(ey - ey2, ex - ex2);
    stroke(p, INK, w + 22, 'butt'); el(g, sx, sy, w / 2 + 11, w / 2 + 11, INK); at(g, ex, ey, 1, ca, g => rr(g, -8, -w / 2 - 11, 16, w + 22, 6, INK, 0));
    stroke(p, c, w, 'butt'); el(g, sx, sy, w / 2, w / 2, c);
    const p2 = strip(.06, cut - .02); g.save(); g.translate(-sd * -16 * 0 - 17, 3); stroke(p2, lt(c, .16), 26, 'round'); g.restore(); g.save(); g.translate(26, 4); stroke(p2, dk(c, .16), 22, 'round'); g.restore();
    if (of.punho) { const pp = strip(cut - .12, cut - .01); stroke(pp, INK, w + 6); stroke(strip(cut - .1, cut - .01), of.punho, w); }
    if (of.pat) for (const u of [.3, .6, .8]) { const [x, y] = q(u); at(g, x + (u === .6 ? 14 : -12), y, .8, .3, g => { g.fillStyle = '#ffdf67'; g.fill(new Path2D('M0,-22 l7,15 16,2 -12,11 3,16 -14,-8 -14,8 3,-16 -12,-11 16,-2Z')); }); }
    // costura do ombro: integra manga e tronco
    g.save(); g.beginPath(); g.rect(sd < 0 ? sx - 6 : sx - 70, sy - 38, 76, 58); g.clip(); el(g, sx - sd * 14, sy + 2, 42, 40, of.c); g.restore();
  }
  if (prop) at(g, h.x, h.y, 1, 0, prop);
}
const SHOE = (g, c, sola, f = 0) => { const d = `M${-88 + f * 14},0 C${-92 + f * 14},-66 ${-40 + f * 20},-86 ${f * 26},-86 C${60 + f * 26},-86 ${98 + f * 20},-50 ${92 + f * 20},0Z`; shp(g, d, c, 13); ln(g, `M${-50 + f * 14},-52 Q${f * 20 - 20},-72 ${f * 26 + 14},-70`, lt(c, .25), 11); shp(g, `M${-92 + f * 14},-14 H${96 + f * 20} V4 Q${2},14 ${-92 + f * 14},4Z`, sola, 10); };
function pernas(g, o, ch, of, low) {
  const L = o.legs || {}, c = of.p || '#2a5599', nua = of.pc === 'nua', short = of.pc === 'curta', sola = of.sola || '#f7f2ea', shoe = of.shoe || '#8a4a24', leg = L.len ?? 1;
  if (L.mode === 'none') return;
  const one = (h, k, a, f, far, ang) => {
    const cc = far ? dk(nua || short ? ch.skin : c, .22) : (nua || short ? ch.skin : c), w = nua || short ? 74 : 112;
    const p = new Path2D(); p.moveTo(h.x, h.y); const m1 = [lerp(h.x, k.x, .45), lerp(h.y, k.y, .45)], m2 = [lerp(k.x, a.x, .55), lerp(k.y, a.y, .55)]; p.lineTo(...m1); p.quadraticCurveTo(k.x, k.y, ...m2); p.lineTo(a.x, a.y);
    g.lineJoin = 'round'; g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = w + 24; g.stroke(p); if (L.mode === 'walk') { el(g, h.x, h.y, w / 2 + 12, w / 2 + 12, INK); el(g, h.x, h.y, w / 2, w / 2, cc); } g.strokeStyle = cc; g.lineWidth = w; g.stroke(p);
    g.save(); g.translate(w * .32, 0); g.strokeStyle = dk(cc, .16); g.lineWidth = w * .3; g.stroke(p); g.restore();
    if (short) { const q = new Path2D(); q.moveTo(h.x, h.y); q.lineTo(lerp(h.x, k.x, .92), lerp(h.y, k.y, .92)); const qi = new Path2D(); qi.moveTo(h.x, h.y); qi.lineTo(k.x, k.y); g.strokeStyle = INK; g.lineWidth = 142; g.stroke(qi); g.strokeStyle = far ? dk(c, .22) : c; g.lineWidth = 118; g.stroke(q); }
    if (of.pat) for (const u of [.3, .75]) at(g, lerp(h.x, a.x, u) + (u < .5 ? -18 : 20), lerp(h.y, a.y, u), .8, .3, g => { g.fillStyle = '#ffdf67'; g.fill(new Path2D('M0,-22 l7,15 16,2 -12,11 3,16 -14,-8 -14,8 3,-16 -12,-11 16,-2Z')); });
    at(g, a.x, a.y + 18, 1, (ang || 0), g => { g.translate(0, 34); SHOE(g, far ? dk(shoe, .15) : shoe, sola, f); });
  };
  if (L.mode === 'walk') {
    const cy = L.cy || 420, d = L.dir || 1, u0 = ((L.dist || 0) / cy) % 1;
    for (const [off, far, hx] of [[.5, true, 28 * d], [0, false, -28 * d]]) {
      const u = ((u0 + off) % 1 + 1) % 1; let fx, fy = 0, ang = 0; const st = .6, r = cy * st / 2;
      if (u < st) { fx = r - cy * u; if (u > st - .1) ang = (u - st + .1) / .1 * .4; if (u < .06) ang = -(1 - u / .06) * .25; if (ang > 0) fy = -ang * 40; }
      else { const v = (u - st) / (1 - st), e = sm(v); fx = lerp(-r, r, e); fy = -(L.lift || 52) * Math.sin(Math.PI * v) - (1 - v) * 16; ang = lerp(.5, -.25, v); }
      const h = { x: hx, y: -350 + low }, a = { x: fx * d, y: -52 + fy }, k = ikPerna(h, a, 158, 158, d);
      one(h, k.joelho, k.tornozelo, d, far, ang * d);
    }
  } else {
    const sit = L.mode === 'sit', sp = L.sp ?? (sit ? 92 : 82), top = -350 + low;
    for (const s of [-1, 1]) { const bend = sit ? 0 : -low * .35 * -s; const h = { x: s * 72, y: top }, a = { x: s * (sp + 4), y: -52 }; one(h, { x: (h.x + a.x) / 2 + bend, y: (h.y + a.y) / 2 }, a, s * .3, false); }
    if (sit && !of.saia) for (const s of [-1, 1]) { const cc = nua ? ch.skin : c; el(g, s * 80, top + 48, 66, 46, cc, 12); el(g, s * 80 - 8, top + 34, 40, 18, lt(cc, .16)); }
    if (!nua && !short) { g.strokeStyle = INK; }
  }
  if (!nua || of.saia === undefined) { rr(g, walkw(L), -376 + low, -2 * walkw(L), L.mode === 'walk' ? 30 : 62, 10, short || !nua ? c : ch.skin, 0); }
  if (of.saia) { const sw = (o.sway || 0) * 14, y1 = of.longa ? -90 : -190; shp(g, `M-150,${-390 + low} L-206,${y1} Q${-100 + sw},${y1 + 30} ${sw},${y1 + 18} Q${110 + sw},${y1 + 30} 206,${y1} L150,${-390 + low}Z`, of.saia, 13); ln(g, `M-70,${-340 + low} L${-96 + sw},${y1 + 10} M70,${-340 + low} L${96 + sw},${y1 + 10}`, dk(of.saia, .25), 8); if (of.barra) ln(g, `M-196,${y1 - 34} Q${sw},${y1 - 6} 196,${y1 - 34}`, of.barra, 14); if (of.bolas) for (const p of [[-110, -290], [0, -270], [110, -290], [-60, -230], [60, -225], [-140, -220], [140, -220]]) el(g, p[0], p[1], 13, 13, '#fff'); }
}
const walkw = L => L.mode === 'walk' ? -96 : -128;
let pool = null, rimC = null, somC = null, refC = null;
/** Desenha um personagem. x,y = ponto dos pés; s = escala (1 = 1330 px de altura). */
export function person(g, o) {
  const ch = o.ch, of = o.of || ch.of, t = o.t || 0, L = o.legs || {};
  const walk = L.mode === 'walk', cy = L.cy || 420, ph = walk ? (L.dist / cy) * TAU * 2 : 0;
  const low = walk ? 26 + 9 * C(ph) : (L.mode === 'sit' && o.low === undefined ? 135 : o.low || 0) + 2.5 * S(t * 2.1 + (ch.seed || 0));
  const lean = (o.lean || 0) + (walk ? .035 * (L.dir || 1) : .008 * wobb(t, ch.seed));
  if (!o.nosh && L.mode !== 'none') sh(g, o.x, o.y + 4 * o.s, 250 * o.s, 46 * o.s, o.sha ?? .42);
  const draw = g => {
    g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * o.s * (o.sq ? 1 + o.sq : 1), o.s * (o.sq ? 1 - o.sq : 1)); if (o.rot) g.rotate(o.rot);
    if (o.jump) g.translate(0, -o.jump);
    const top = () => { g.translate(0, low); g.translate(0, -340); g.rotate(lean); g.translate(0, 340); };
    const wd = ch.w || 1;
    const en = o.say ? energia(t) : 0, HX = 18, HY = -950, tilt = (o.tilt || 0) + en * .045 * S(t * 4.3 + 1) + (walk ? -.02 * C(ph) : .012 * wobb(t + 3, ch.seed + 2)), hb = walk ? 3 * C(ph - .7) : 1.6 * S(t * 2.1 + .8 + (ch.seed || 0)) - en * 11;
    const head = fn => { g.save(); g.translate(HX * (ch.id === 'prot' ? 1 : 0), HY + 240 + hb); g.rotate(tilt); g.translate(0, -240); if (ch.hs) g.scale(ch.hs, ch.hs); fn(g); g.restore(); };
    const hair = HAIR[ch.hair || 'prot'];
    g.save(); top(); if (hair[0]) head(g => { g.rotate(-.35 * tilt + .012 * S(t * 1.9 + (ch.seed || 0)) + (walk ? .03 * S(ph - .8) : 0)); hair[0](g, ch.hc); }); if (o.back) o.back(g); g.restore();
    pernas(g, o, ch, of, low);
    g.save(); top();
    // tronco
    shp(g, 'M-44,-760 H70 V-660 H-44Z', darkSkin(ch.skin), 11);
    g.save(); g.scale(wd * (1 + .011 * S(t * 2.1 + (ch.seed || 0))), 1);
    g.fillStyle = hg(g, -170, 170, lt(of.c, .14), of.c, of.c, dk(of.c, .2)); g.fill(new Path2D(T));
    g.save(); g.clip(new Path2D(T)); if (TOP[of.top]) TOP[of.top](g, of.c, { ...of, pele: ch.skin }); // dobras e volume do tecido
    { const q = dk(of.c, .3); g.globalAlpha = .42; ln(g, 'M-158,-520 q34,26 44,76 M-166,-470 q24,14 34,44 M164,-540 q-40,30 -48,86 M170,-480 q-26,16 -34,50', q, 7); g.globalAlpha = .3; ln(g, 'M-120,-362 q40,-18 74,-2 M60,-360 q34,-20 78,-4', q, 6); g.globalAlpha = 1; g.fillStyle = hg(g, -172, 172, 'rgba(255,246,223,.13)', 'rgba(255,246,223,0)', 'rgba(26,12,42,0)', 'rgba(26,12,42,.2)'); g.fillRect(-190, -700, 380, 380); }
    g.fillStyle = vg(g, -700, -610, 'rgba(30,8,30,.34)', 'rgba(30,8,30,0)'); g.fillRect(-190, -710, 380, 100); g.restore();
    ln(g, T, INK, 13);
    if (of.top === 'moletom') TOP.moletomGola(g, of.c);
    if (GOLA[of.top]) { const cc = lt(of.c, .12); shp(g, 'M-76,-716 L6,-660 L-52,-612 L-112,-684Z', cc, 9); shp(g, 'M92,-716 L6,-660 L66,-612 L126,-684Z', cc, 9); }
    if (of.top === 'camiseta') shp(g, 'M-74,-704 Q8,-634 92,-704', ch.skin, 10);
    if (of.colar) { ln(g, 'M-78,-700 Q8,-600 94,-700', '#f6d56a', 9); el(g, 8, -640, 14, 16, of.colar, 6); }
    if (of.crach) { ln(g, 'M-50,-700 L20,-560 L70,-700', '#d9443b', 8); rr(g, -8, -565, 58, 72, 8, '#fff', 7); }
    g.restore();
    // cabeça
    const cab = () => head(g => {
      if (ch.id === 'prot') {
        g.save(); g.translate(-538, -475); el(g, 538, 476, 246, 246, INK); drawSprite(g, 'cabeca'); g.restore();
        g.beginPath(); g.arc(0, 1, 243, .25, Math.PI - .25); g.strokeStyle = INK; g.lineWidth = 14; g.stroke();
      } else {
        for (const s of [-1, 1]) { el(g, s * 246, 42, 44, 56, ch.skin, 12); el(g, s * 250, 46, 20, 28, darkSkin(ch.skin)); }
        el(g, 0, 0, 243, 243, ch.skin, 14); g.save(); g.beginPath(); g.arc(0, 0, 236, 0, TAU); g.clip(); el(g, -14, -16, 258, 256, null, 34, rgba(darkSkin(ch.skin), .6)); g.restore();
        if (ch.fem || ch.brinco) for (const s of [-1, 1]) el(g, s * 256, 108, 17, 17, '#ffd23f', 8);
      }
      rosto(g, o, ch, t); if (ch.id !== 'prot' && hair[1]) hair[1](g, ch.hc);
      const hat = o.hat || ch.hat; if (hat) HAT[hat](g, ch.hatc); if (o.face) o.face(g);
      if (ch.veu) { }
    });
    const arms = () => { for (const sd of o.order || [-1, 1]) braco(g, o, ch, of, sd); };
    if (o.armsBack) { arms(); cab(); } else { cab(); arms(); }
    if (o.front) o.front(g);
    g.restore(); g.restore();
  };
  if (!o.light) return draw(g);
  // luz direcional 2D: camada própria com degradê recortado na silhueta
  pool ||= createCanvas(W, H); const q = pool.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H);
  const m = g.getTransform(); q.setTransform(m); draw(q);
  q.globalCompositeOperation = 'source-atop'; const l = o.light, sd = l.side || -1, X0 = o.x + sd * 260 * o.s, X1 = o.x - sd * 260 * o.s, G = q.createLinearGradient(X0, o.y - 1200 * o.s, X1, o.y - 500 * o.s);
  G.addColorStop(0, rgba(l.c, l.a ?? .3)); G.addColorStop(.42, rgba(l.c, 0)); G.addColorStop(.55, rgba(l.sh || '#1a1548', 0)); G.addColorStop(1, rgba(l.sh || '#1a1548', l.sa ?? .3));
  q.fillStyle = G; q.fillRect(o.x - 900, o.y - 2200, 1800, 2600);
  // recorte de luz (rim): faixa interna da silhueta no lado iluminado
  const z = Math.hypot(m.a, m.b) * o.s;
  if (z > .3) {
    rimC ||= createCanvas(W, H); const r = rimC.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'copy'; r.drawImage(pool, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(pool, -sd * 30 * z, 17 * z);
    r.globalCompositeOperation = 'source-in'; r.fillStyle = l.c; r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'source-over';
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'overlay'; q.globalAlpha = AMB.rim ?? .75; q.drawImage(rimC, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  }
  // sombra projetada e reflexo no piso
  if (L.mode !== 'none' && !o.nosh && z > .2 && (AMB.sombra || AMB.reflexo)) {
    const I = m.inverse(), proj = (cv, k, kx, ky, a) => { g.save(); g.globalAlpha = a; g.transform(1, 0, 0, 1, o.x, o.y - 6 * o.s); g.transform(1, 0, -kx, -ky, 0, 0); g.transform(1, 0, 0, 1, -o.x, -o.y + 6 * o.s); g.transform(I.a, I.b, I.c, I.d, I.e, I.f); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, W, H); g.restore(); };
    const p0 = [m.b * o.x + m.d * o.y + m.f, 1230 * z];
    if (AMB.reflexo) { refC ||= createCanvas(W / 2, H / 2); const r = refC.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'copy'; r.drawImage(pool, 0, 0, W / 2, H / 2); r.globalCompositeOperation = 'destination-in'; r.fillStyle = vg(r, (p0[0] - p0[1] * .75) / 2, p0[0] / 2, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)'); r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'source-over'; proj(refC, 2, 0, .92, AMB.reflexo); }
    if (AMB.sombra) { const [kx, ky, a, cor] = AMB.sombra; somC ||= createCanvas(W / 6, H / 6); const r = somC.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'copy'; r.imageSmoothingQuality = 'high'; r.drawImage(pool, 0, 0, W / 6, H / 6); r.globalCompositeOperation = 'source-in'; r.fillStyle = vg(r, (p0[0] - p0[1]) / 6, p0[0] / 6, rgba(cor || '#1c0a34', .25), rgba(cor || '#1c0a34', 1)); r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'source-over'; proj(somC, 6, kx, ky, a); }
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pool, 0, 0); g.restore();
}
const wobb = (t, s = 0) => (S(t * 1.3 + s * 5.1) + S(t * 2.1 + s * 2.3) * .6) / 1.6;
// ───────── figurinos do protagonista (pranchas 01/02) e elenco
export const F = {
  moletom: { top: 'moletom', c: '#27869e', p: '#2a5599' }, verde: { top: 'camiseta', c: '#3f9b45', sl: 'curta', p: '#2a5599' },
  social: { top: 'camisa', c: '#f1f1f4', p: '#55555f', cinto: 1, shoe: '#5a3423', sola: '#2a1a14' }, terno: { top: 'terno', c: '#2c3a68', p: '#2c3a68', shoe: '#33262a', sola: '#1c1418' },
  smoking: { top: 'terno', c: '#2a2733', p: '#2a2733', borb: 1, flor: 1, shoe: '#221a20', sola: '#120d12' }, pijama: { top: 'pijama', c: '#6fb1e8', p: '#6fb1e8', pat: 1, shoe: '#4c93dc', sola: '#4c93dc' },
  blazer: { top: 'terno', c: '#d9b480', cs: '#1f7f80', grav: '#1f7f80', p: '#4a4450', shoe: '#5a3423' }, praia: { top: 'floral', c: '#58c2ae', sl: 'curta', p: '#cfa365', pc: 'curta', shoe: '#7aa7cf' },
  polo: { top: 'camisa', c: '#8fb7ea', sl: 'curta', p: '#cfa365', pc: 'curta', shoe: '#8a5230' }, trabalho: { top: 'camisa', c: '#8b8d92', sl: 'curta', p: '#55525c', cinto: 1, shoe: '#5b4a3e' },
  avental: { top: 'avental', c: '#f1f1f4', av: '#3f9b75', p: '#2a5599' }, xadrez: { top: 'camisa', c: '#c8434a', xadrez: '#5d1424', p: '#2a5599' },
};
const c = (seed, skin, hair, hc, of, x = {}) => ({ seed, skin, hair, hc, of, ...x });
export const CH = {
  prot: { id: 'prot', seed: 1, skin: '#fdb684', nose: 0, of: F.verde },
  helena: c(3, '#e9a876', 'long', '#4a2618', { top: 'vestido', c: '#c9304f', sl: 'nua', p: '#c9304f', pc: 'nua', saia: '#c9304f', shoe: '#8f1f38', colar: '#7fd8ff', brilho: 1 }, { fem: 1, id: 'helena' }),
  pai: c(5, '#eaa877', 'slick', '#8f929d', { top: 'terno', c: '#5b2440', p: '#40182e', grav: '#e0ac33', lenco: '#e0ac33', shoe: '#241318', sola: '#120a0d' }, { w: 1.2, mustache: '#a3a6b1', brow: '#5e606a', browW: 22 }),
  agente: c(7, '#c98a5c', 'bald', '#3a2a24', { top: 'terno', c: '#4c5a66', p: '#3c4752', grav: '#2f7f6d', crach: 1, shoe: '#22252b', sola: '#14161a' }, { glasses: '#2a2430' }),
  mordomo: c(9, '#f0b98e', 'slick', '#3a3036', { top: 'colete', c: '#2b2934', sc: '#f4f4f7', p: '#2b2934', shoe: '#1d1a20', sola: '#0f0d10' }, { mustache: '#3a3036' }),
  copeira: c(11, '#8a5636', 'bun', '#2a1a1c', { top: 'avental', c: '#39415f', av: '#ffffff', p: '#39415f', pc: 'nua', saia: '#39415f', shoe: '#1d1a20' }, { fem: 1 }),
  chef: c(13, '#d79a6a', 'short', '#2c1c16', { top: 'camisa', c: '#f6f6f8', p: '#4a4a55', shoe: '#22201f' }, { hat: 'chef' }),
  motorista: c(15, '#a86d45', 'short', '#21161a', { top: 'terno', c: '#7a1f3a', p: '#2a1420', shoe: '#1d1216' }, { hat: 'quepe' }),
  noivo: c(17, '#f4c39c', 'spike', '#e2b442', { top: 'terno', c: '#e9e3f2', p: '#e9e3f2', borb: 1, grav: '#8a3fc4', cs: '#f6d2ee', lenco: '#8a3fc4', shoe: '#8a3fc4' }, {}),
  bia: c(19, '#8a5636', 'afro', '#2b1a16', { top: 'camiseta', c: '#f2b92f', sl: 'curta', p: '#5b2c78', shoe: '#d9414a' }, { fem: 1 }),
  leo: c(21, '#c98a5c', 'short', '#1d1412', { top: 'camiseta', c: '#e8663c', sl: 'curta', faixa: '#fff', p: '#33507e', shoe: '#3b3b46' }, { beard: '#2a1a14' }),
  duda: c(23, '#f0b98e', 'pony', '#c8542c', { top: 'camiseta', c: '#4aa7c9', sl: 'curta', list: '#fff', p: '#35467a', shoe: '#f1f1f4' }, { fem: 1 }),
  tina: c(25, '#d79a6a', 'bun', '#e8c04a', { top: 'vestido', c: '#7a4fc0', sl: 'curta', p: '#7a4fc0', pc: 'nua', saia: '#7a4fc0', shoe: '#4c2f80', bolas: 1 }, { fem: 1 }),
  caio: c(27, '#7a4a30', 'afro', '#1c1213', { top: 'camisa', c: '#4f9e8c', sl: 'curta', p: '#6a5140', shoe: '#3b2a22' }, { hs: 1 }),
  rosa: c(29, '#b97a4e', 'pony', '#1f1415', { top: 'vestido', c: '#f07a5a', sl: 'curta', p: '#f07a5a', pc: 'nua', saia: '#f07a5a', shoe: '#b7473a', fita: '#ffd66a' }, { fem: 1 }),
  nilo: c(31, '#f0b98e', 'spike', '#5a3220', { top: 'camiseta', c: '#6c7fd8', sl: 'curta', p: '#3a3d4c', star: 1 }, {}),
  vera: c(33, '#e2a779', 'bun', '#d9dbe2', { top: 'camisa', c: '#7fae88', p: '#46608c', pc: 'nua', saia: '#46608c', shoe: '#4a3a34' }, { fem: 1, glasses: '#3a3340' }),
  joao: c(35, '#c98a5c', 'bald', '#d9dbe2', { top: 'camisa', c: '#5e8fc4', xadrez: '#23476f', p: '#6a4e3a', shoe: '#3b2a22' }, { mustache: '#e3e4ea' }),
  policial: c(37, '#c98a5c', 'short', '#2a1a14', { top: 'farda', c: '#2f4178', sl: 'curta', p: '#263463', shoe: '#1d1a20' }, { hat: 'policia', mustache: '#3a2216' }),
  luma: c(39, '#6f4329', 'long', '#1d1214', { top: 'camiseta', c: '#ef6f9a', sl: 'curta', p: '#35467a', shoe: '#fff' }, { fem: 1 }),
};
const HF = CH.helena;
export const HE = {   // figurinos da Helena
  jantar: HF.of, casa: { top: 'camiseta', c: '#f2b84a', sl: 'curta', p: '#3f5f9e', shoe: '#f1f1f4' }, hacker: { top: 'moletom', c: '#5a4a8c', p: '#2b2b3c', shoe: '#d9414a' },
  picnic: { top: 'vestido', c: '#f7f0dc', sl: 'curta', p: '#fff', pc: 'nua', saia: '#f7f0dc', barra: '#e8707c', fita: '#e8707c', shoe: '#c9696f' }, avental: { top: 'avental', c: '#f2b84a', av: '#e0607a', p: '#3f5f9e', shoe: '#f1f1f4' },
  formal: { top: 'vestido', c: '#2f7f6d', sl: 'curta', p: '#2f7f6d', pc: 'nua', saia: '#2f7f6d', shoe: '#1d5548', colar: '#ffd34a' }, noiva: { top: 'vestido', c: '#fbf6f0', sl: 'curta', p: '#fff', pc: 'nua', saia: '#fbf6f0', longa: 1, renda: 1, shoe: '#f1e3d6', fita: '#f3c6d2' },
};
