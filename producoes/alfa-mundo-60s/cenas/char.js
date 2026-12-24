// Rig articulado do protagonista oficial e do elenco. Unidades = pixels da referência oficial (altura ≈ 1330).
import { G, P, OUT, draw, rr, re, el, ci, pl, ln, at, clip, alpha, comp, uni, cp, cap, limb, sh, al, lg, rg, clamp, lerp, sin, cos, PI, D2R, abs, max, min, h1, prog, sm, rng } from './core.js';
import { ikPerna, criarPassos, passosRegulares } from '/lib/web/locomocao.js';
const LW = 13;
// ───────────── expressões (16 oficiais) ─────────────
const B = { bi: 0, bo: 0, bl: 0, lid: 0, ll: 0, es: 1, ps: 1, s: .9, o: 0, w: 62, r: 0, blush: 0, tear: 0, heart: 0, closed: 0, sweat: 0, half: 0 };
export const EX = {
  neutro: { s: 0 }, sorriso: {}, feliz: { o: 46, w: 62, bl: 8 }, alegria: { o: 66, w: 68, closed: 1, blush: 1, bl: 26 },
  triste: { bi: -26, bo: 14, s: -.9, w: 46, lid: .1, ps: 1.08 }, chorando: { bi: -26, bo: 12, s: -1, o: 50, w: 60, closed: 1, tear: 1 },
  irritado: { bi: 24, bo: -8, s: -.35, w: 42, lid: .12 }, furioso: { bi: 36, bo: -20, s: -.9, o: 66, w: 56, lid: .15, ps: .85 },
  apaixonado: { o: 38, w: 56, heart: 1, blush: 1, bl: 14 }, assustado: { bi: -30, bo: 6, bl: 20, es: 1.1, ps: .66, s: -.9, o: 54, w: 56, sweat: 1 },
  surpreso: { bl: 34, es: 1.12, ps: .8, o: 58, w: 26, r: 1, s: 0 }, preocupado: { bi: -24, bo: 8, s: -.5, o: 12, w: 34 },
  pensativo: { bi: 10, bo: -4, s: -.3, w: 30, lid: .3 }, envergonhado: { bi: -18, bo: 6, s: .8, w: 44, blush: 1, lid: .08 },
  sonolento: { bl: 18, lid: .5, o: 74, w: 38, r: 1, s: 0 }, determinado: { bi: 26, bo: -12, s: .8, w: 56, lid: .1 },
};
for (const k in EX) EX[k] = { ...B, ...EX[k] };
export function mixEx(a, b, k) { a = typeof a === 'string' ? EX[a] : a; b = typeof b === 'string' ? EX[b] : b; const o = {}; for (const i in B) o[i] = lerp(a[i], b[i], k); return o; }
/** trilha de expressões [[t,nome],...] com transição de ~7 quadros */
export function exTrack(tr, t, d = .22) { let i = 0; while (i + 1 < tr.length && tr[i + 1][0] <= t) i++; if (!i) return EX[tr[0][1]]; return mixEx(tr[i - 1][1], tr[i][1], sm(prog(t, tr[i][0], tr[i][0] + d))); }
// ───────────── cabeça (origem = queixo/pescoço) ─────────────
const HP = 'M-292,-222 C-338,-290 -322,-418 -242,-433 C-232,-500 -170,-568 -108,-528 C-80,-592 -10,-622 58,-594 C40,-572 32,-560 26,-546 C42,-546 52,-542 62,-538 C122,-576 188,-548 222,-484 C262,-424 268,-330 246,-240 C242,-300 230,-330 206,-352 C160,-362 136,-382 120,-408 C90,-374 52,-360 5,-356 C10,-384 6,-398 -3,-414 C-48,-366 -100,-340 -160,-328 L-154,-364 C-184,-318 -216,-292 -250,-272 C-244,-250 -246,-232 -252,-216 C-266,-222 -280,-226 -292,-222 Z';
function hairBoy(col) {
  const hi = sh(col, .2), dk = sh(col, -.32);
  draw(HP, col);
  clip(HP, () => {
    draw('M-300,-215 C-330,-300 -280,-330 -250,-300 C-215,-320 -190,-340 -154,-372 L-160,-328 L-250,-272 L-246,-210 Z', dk);
    draw('M-60,-372 C-30,-385 -14,-402 -3,-424 L5,-356 C52,-362 92,-380 120,-418 C142,-388 180,-366 210,-356 C240,-330 246,-280 250,-236 L262,-300 C250,-350 236,-372 206,-376 C166,-380 142,-404 118,-440 C92,-404 60,-388 20,-382 C22,-404 12,-426 -4,-446 C-26,-412 -50,-390 -60,-372 Z', al('#3c1a0e', .55));
    draw('M-205,-432 C-160,-492 -60,-536 46,-500 C-50,-506 -130,-478 -205,-432 Z', hi); draw('M-98,-524 C-70,-572 -14,-596 36,-586 C-20,-576 -60,-554 -98,-524 Z', hi);
    draw('M72,-526 C130,-552 176,-520 206,-450 C170,-498 124,-522 72,-526 Z', hi); draw('M-306,-300 C-306,-370 -286,-404 -244,-420 C-276,-380 -290,-350 -306,-300 Z', hi);
    draw('M-228,-436 C-206,-500 -160,-534 -118,-524 C-160,-508 -198,-478 -228,-436 Z', hi);
  });
  draw(HP, null, LW);
}
const curls = (cx, cy, rx, ry, n, r, a0, a1) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) * D2R; p.push(cp(cx + cos(a) * rx, cy + sin(a) * ry, r * (1 + .12 * sin(i * 2.7)))); } return p; };
function hairBack(h, tw) {
  const c = h.color, d = sh(c, -.18);
  if (h.style === 'long') draw('M-262,-330 C-330,-150 -300,20 -262,92 C-170,120 170,120 262,92 C300,20 330,-150 262,-330 Z', d, LW);
  if (h.style === 'curly') { uni([...curls(0, -200, 262, 220, 15, 78, -10, 190), cp(0, -150, 250, 190)], d, LW / 2); }
  if (h.style === 'afro') { uni([...curls(0, -290, 262, 236, 20, 74, 0, 360), cp(0, -290, 260, 230)], c, LW / 2); }
  if (h.style === 'bun') uni([cp(0, -600, 78), cp(20, -590, 70)], c, LW / 2);
  if (h.style === 'puffs') uni([...curls(-225, -500, 60, 60, 7, 48, 0, 360), ...curls(225, -500, 60, 60, 7, 48, 0, 360), cp(-225, -500, 80), cp(225, -500, 80)], c, LW / 2);
  if (h.style === 'pony') uni([...curls(-275, -260, 46, 90, 9, 50, 0, 360), cp(-275, -260, 60, 90)], c, LW / 2);
}
function hairFront(h) {
  const c = h.color, hi = sh(c, .17);
  if (h.style === 'boy') return hairBoy(c);
  if (h.style === 'bald') return;
  if (h.style === 'afro' || h.style === 'curlyshort') {
    const ps = [...curls(0, -300, 205, 170, 11, 60, 195, 345), ...curls(0, -330, 150, 150, 8, 66, 200, 340)]; if (h.style === 'curlyshort') ps.push(...curls(0, -330, 235, 190, 13, 56, 180, 360));
    uni(ps, c, LW / 2); for (let i = 0; i < 9; i++) { const a = (205 + i * 17) * D2R; draw(`M${cos(a) * 190 - 18},${-330 + sin(a) * 170} q18,-24 38,-4`, null, 8, hi); } return;
  }
  const p = h.style === 'short' ? 'M-262,-250 C-290,-420 -200,-575 0,-580 C200,-575 290,-420 258,-250 C246,-300 236,-330 214,-356 C150,-420 60,-392 -20,-404 C-90,-414 -160,-390 -206,-350 C-232,-326 -246,-296 -262,-250 Z'
    : 'M-268,-180 C-310,-420 -200,-588 0,-588 C200,-588 310,-420 268,-180 C240,-250 226,-320 196,-372 C120,-400 40,-440 -30,-486 C-70,-420 -150,-370 -206,-342 C-232,-300 -246,-240 -268,-180 Z';
  draw(p, c); clip(p, () => { draw('M-190,-440 C-130,-540 0,-572 120,-540 C20,-540 -90,-500 -190,-440 Z', hi); draw('M150,-520 C210,-480 240,-420 244,-350 C214,-420 190,-470 150,-520 Z', hi); }); draw(p, null, LW);
}
function hat(h, t) {
  const c = h.color, d = sh(c, -.25), l = sh(c, .28);
  const dome = 'M-250,-385 C-262,-560 -140,-650 0,-650 C140,-650 262,-560 250,-385 Q0,-440 -250,-385 Z';
  if (h.type === 'cap') { draw(dome, c, LW); clip(dome, () => { draw('M-200,-450 C-190,-560 -90,-626 0,-634 C-80,-590 -140,-530 -150,-440 Z', l); if (h.panel) draw('M-70,-420 C-60,-560 -30,-620 0,-650 C40,-620 70,-560 76,-420 Z', h.panel, 6); }); draw(dome, null, LW);
    draw('M-120,-402 C0,-470 220,-474 330,-410 C346,-388 330,-372 300,-376 C200,-412 60,-410 -90,-378 Z', d, LW); ci(0, -652, 14, d, 8); if (h.badge) draw('M-10,-560 l34,-10 l34,10 q0,56 -34,72 q-34,-16 -34,-72 Z', '#ffc93c', 7); }
  if (h.type === 'quepe') { draw('M-255,-430 C-330,-520 -300,-600 -200,-620 C-80,-655 80,-655 200,-620 C300,-600 330,-520 255,-430 Z', c, LW); draw('M-220,-560 C-120,-610 60,-622 160,-600 C60,-596 -100,-570 -220,-560Z', l); draw('M-252,-440 Q0,-500 252,-440 L250,-392 Q0,-452 -250,-392 Z', '#ffc93c', 9); draw('M-215,-396 Q0,-470 215,-396 Q160,-350 0,-362 Q-160,-350 -215,-396Z', '#171a30', LW); draw('M-36,-590 l36,-12 l36,12 q2,58 -36,78 q-38,-20 -36,-78 Z', '#ffc93c', 8); }
  if (h.type === 'capacete' || h.type === 'bombeiro') { draw(dome, c, LW); clip(dome, () => { draw('M-210,-440 C-200,-560 -110,-620 -50,-636 C-120,-570 -140,-500 -140,-420 Z', l); draw('M110,-650 C230,-600 260,-480 250,-385 L170,-400 C180,-500 160,-580 110,-650Z', d); });
    draw('M-46,-640 C-52,-560 -56,-480 -56,-418 L56,-418 C56,-480 52,-560 46,-640 Q0,-666 -46,-640Z', sh(c, .12), 9); const w = h.type === 'bombeiro' ? 60 : 0; draw(`M${-275 - w},-388 Q0,${-462} ${275 + w},-388 Q${290 + w},-350 ${255 + w},-352 Q0,-416 ${-255 - w},-352 Q${-290 - w},-350 ${-275 - w},-388Z`, c, LW); if (w) draw('M-44,-560 l44,-22 l44,22 l-6,84 l-38,26 l-38,-26 Z', sh(c, .4), 9); }
  if (h.type === 'palha') { draw('M-190,-440 C-190,-590 -110,-650 0,-650 C110,-650 190,-590 190,-440 Z', c, LW); draw('M-190,-480 Q0,-530 190,-480 L192,-436 Q0,-486 -192,-436 Z', h.band || '#a3492b', 8); draw('M-390,-400 C-300,-490 300,-490 390,-400 C330,-340 160,-398 0,-398 C-160,-398 -330,-340 -390,-400 Z', c, LW);
    for (let i = -5; i < 6; i++) ln([[i * 62, -455 + abs(i) * 6], [i * 70, -412 + abs(i) * 5]], 4, al(sh(c, -.4), .6)); draw('M-150,-560 q50,-70 130,-72', null, 10, l); }
  if (h.type === 'touca') { draw('M-262,-360 C-280,-570 -140,-646 0,-646 C140,-646 280,-570 262,-360 Q0,-430 -262,-360Z', c, LW); for (let i = -4; i < 5; i++) draw(`M${i * 34},-640 Q${i * 62},-520 ${i * 58},-400`, null, 6, d); draw('M-275,-392 Q0,-470 275,-392 L270,-318 Q0,-396 -270,-318 Z', l, LW); uni(curls(0, -680, 26, 26, 6, 26, 0, 360), '#fff4e4', LW / 2); }
}
function heart(x, y, s, f = '#f0435b', lw = 0) { at(x, y, s, 0, () => draw('M0,34 C-58,-4 -40,-46 -14,-40 C-4,-38 0,-28 0,-22 C0,-28 4,-38 14,-40 C40,-46 58,-4 0,34 Z', f, lw)); }
export { heart };
function brows(sp, ps) {
  const e = ps.ex, turn = ps.turn, fx = turn * 58, eyes = [[-100 + fx * (turn > 0 ? 1.05 : .9), -235, 1], [103 + fx * .9, -238, 1 - abs(turn) * .14]];
  // sobrancelhas
  [[-1, eyes[0]], [1, eyes[1]]].forEach(([s, [x, y, k]]) => { const xi = x - s * 44 * k, xo = x + s * 46 * k, yb = y - 104 * lerp(1, e.es, .6) - e.bl; const yi = yb + e.bi, yo = yb + 12 + e.bo; draw(`M${xi},${yi} Q${(xi + xo) / 2},${(yi + yo) / 2 - 24} ${xo},${yo}`, null, sp.browW || 13, sp.browC || OUT); });
}
function face(sp, ps, t) {
  const e = ps.ex, turn = ps.turn, skin = sp.skin, fx = turn * 58, look = ps.look || [0, 0], bl = clamp(ps.blink || 0);
  const skD = sh(skin, -.16);
  const eyes = [[-100 + fx * (turn > 0 ? 1.05 : .9), -235, 1], [103 + fx * .9, -238, 1 - abs(turn) * .14]];
  if (e.blush > .02 || sp.blush) alpha(max(e.blush, sp.blush || 0), () => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) ln([[s * 172 + fx + i * 24 - 12, -128], [s * 172 + fx + i * 24 - 30, -100]], 10, '#f2574f'); });
  // olhos
  eyes.forEach(([x, y, k], i) => {
    const rx = 71 * k * e.es, ry = 78 * e.es, cl = max(bl, e.closed > .5 ? 1 : 0);
    if (e.closed > .5) { draw(`M${x - 62 * k},${y + 18} Q${x},${y - 62} ${x + 62 * k},${y + 18}`, null, 16); return; }
    if (bl > .82) { draw(`M${x - 62 * k},${y + 6} Q${x},${y + 34} ${x + 62 * k},${y + 6}`, null, 14); return; }
    const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 7); draw(p, '#fffdf8');
    clip(p, () => {
      el(x, y - ry * .72, rx * 1.1, ry * .55, al('#8f7f9a', .28));
      const px = x + clamp(look[0] * 22 + turn * 10, -30, 30) * k, py = y + 2 + clamp(look[1] * 22, -26, 26), r = 43 * e.ps;
      if (e.heart > .5) heart(px, py, 1.25 * (1 + .1 * sin(t * 13)), '#ef3f57', 9);
      else { el(px, py, r * k, r * 1.1, '#1a0c0a'); el(px, py + r * .45, r * .62 * k, r * .42, '#4a241a'); ci(px + 9 * k, py - r * .45, 15 * e.ps, '#fff'); ci(px - 17 * k, py + r * .55, 6, '#fff'); }
      const L = max(e.lid, bl * 1.05); if (L > .02) { const ly = y - ry + 2 * ry * L; const sl = i ? [e.bi, e.bo] : [e.bo, e.bi]; draw(`M${x - 90},${y - 130} L${x - 90},${ly + sl[0] * .8} Q${x},${ly + 22 * (1 - L)} ${x + 90},${ly + sl[1] * .8} L${x + 90},${y - 130} Z`, sh(skin, -.07), 12); }
    });
    draw(p, null, LW); if (sp.lash) for (const q of [0, 1]) { const s = i ? 1 : -1; ln([[x + s * rx * .82, y - ry * .55 + q * 20], [x + s * (rx + 20), y - ry * .78 + q * 24]], 9); }
  });
  if (sp.nose !== 0) draw(`M${4 + fx * 1.25},-168 q14,12 0,18`, null, 7, sh(skin, -.38));
  if (sp.glasses) { for (const [x, y, k] of eyes) { ci(x, y + 4, 92 * k, al('#cfeaf6', .18), 10); } ln([[eyes[0][0] + 92, -235], [eyes[1][0] - 88, -238]], 10); }
  if (sp.beard) { const f = fx; draw(`M${-196 + f},-150 C${-190 + f},-20 ${-80 + f * .6},14 ${f * .5},10 C${90 + f * .6},14 ${196 + f},-20 ${200 + f},-150 C${150 + f},-120 ${120 + f},-150 ${60 + f},-158 Q${f},-172 ${-60 + f},-158 C${-120 + f},-150 ${-150 + f},-120 ${-196 + f},-150 Z`, sp.beard, 10); }
  // boca
  const m = ps.mouth ? { ...e, ...ps.mouth } : e; const mx = 5 + fx * 1.15, my = -112, w = m.w * (1 - abs(turn) * .12), s = m.s, o = m.o;
  at(mx, my, 1, 0, () => {
    const cy = -s * 15;
    if (o < 5) draw(`M${-w},${cy} Q0,${cy + s * 48 + (s === 0 ? 0 : 0)} ${w},${cy}`, null, LW);
    else { const top = lerp(s * 10 - (s < 0 ? o * .35 : 0), -o * .62, m.r), bot = lerp(cy + o * 1.35 + max(0, s) * 8 - (s < 0 ? o * .3 : 0), o * .95, m.r), r = m.r;
      const cyy = lerp(cy, 0, r); const p = new Path2D(`M${-w},${cyy} C${-w * lerp(.6, 1, r)},${top} ${w * lerp(.6, 1, r)},${top} ${w},${cyy} C${w * lerp(.86, 1, r)},${bot} ${-w * lerp(.86, 1, r)},${bot} ${-w},${cyy} Z`);
      draw(p, '#6d1522'); clip(p, () => { if (o > 16) el(0, bot * .8, w * .72, o * .5, '#f26a78'); if (o > 9 && r < .6 && s > -.5) re(-w, min(top, cyy) - 20, w * 2, 20 + max(9, o * .2) + (cyy - min(top, cyy)) * .5, '#fff'); }); draw(p, null, 11); }
  });
  if (sp.mustache) { const f = fx * 1.15 + 5; draw(`M${f},-150 C${-30 + f},-172 ${-80 + f},-162 ${-108 + f},-124 C${-70 + f},-118 ${-30 + f},-118 ${f},-132 C${30 + f},-118 ${70 + f},-118 ${108 + f},-124 C${80 + f},-162 ${30 + f},-172 ${f},-150Z`, sp.mustache, 9); }
  if (e.tear > .3) for (const [x, y, k] of eyes) { const s = x < fx ? -1 : 1; for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i * .5) % 1; at(x + s * 46, y + 24 + q * 118, (1 - q * .3), 0, () => draw('M0,-30 C20,0 22,30 0,32 C-22,30 -20,0 0,-30Z', '#6cc7f5', 7, '#1d6ea8')); } draw(`M${x + s * 30},${y + 14} q${s * 34},50 ${s * 14},100 q${-s * 34},20 ${-s * 32},-20 q${s * 8},-40 ${s * 18},-80Z`, al('#8fd8fb', .9), 6, '#1d6ea8'); }
  if (e.sweat > .3) for (let i = 0; i < 2; i++) { const q = (t * .9 + i * .5) % 1; alpha(1 - q, () => at(fx * .4 + (i ? 214 : -214), -330 + q * 90, .8, 0, () => draw('M0,-30 C20,0 22,30 0,32 C-22,30 -20,0 0,-30Z', '#9adcfb', 7, '#1d6ea8'))); }
}
function head(sp, ps, t) {
  const skin = sp.skin, dk = sh(skin, -.17), turn = ps.turn;
  const ears = [[-272 + turn * 62, -172], [250 + turn * -14, -190]];
  ears.forEach(([x, y], i) => { if (i === 1 && turn > .55) return; el(x, y, 46, 54, skin, LW); draw(`M${x - 14},${y - 24} q${i ? 30 : -14},16 ${i ? 4 : 14},50`, dk); if (sp.earring) ci(x + (i ? 6 : -6), y + 60, 19, '#ffc93c', 8); });
  const f = P('M-242,-240 C-242,-390 -150,-478 0,-478 C150,-478 247,-390 247,-240 C247,-96 140,2 0,2 C-140,2 -242,-96 -242,-240 Z');
  draw(f, skin); clip(f, () => { draw('M-250,-250 C-230,-70 -110,-24 20,-26 C130,-28 220,-90 250,-220 L260,20 L-260,20 Z', dk); draw('M-250,-450 L250,-450 L250,-330 C120,-400 -100,-340 -250,-240 Z', al(sh(skin, -.35), .28)); });
  draw(f, null, LW);
  face(sp, ps, t);
  hairFront(sp.hair); brows(sp, ps);
  if (sp.hat) hat(sp.hat, t);
  // sobrancelhas aparecem por cima do cabelo quando altas (como na prancha oficial)
}
// ───────────── mãos ─────────────
function hand(kind, skin, glove) {
  const f = glove || skin, L = 6.5, d = sh(f, -.2); // eixo +y = prolongamento do antebraço
  if (kind === 'open') { uni([cp(0, 34, 45), cap(-28, 50, -40, 96, 14), cap(-8, 60, -12, 112, 14.5), cap(14, 60, 18, 108, 14.5), cap(34, 48, 48, 88, 13), cap(-34, 24, -72, 40, 14)], f, L); draw('M-16,30 q18,14 34,2', null, 6, d); }
  else if (kind === 'point') { uni([cp(0, 32, 46), cap(0, 40, 0, 112, 15)], f, L); draw('M-30,46 q12,14 22,4 M18,50 q14,6 20,-6', null, 6, d); }
  else if (kind === 'thumb') { uni([cp(0, 34, 46), cap(-20, 22, -56, -18, 16)], f, L); draw('M14,22 q18,2 26,-4 M14,44 q18,2 26,-4', null, 6, d); }
  else { uni([cp(0, 30, 50)], f, L); draw('M-26,38 q10,22 30,18', null, 6, d); }
}
// ───────────── roupas ─────────────
const star = (x, y, r) => { let s = ''; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; s += (i ? 'L' : 'M') + (x + cos(a) * q).toFixed(1) + ',' + (y + sin(a) * q).toFixed(1); } return s + 'Z'; };
function torsoPath(hem = -342, fl = 0) { return `M-112,-704 Q-150,-698 -154,-640 L${-168 - fl},${hem} Q0,${hem + 20} ${168 + fl},${hem} L154,-640 Q150,-698 112,-704 Q0,-676 -112,-704 Z`; }
const band = (y, h, c, lw = 0) => { re(-230, y, 460, h, c, lw); };
const refl = y => { band(y, 40, '#ffe34d', 5); band(y + 13, 14, '#e9eef2'); };
const TOPS = {
  hoodie(c, d, l, dx) { const k = P(`M${-128 + dx},-440 L${-86 + dx},-512 L${86 + dx},-512 L${128 + dx},-440 L${132 + dx},-402 L${-132 + dx},-402 Z`); draw(k, sh(c, .06), 9); ln([[-78 + dx, -500], [80 + dx, -500]], 8, l); band(-392, 60, c, 11); band(-388, 14, l); for (const x of [-46, 46]) { ln([[x + dx, -664], [x - 2 + dx, -566]], 28); ln([[x + dx, -664], [x - 2 + dx, -566]], 16, '#fff'); } },
  regata(c, d, l, dx, sp) { draw(`M-160,-720 L-86,-720 Q-80,-600 -150,-560 L-190,-560Z M160,-720 L86,-720 Q80,-600 150,-560 L190,-560Z`, sp.skin, 11); draw(`M-72,-720 Q0,-600 72,-720Z`, sp.skin, 11); draw(`M-60,-420 q20,30 60,24 M40,-470 q30,20 70,6`, null, 7, d); },
  camiseta(c, d, l, dx, sp) { draw('M-66,-720 Q0,-630 66,-720Z', sp.skin, 11); if (sp.o.stripe) { band(-590, 60, sp.o.stripe); band(-500, 60, sp.o.stripe); } if (sp.o.side) { for (const s of [-1, 1]) ln([[s * 150, -690], [s * 160, -350]], 22, sp.o.side); } if (sp.o.num) { G.c.fillStyle = '#fff'; G.c.font = '150px Anton'; G.c.textAlign = 'center'; G.c.fillText(sp.o.num, dx, -420); } if (sp.o.floral) for (let i = 0; i < 16; i++) { const x = -140 + h1(i) * 280, y = -660 + h1(i + 40) * 300; for (let k = 0; k < 5; k++) ci(x + cos(k * 1.256) * 13, y + sin(k * 1.256) * 13, 10, sp.o.floral); ci(x, y, 7, '#ffd84a'); } if (sp.o.dots) for (let i = 0; i < 22; i++) ci(-150 + (i % 5) * 72 + (floor5(i) % 2) * 34, -660 + floor5(i) * 66, 12, sp.o.dots); },
  escolar(c, d, l, dx, sp) { draw('M-64,-720 L0,-624 L64,-720Z', sp.skin, 9); draw('M-86,-716 L0,-592 L86,-716 L58,-722 L0,-636 L-58,-722Z', '#2f69b8', 9); draw(`M${66 + dx},-560 l46,0 l0,38 q-23,26 -46,0Z`, '#2f69b8', 6); draw('M-128,-712 Q-100,-600 -122,-420 L-156,-420 Q-146,-600 -168,-690Z M128,-712 Q100,-600 122,-420 L156,-420 Q146,-600 168,-690Z', '#22356b', 9); },
  polo(c, d, l, dx, sp) { draw('M-54,-720 L0,-640 L54,-720Z', sp.skin, 9); draw(`M-92,-716 L-30,-640 L0,-660 L-44,-724Z M92,-716 L30,-640 L0,-660 L44,-724Z`, l, 9); ln([[dx * .5, -655], [dx * .5, -570]], 8); ci(16 + dx * .5, -620, 6, '#fff', 4); ci(16 + dx * .5, -585, 6, '#fff', 4); draw(`M${60 + dx},-580 l66,0 l-4,60 l-58,0Z`, d, 7); band(-384, 44, '#5a3520', 9); rr(-24 + dx, -388, 48, 46, 6, '#c9a25a', 8); },
  social(c, d, l, dx) { draw(`M${-60 + dx * .6},-720 L${dx},-450 L${60 + dx * .6},-720Z`, '#fbfbff', 8); draw(`M${-16 + dx * .8},-676 L${16 + dx * .8},-676 L${12 + dx * .8},-640 L${26 + dx},-520 L${dx},-484 L${-26 + dx},-520 L${-12 + dx * .8},-640Z`, '#c9283c', 8); draw(`M-108,-716 L${-70},-560 L${dx},-440 L${-46 + dx * .5},-600 L-52,-724Z M108,-716 L70,-560 L${dx},-440 L${46 + dx * .5},-600 L52,-724Z`, l, 10); ln([[dx, -440], [dx, -320]], 9); ci(18 + dx, -420, 8, '#171a30'); draw(`M${76},-590 l50,-8 l2,22 l-50,8Z`, '#fff', 6); for (const s of [-1, 1]) draw(`M${s * 60},-428 l${s * 76},-6 l0,24 l${-s * 74},6Z`, d, 7); },
  blazer(c, d, l, dx) { draw(`M${-60 + dx * .6},-720 L${dx},-450 L${60 + dx * .6},-720Z`, '#1f7e88', 8); draw(`M-108,-716 L-70,-560 L${dx},-440 L${-46 + dx * .5},-600 L-52,-724Z M108,-716 L70,-560 L${dx},-440 L${46 + dx * .5},-600 L52,-724Z`, l, 10); ln([[dx, -440], [dx, -320]], 9); for (const s of [-1, 1]) draw(`M${s * 60},-428 l${s * 76},-6 l0,24 l${-s * 74},6Z`, d, 7); },
  pijama(c, d, l, dx, sp) { for (let i = 0; i < 18; i++) draw(star(-150 + (i % 5) * 74 + (floor5(i) % 2) * 30, -650 + floor5(i) * 84, 19), '#ffe07a'); draw('M-52,-720 L0,-640 L52,-720Z', sp.skin, 9); draw('M-92,-716 L-30,-640 L0,-660 L-44,-724Z M92,-716 L30,-640 L0,-660 L44,-724Z', l, 9); ln([[dx * .6, -650], [dx * .8, -330]], 8); for (let i = 0; i < 4; i++) ci(20 + dx * .7, -610 + i * 66, 9, '#fff', 5); },
  jaleco(c, d, l, dx) { draw(`M${-66 + dx * .6},-720 L${-44 + dx},-300 L${44 + dx},-300 L${66 + dx * .6},-720Z`, '#a78bd4', 9); draw(`M-108,-716 L-80,-560 L${-40 + dx},-470 L-52,-724Z M108,-716 L80,-560 L${40 + dx},-470 L52,-724Z`, l, 10); draw(`M-70,-710 C-90,-560 -60,-520 -40,-520 M70,-710 C90,-620 86,-560 84,-540`, null, 16); ci(84, -524, 22, '#c9d3dc', 9); draw('M-62,-520 q22,-40 44,0 q4,44 -22,44 q-26,0 -22,-44', null, 11); for (const s of [-1, 1]) rr(s * 105 - 36, -420, 72, 70, 8, sh(c, -.05), 8); },
  scrub(c, d, l, dx, sp) { draw('M-60,-720 L0,-610 L60,-720Z', sp.skin, 11); rr(48 + dx, -580, 72, 70, 8, d, 8); },
  policia(c, d, l, dx) { draw('M-54,-720 L0,-640 L54,-720Z', '#10152c', 9); draw('M-92,-716 L-30,-640 L0,-660 L-44,-724Z M92,-716 L30,-640 L0,-660 L44,-724Z', l, 9); ln([[dx * .6, -650], [dx * .8, -400]], 7); draw(`M${64 + dx},-590 l30,-12 l30,12 q2,54 -30,74 q-32,-20 -30,-74Z`, '#ffc93c', 8); rr(-120 + dx, -580, 74, 54, 8, d, 7); band(-404, 48, '#14141c', 9); rr(-26 + dx, -406, 52, 50, 6, '#cfd6dc', 8); for (const s of [-1, 1]) rr(s * 118 - 30, -410, 60, 66, 10, '#23232e', 8); },
  bombeiro(c, d, l, dx) { refl(-600); refl(-480); ln([[dx * .6, -700], [dx * .8, -400]], 8); draw('M-128,-712 Q-104,-600 -112,-420 L-146,-420 Q-140,-600 -164,-690Z M128,-712 Q104,-600 112,-420 L146,-420 Q140,-600 164,-690Z', '#2b2b33', 9); band(-420, 50, '#1c1c22', 9); rr(-28 + dx, -424, 56, 56, 6, '#cfd6dc', 8); },
  colete(c, d, l, dx, sp) { draw(`M-60,-720 L${dx},-560 L60,-720Z`, sp.o.under, 9); for (const s of [-1, 1]) { ln([[s * 100, -710], [s * 104, -340]], 40); ln([[s * 100, -710], [s * 104, -340]], 28, '#ffe34d'); } refl(-520); refl(-430); ln([[dx, -560], [dx, -330]], 9); },
  macacao(c, d, l, dx) { refl(-560); refl(-440); ln([[dx, -690], [dx, -330]], 8); draw('M-92,-716 L-30,-640 L0,-660 L-44,-724Z M92,-716 L30,-640 L0,-660 L44,-724Z', l, 9); },
  xadrez(c, d, l, dx, sp) { for (let i = -3; i < 4; i++) { ln([[i * 52, -720], [i * 56, -320]], 18, al(sh(c, -.35), .5)); } for (let i = 0; i < 7; i++) band(-690 + i * 54, 18, al(sh(c, .4), .4)); draw('M-54,-720 L0,-640 L54,-720Z', sp.skin, 9); draw('M-92,-716 L-30,-640 L0,-660 L-44,-724Z M92,-716 L30,-640 L0,-660 L44,-724Z', l, 9); ln([[dx * .6, -650], [dx * .8, -330]], 8); band(-384, 44, '#4b2a18', 9); rr(-24 + dx, -388, 48, 46, 6, '#d5ad5c', 8); },
  casaco(c, d, l, dx) { for (let i = 0; i < 5; i++) draw(`M-180,${-640 + i * 76} Q0,${-612 + i * 76} 180,${-640 + i * 76}`, null, 9, d); for (let i = 0; i < 5; i++) draw(`M-140,${-626 + i * 76} Q-60,${-608 + i * 76} -20,${-606 + i * 76}`, null, 9, l); ln([[dx, -690], [dx, -300]], 10); },
  capa(c, d, l, dx) { ln([[dx, -690], [dx, -240]], 9); for (let i = 0; i < 4; i++) ci(22 + dx, -620 + i * 84, 10, d, 6); for (const s of [-1, 1]) { rr(s * 100 - 42, -420, 84, 82, 10, sh(c, -.06), 9); rr(s * 100 - 46, -432, 92, 30, 8, l, 8); } },
  praia(c, d, l, dx, sp) { draw(`M${-46 + dx * .6},-720 L${-52 + dx},-320 L${52 + dx},-320 L${46 + dx * .6},-720Z`, '#fff', 9); draw('M-30,-720 Q0,-664 30,-720Z', sp.skin, 9); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (82 + h1(i) * 60), y = -650 + floor5(i * 2.4) * 74; at(x, y, 1, h1(i + 9) * 6, () => { for (let k = -2; k < 3; k++) draw(`M0,0 Q${k * 14},-20 ${k * 16},-34`, null, 9, '#1f8f86'); }); } draw('M-92,-716 L-46,-630 L-40,-724Z M92,-716 L46,-630 L40,-724Z', l, 9); },
  blusa(c, d, l, dx, sp) { draw('M-60,-720 Q0,-640 60,-720Z', sp.skin, 9); if (sp.o.collar) draw('M-92,-716 Q-50,-640 0,-664 L-44,-724Z M92,-716 Q50,-640 0,-664 L44,-724Z', '#fff', 9); if (sp.o.flor) for (let i = 0; i < 12; i++) { const x = -130 + h1(i + 3) * 260, y = -640 + h1(i + 77) * 280; for (let k = 0; k < 5; k++) ci(x + cos(k * 1.256) * 14, y + sin(k * 1.256) * 14, 11, sp.o.flor); ci(x, y, 8, '#ffd84a'); } if (sp.o.dots) for (let i = 0; i < 25; i++) ci(-150 + (i % 5) * 74 + (floor5(i) % 2) * 34, -650 + floor5(i) * 66, 12, sp.o.dots); if (sp.o.apron) { draw('M-90,-600 L90,-600 L130,-330 L-130,-330Z', sp.o.apron, 10); } },
};
const floor5 = i => Math.floor(i / 5);
export const OUTFITS = {
  oficial: { top: 'hoodie', c: '#27869e', sleeve: 'l', pants: '#24508f', shoe: ['#8c4c26', '#fff7ea'] },
  pijama: { top: 'pijama', c: '#6fb4ea', sleeve: 'l', pants: '#6fb4ea', stars: 1, shoe: ['#5aa6ee', '#4a90d8'] },
  regata: { top: 'regata', c: '#ffffff', sleeve: 'n', pants: '#2368c4', short: 1, shoe: 'chinelo' },
  escolar: { top: 'escolar', c: '#fbfcff', sleeve: 's', trim: '#2f69b8', pants: '#25407c', shoe: ['#4a506e', '#fff'], pack: '#22356b' },
  trabalho: { top: 'polo', c: '#8f9199', sleeve: 's', pants: '#55525c', shoe: ['#5e4c42', '#3d3430'] },
  operario: { top: 'colete', c: '#ff8a1f', under: '#2a4f93', sleeve: 's', sc: '#2a4f93', pants: '#2a4f93', shoe: ['#7a4322', '#5a3018'] },
  esporte: { top: 'camiseta', c: '#ff7420', sleeve: 's', side: '#fff', pants: '#2b2b33', pside: '#fff', short: 1, sock: '#fff', shoe: ['#4a506e', '#fff'] },
  social: { top: 'social', c: '#232c58', sleeve: 'l', cuff: '#fff', pants: '#1f274f', shoe: ['#3a221a', '#22140f'] },
  blazer: { top: 'blazer', c: '#d9b98a', sleeve: 'l', pants: '#3b3440', shoe: ['#5e3520', '#3a2014'] },
  praia: { top: 'praia', c: '#7fdcc8', sleeve: 's', pants: '#d8b078', short: 1, shoe: 'chinelo' },
  rural: { top: 'xadrez', c: '#c63a42', sleeve: 'l', pants: '#c2a06a', shoe: ['#7a4322', '#5a3018'], boot: 1 },
  chuva: { top: 'capa', c: '#ffcc1a', sleeve: 'l', hem: -230, fl: 26, pants: '#2a4378', shoe: ['#ffcc1a', '#d79f0c'], boot: 1, hood: '#ffcc1a' },
  inverno: { top: 'casaco', c: '#1f6a80', sleeve: 'l', hem: -320, fl: 14, puff: 10, pants: '#24508f', shoe: ['#7a4322', '#5a3018'], boot: 1, scarf: '#2fa3a6' },
  trilha: { top: 'polo', c: '#6f8f4a', sleeve: 's', pants: '#a98a5a', shoe: ['#7a4322', '#5a3018'], boot: 1, pack: '#c4632d' },
};
// ───────────── corpo ─────────────
const HIP = -352, TH = 142, SHN = 142, ANK = 72; export const PE = { calcanhar: { x: -58, y: ANK }, ponta: { x: 92, y: ANK }, alturaTornozelo: ANK };
function shoe(o, f, skin) {
  const L = -86 + 18 * f, R = 86 + 34 * f, pk = -14 * f;
  if (o.shoe === 'chinelo') { const p = `M${L + 6},56 C${L},10 ${-50 + pk},-14 ${pk},-14 C${50 + 10 * f},-14 ${R - 4},14 ${R - 6},56 Z`; draw(p, skin, LW); for (let i = 0; i < 3; i++) ln([[R - 34 - i * 20 * (1 - f * .3), 40], [R - 34 - i * 20 * (1 - f * .3), 54]], 6, sh(skin, -.35)); rr(L - 2, 50, R - L + 4, 22, 11, '#2f6fc0', 11); draw(`M${L + 30},50 Q${pk},-8 ${R - 34},50`, null, 14, '#1f5aa8'); return; }
  const [c, s] = o.shoe, p = `M${L},52 C${L - 4},0 ${-52 + pk},-30 ${pk},-30 C${50 + 6 * f},-30 ${R + 4},0 ${R},52 Z`;
  draw(p, c, LW); clip(p, () => { draw(`M${L},60 C${L},18 ${-40 + pk},-18 ${pk + 20},-22 C${-20 + pk},0 ${L + 50},20 ${L + 46},60Z`, sh(c, .16)); draw(`M${R - 50},60 C${R - 30},30 ${R - 30},6 ${R - 40},-10 L${R + 10},0 L${R + 10},60Z`, sh(c, -.22)); }); draw(p, null, LW);
  rr(L - 6, 44, R - L + 12, 29, 12, s, 11); if (o.shoe[1] === '#fff') { ln([[-26 + pk + 40 * f, -8], [14 + pk + 40 * f, -2]], 7, '#fff'); ln([[-20 + pk + 44 * f, 10], [24 + pk + 44 * f, 14]], 7, '#fff'); }
}
function leg(o, sp, hip, kn, an, ang, f, dark) {
  const pc = dark ? sh(o.pants, -.22) : o.pants, sk = dark ? sh(sp.skin, -.15) : sp.skin;
  const down = [an[0] - sin(ang) * -14, an[1] - 2];
  if (o.short || o.skirt) { draw(limb(hip, kn, down, 44, 40, 38), sk, LW); if (o.sock) draw(limb(hip, kn, down, 44, 42, 42, .72, 1), o.sock, 10); if (!o.skirt) { const p = limb(hip, kn, an, 66, 76, 76, 0, .52); draw(p, pc, LW); if (o.pside) clip(p, () => draw(limb([hip[0] - 40, hip[1]], [kn[0] - 46, kn[1]], [an[0] - 46, an[1]], 6, 6, 6), o.pside)); } }
  else { const p = limb(hip, kn, down, 66, 63, 60); draw(p, pc); clip(p, () => { draw(limb([hip[0] + 46, hip[1]], [kn[0] + 46, kn[1]], [an[0] + 46, an[1]], 22, 22, 22), sh(pc, -.2)); draw(limb([hip[0] - 40, hip[1]], [kn[0] - 40, kn[1]], [an[0] - 40, an[1]], 7, 7, 7), sh(pc, .14)); if (o.stars) for (let i = 0; i < 4; i++) draw(star(lerp(hip[0], an[0], i / 3.4) + (i % 2 ? 24 : -26), lerp(hip[1] + 40, an[1], i / 3.4), 17), '#ffe07a'); if (o.prefl) { const m = [lerp(kn[0], an[0], .45), lerp(kn[1], an[1], .45)]; re(m[0] - 90, m[1] - 18, 180, 36, '#ffe34d', 5); re(m[0] - 90, m[1] - 6, 180, 12, '#e9eef2'); } }); draw(p, null, LW); }
  at(an[0], an[1], 1, ang, () => { if (o.boot) { rr(-58, -58, 118, 90, 16, dark ? sh(o.shoe[0], -.2) : o.shoe[0], LW); re(-50, -50, 102, 14, sh(o.shoe[0], .2)); } shoe(dark && Array.isArray(o.shoe) ? { ...o, shoe: [sh(o.shoe[0], -.2), sh(o.shoe[1], -.12)] } : o, f, sk); });
}
function arm(o, sp, S, th1, th2, kind, prop, dark, t, L1 = 158, L2 = 150) {
  { const up = clamp((abs(th1) - 50) / 50) * .2 + 1; L1 *= up; L2 *= up; }
  const E = [S[0] + sin(th1 * D2R) * L1, S[1] + cos(th1 * D2R) * L1], Wr = [E[0] + sin(th2 * D2R) * L2, E[1] + cos(th2 * D2R) * L2];
  const c0 = o.sc || o.c, c = dark ? sh(c0, -.2) : c0, sk = dark ? sh(sp.skin, -.13) : sp.skin, pf = o.puff || 0;
  const hnd = () => at(Wr[0], Wr[1], 1, -(th2 * D2R), () => { if (prop && prop.behind) prop.draw(t, th2); hand(kind, sk, o.glove); if (prop && !prop.behind) prop.draw(t, th2); });
  if (o.sleeve === 'l') { hnd(); const e2 = [E[0] + sin(th2 * D2R) * (L2 - 4), E[1] + cos(th2 * D2R) * (L2 - 4)]; const p = limb(S, E, e2, 44 + pf, 48 + pf, 55 + pf); draw(p, c); clip(p, () => { draw(limb([S[0] + 30, S[1]], [E[0] + 34, E[1]], [e2[0] + 40, e2[1]], 18, 20, 22), sh(c, -.18)); draw(limb([S[0] - 24, S[1] + 14], [E[0] - 28, E[1]], [e2[0] - 34, e2[1]], 7, 8, 8), sh(c, .16)); if (o.top === 'pijama') for (let i = 0; i < 4; i++) { const k = i / 3.2; draw(star(lerp(S[0], e2[0], k) + (i % 2 ? 16 : -16), lerp(S[1], e2[1], k), 16), '#ffe07a'); } if (o.top === 'xadrez') for (let i = 0; i < 6; i++) { const q = limb(S, E, e2, 70, 70, 70, i / 6 + .04, i / 6 + .1); draw(q, al(sh(c, .4), .4)); } if (o.top === 'casaco') for (let i = 1; i < 4; i++) draw(limb(S, E, e2, 80, 80, 80, i / 4, i / 4 + .025), sh(c, -.3)); if (o.top === 'bombeiro' || o.top === 'macacao') { draw(limb(S, E, e2, 90, 90, 90, .55, .68), '#ffe34d'); draw(limb(S, E, e2, 90, 90, 90, .6, .64), '#e9eef2'); } if (o.cuff) draw(limb(S, E, e2, 90, 90, 90, .94, 1), o.cuff); }); draw(p, null, LW); return Wr; }
  const q = limb(S, E, Wr, 40, 37, 34); draw(q, sk); clip(q, () => draw(limb([S[0] + 26, S[1]], [E[0] + 26, E[1]], [Wr[0] + 26, Wr[1]], 14, 14, 14), sh(sk, -.15))); draw(q, null, LW); hnd(); clip(q, () => draw(limb(S, E, Wr, 34, 31, 28, .8, 1), sk));
  if (o.sleeve === 's') { const p = limb(S, E, Wr, 46, 58, 62, 0, .4); draw(p, c, LW); clip(p, () => { draw(limb([S[0] + 32, S[1]], [E[0] + 36, E[1]], [Wr[0] + 40, Wr[1]], 18, 20, 22), sh(c, -.16)); if (o.trim) draw(limb(S, E, Wr, 90, 90, 90, .33, .4), o.trim); }); draw(p, null, LW); }
  return Wr;
}
/** desenha a figura (origem no chão, entre os pés) */
export function figure(sp, ps, t) {
  const o = sp.o, turn = ps.turn || 0, tw = 1 - .2 * abs(turn), dx = turn * 44, c = o.c, by = ps.by || 0, bx = ps.bx || 0, lean = (ps.lean || 0) * D2R;
  const f = ps.footF ?? turn;
  // pernas
  const hx = lerp(84, 22, turn), hy = HIP + by;
  const feet = ps.feet || { F: { x: 92, y: -ANK, ang: 0 }, N: { x: -92, y: -ANK, ang: 0 } };
  const juntas = {};
  const legs = [['F', hx], ['N', -hx]].map(([n, x]) => { const a = feet[n], q = { x: x + bx, y: hy }, k = ikPerna(q, { x: a.x, y: a.y }, TH, SHN, 1); juntas[n] = { quadril: q, joelho: k.joelho, tornozelo: k.tornozelo }; const kn = [lerp(lerp(q.x, k.tornozelo.x, .5), k.joelho.x, ps.kneeF ?? turn), k.joelho.y]; return () => leg(o, sp, [q.x, q.y], kn, [k.tornozelo.x, k.tornozelo.y], a.ang, f, n === 'F' && turn > .5); });
  legs[0](); legs[1]();
  const c0 = G.c; c0.save(); c0.translate(bx, by); c0.translate(0, -360); c0.rotate(lean); c0.translate(0, 360);
  if (!o.skirt) re(-hx - 40, -372, hx * 2 + 80, 44, o.pants); if (!o.skirt && turn < .5) ln([[-30, -326], [30, -326]], 11);
  const SL = [lerp(-128, 6, turn), -652], SR = [lerp(128, 26, turn), -652], aL = ps.armL || [-14, -8, 'fist'], aR = ps.armR || [14, 8, 'fist'];
  const back = turn > .5;
  at((ps.hx || 0) + turn * 12, -706 + (ps.hy || 0), 1, (ps.hr || 0) * D2R, () => hairBack(sp.hair));
  if (o.pack) { rr(-190 + turn * -60, -690, 380 - turn * 120, 300, 60, o.pack, LW); }
  if (sp.cape) sp.cape(t);
  if (back && !ps.frontR) arm(o, sp, SR, aR[0], aR[1], aR[2], ps.propR, true, t);
  if (o.skirt) { const w = 128 * tw, k = `M${-w},-470 L${-208 * tw},-206 Q0,-176 ${208 * tw},-206 L${w},-470Z`; const sw = sin(t * 5 + 1) * 6; draw(k, o.skirt, LW); clip(k, () => { for (let i = -3; i < 4; i++) ln([[i * 34, -460], [i * 56 + sw, -180]], 8, sh(o.skirt, -.2)); if (o.sdots) for (let i = 0; i < 20; i++) ci(-170 + (i % 5) * 84 + (floor5(i) % 2) * 36, -440 + floor5(i) * 62, 12, o.sdots); re(-220, -226, 440, 14, sh(o.skirt, .3)); }); draw(k, null, LW); }
  const tp = torsoPath(o.skirt ? -430 : (o.hem || -342), o.fl || 0);
  c0.save(); c0.scale(tw, 1); const neck = P('M-52,-740 L52,-740 L60,-660 Q0,-640 -60,-660Z'); draw(neck, sh(sp.skin, -.2), 10);
  draw(tp, c); clip(tp, () => { TOPS[o.top](c, sh(c, -.22), sh(c, .16), dx, sp); draw('M96,-720 C130,-600 120,-450 110,-200 L240,-200 L240,-720Z', al(sh(c, -.55), .3)); draw('M-200,-720 L-128,-720 C-140,-600 -146,-460 -150,-300 L-230,-300Z', al('#fff6dc', .22)); re(-200, -724, 400, 44, al(sh(c, -.7), .3)); });
  draw(tp, null, LW);
  if (o.top === 'hoodie' || o.hood) { const hc = o.hood || c; draw('M-160,-692 C-168,-742 -110,-752 0,-700 C110,-752 168,-742 160,-692 C150,-656 70,-650 0,-642 C-70,-650 -150,-656 -160,-692 Z', hc); draw('M-150,-700 C-140,-728 -80,-730 -30,-704 C-70,-708 -120,-706 -150,-700Z', sh(hc, .2)); draw('M-160,-692 C-168,-742 -110,-752 0,-700 C110,-752 168,-742 160,-692 C150,-656 70,-650 0,-642 C-70,-650 -150,-656 -160,-692 Z', null, LW); draw('M-40,-712 L0,-664 L40,-712Z', sp.skin, 10); }
  if (o.scarf) { draw('M50,-690 L120,-690 L112,-500 L52,-500Z', sh(o.scarf, -.1), LW); for (let i = 0; i < 4; i++) ln([[60 + i * 15, -505], [60 + i * 15, -478]], 8); draw('M-170,-700 Q0,-640 170,-700 L160,-752 Q0,-700 -160,-752Z', o.scarf, LW); }
  c0.restore();
  if (!ps.frontL) arm(o, sp, SL, aL[0], aL[1], aL[2], ps.propL, false, t);
  if (!back && !ps.frontR) arm(o, sp, SR, aR[0], aR[1], aR[2], ps.propR, false, t);
  at((ps.hx || 0) + turn * 12, -706 + (ps.hy || 0), sp.hs || 1, (ps.hr || 0) * D2R, () => head(sp, ps, t));
  if (ps.frontL) arm(o, sp, SL, aL[0], aL[1], aL[2], ps.propL, false, t);
  if (ps.frontR) arm(o, sp, SR, aR[0], aR[1], aR[2], ps.propR, false, t);
  c0.restore(); return juntas;
}
// ───────────── composição: luz, sombra projetada, reflexo ─────────────
let S1, S2; const U = { w: 1500, up: 1720, dn: 60 };
export const LUZ = { dia: { dir: -1, k: '#fff3c8', ka: .3, a: '#3a3f78', aa: .05, sh: .3, len: .3 }, manha: { dir: 1, k: '#ffd59a', ka: .42, a: '#5b4a8a', aa: .08, sh: .32, len: .5 }, por: { dir: 1, k: '#ffb45e', ka: .55, a: '#5a2f6a', aa: .16, sh: .4, len: .7 }, noite: { dir: -1, k: '#ffd486', ka: .36, a: '#1f2560', aa: .3, sh: .4, len: .25 }, chuva: { dir: -1, k: '#d5e8ff', ka: .2, a: '#2c3f63', aa: .2, sh: .25, len: .1 }, frio: { dir: -1, k: '#f2f8ff', ka: .32, a: '#51709a', aa: .1, sh: .22, len: .25 }, mata: { dir: -1, k: '#eaf7a0', ka: .34, a: '#0f4a45', aa: .13, sh: .34, len: .2 }, sol: { dir: -1, k: '#fff2b8', ka: .45, a: '#7a3c1c', aa: .06, sh: .38, len: .16 }, int: { dir: -1, k: '#ffe2ae', ka: .3, a: '#5b4466', aa: .06, sh: .25, len: .12 } };
export function actor(sp, ps, t, { x, y, h = 560, flip = 1, luz = 'dia', shadow = 1, refl = 0, hero = 0, cut = 0 } = {}) {
  const s = h * (sp.k || 1) / 1330, c = G.c, L = LUZ[luz];
  const m = c.getTransform(), q = clamp(hypot2(m.a, m.b), .4, 2.2), k = s * q, w = Math.ceil(U.w * k), hh = Math.ceil((U.up + U.dn) * k);
  if (!S1 || S1.width < w || S1.height < hh) { S1 = new OffscreenCanvas(max(w, S1?.width || 0), max(hh, S1?.height || 0)); S2 = new OffscreenCanvas(S1.width, S1.height); }
  const g = S1.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, hh);
  g.setTransform(k * flip, 0, 0, k, w / 2, U.up * k); G.c = g; const j = figure(sp, ps, t);
  const g2 = S2.getContext('2d'); g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, w, hh); g2.drawImage(S1, 0, 0, w, hh, 0, 0, w, hh);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply';
  g.fillStyle = al(L.a, L.aa); g.fillRect(0, 0, w, hh);
  const cx = w / 2, R = 330 * k, gr = g.createLinearGradient(cx - R, 0, cx + R, 0); const A = al(L.k, L.ka), Z = al(L.k, 0), D = al(L.a, .26), Z2 = al(L.a, 0);
  if (L.dir < 0) { gr.addColorStop(.62, Z2); gr.addColorStop(1, D); } else { gr.addColorStop(0, D); gr.addColorStop(.38, Z2); }
  g.fillStyle = gr; g.fillRect(0, 0, w, hh); const gv = g.createLinearGradient(0, U.up * k - 420 * k, 0, U.up * k); gv.addColorStop(0, al(L.a, 0)); gv.addColorStop(1, al(L.a, .22)); g.fillStyle = gv; g.fillRect(0, 0, w, hh);
  g.globalCompositeOperation = 'soft-light'; const gk = g.createLinearGradient(cx - R, 0, cx + R, 0); if (L.dir < 0) { gk.addColorStop(0, al(L.k, min(1, L.ka * 2.1))); gk.addColorStop(.5, Z); } else { gk.addColorStop(.5, Z); gk.addColorStop(1, al(L.k, min(1, L.ka * 2.1))); } g.fillStyle = gk; g.fillRect(0, 0, w, hh);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(S2, 0, 0, w, hh, 0, 0, w, hh);
  g.globalCompositeOperation = 'source-over'; G.c = c;
  if (shadow) { g2.globalCompositeOperation = 'source-in'; g2.fillStyle = '#1a1030'; g2.fillRect(0, 0, w, hh);
    c.save(); c.translate(x, y); c.globalAlpha *= L.sh * shadow; c.transform(1, 0, L.dir * L.len * -1 * -1, -.2 * -1, 0, 0); c.drawImage(S2, 0, 0, w, hh, -w / 2 / q, -U.up * s, w / q, hh / q); c.restore();
    alpha(.35 * shadow, () => el(x, y - 2, 170 * s, 24 * s, '#120a20')); }
  if (refl) { c.save(); c.translate(x, y); c.scale(1, -.8); c.globalAlpha *= refl; c.drawImage(S1, 0, 0, w, hh, -w / 2 / q, -U.up * s, w / q, hh / q); c.restore(); }
  c.drawImage(S1, 0, 0, w, hh - cut * k, x - w / 2 / q, y - U.up * s, w / q, hh / q - cut * s);
  return j;
}
const hypot2 = Math.hypot;
// ───────────── movimento ─────────────
export const blink = (t, seed = 0) => { let r = 0; for (let k = -1; k < 1; k++) { const n = floorx((t + seed * 1.37) / 2.7) + k + 1; const tb = n * 2.7 + h1(n + seed * 13) * 1.7 - seed * 1.37; const u = (t - tb) / .17; if (u > 0 && u < 1) r = max(r, sin(u * PI)); } return r; };
const floorx = Math.floor;
export const breath = (t, s = 0) => sin(t * 2.3 + s * 1.7);
const passCache = new Map();
/** caminhada com pés travados. Retorna pose parcial; `x` = deslocamento em unidades do rig */
export function walk(t, { step = 158, per = .37, ph = 0, amp = 1, key = '' } = {}) {
  const id = step + '|' + per + '|' + ph; let g = passCache.get(id);
  if (!g) { const ps = passosRegulares({ inicio: step / 2, comprimento: step, periodo: per, t0: ph, de: -40, ate: 220 }); g = criarPassos(ps, PE, { balanco: per * .82, saida: per * .42, elevacao: 40, angSaida: .5, contato: per * .3 }); passCache.set(id, g); }
  const q = (t - ph) / per, x = q * step, a = { N: g('N', t), F: g('F', t) }, sw = cos(q * PI);
  const off = n => ({ x: a[n].tornozelo.x - x, y: a[n].tornozelo.y, ang: a[n].ang });
  return { x, g, raw: a, feet: { N: off('N'), F: off('F') }, turn: 1, by: 26 + 9 * cos(q * 2 * PI), lean: 3, hr: 1.5 * sin(q * 2 * PI), armL: [-34 * sw * amp - 2, -34 * sw * amp + 20, 'fist'], armR: [34 * sw * amp + 2, 34 * sw * amp + 24, 'fist'], hy: 3 * cos(q * 2 * PI + .8) };
}
export const run = (t, o = {}) => { const w = walk(t, { step: 235, per: .27, amp: 1.35, ...o }); w.lean = 9; w.by = 44 + 14 * cos((t / .27) * 2 * PI); w.armL[1] += 62; w.armR[1] += 62; return w; };
/** interpola poses (ângulos, pés, corpo) */
export function mixPose(a, b, k) { const o = { ...b }; for (const f of ['turn', 'by', 'bx', 'lean', 'hr', 'hx', 'hy']) o[f] = lerp(a[f] || 0, b[f] || 0, k); for (const f of ['armL', 'armR']) { const p = a[f] || [f === 'armL' ? -14 : 14, f === 'armL' ? -8 : 8, 'fist'], q = b[f] || [f === 'armL' ? -14 : 14, f === 'armL' ? -8 : 8, 'fist']; o[f] = [lerp(p[0], q[0], k), lerp(p[1], q[1], k), k < .5 ? p[2] : q[2]]; } if (a.feet || b.feet) { const Z = { N: { x: -92, y: -ANK, ang: 0 }, F: { x: 92, y: -ANK, ang: 0 } }, A = a.feet || Z, Q = b.feet || Z; o.feet = {}; for (const n of ['N', 'F']) o.feet[n] = { x: lerp(A[n].x, Q[n].x, k), y: lerp(A[n].y, Q[n].y, k), ang: lerp(A[n].ang, Q[n].ang, k) }; } return o; }
export function idle(t, s = 0) { const b = breath(t, s); return { turn: 0, by: 3 + 2.5 * b, bx: 5 * sin(t * 1.1 + s), hr: 2.2 * sin(t * 1.3 + s * 2), hy: 2 * b, armL: [-15 - 2 * b, -9 - 3 * b, 'fist'], armR: [15 + 2 * b, 9 + 3 * b, 'fist'] }; }
export const wave = (t, k = 1) => [lerp(15, 104, k), lerp(9, 146 + 19 * sin(t * 13), k), k > .35 ? 'open' : 'fist'];
// ───────────── lip sync ─────────────
const V = { A: { o: 54, w: 56, r: .12 }, E: { o: 32, w: 64, r: 0 }, I: { o: 20, w: 66, r: 0 }, O: { o: 46, w: 36, r: .9 }, U: { o: 28, w: 24, r: 1 }, M: { o: 0, w: 52, r: 0 }, F: { o: 10, w: 48, r: 0 }, S: { o: 13, w: 56, r: 0 }, L: { o: 24, w: 52, r: 0 }, R: { o: 0, w: 60, r: 0 } };
let vis = [], env = [];
export function setFala(pal, e) { env = e; vis = []; const map = { a: 'A', á: 'A', à: 'A', â: 'A', ã: 'A', e: 'E', é: 'E', ê: 'E', i: 'I', í: 'I', o: 'O', ó: 'O', ô: 'O', õ: 'O', u: 'U', ú: 'U', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', s: 'S', z: 'S', c: 'S', ç: 'S', j: 'S', x: 'S', g: 'L', q: 'L', t: 'L', d: 'L', n: 'L', l: 'L', r: 'L' };
  for (const w of pal) { const s = w.texto.toLowerCase().replace(/[^a-záàâãéêíóôõúç]/g, '').replace(/qu([ei])/g, 'q$1').replace(/gu([ei])/g, 'g$1').replace(/ch/g, 'x').replace(/([ln])h/g, '$1').replace(/^h/, '').replace(/rr/g, 'r').replace(/ss/g, 's').replace(/o(s?)$/, 'u$1').replace(/e(s?)$/, 'i$1'); const a = [...s].map(k => map[k] || 'L'), ww = a.map(k => 'AEIOU'.includes(k) ? 1 : .55), T = ww.reduce((p, q) => p + q, 0); let t = w.inicio; a.forEach((k, i) => { const d = (w.fim - w.inicio) * ww[i] / T; vis.push([t, t + d, k]); t += d; }); } }
export const envAt = t => env[clamp(Math.round(t * 30), 0, env.length - 1)] || 0;
export function boca(t, s = .9) { const tt = t + .035; let o = 0, w = 0, r = 0, W = 0; for (const [a, b, k] of vis) { if (b < tt - .09 || a > tt + .09) continue; const ov = max(0, min(b, tt + .05) - max(a, tt - .05)); if (ov <= 0) continue; const q = ov * (k === 'M' ? 1.7 : 1); o += V[k].o * q; w += V[k].w * q; r += V[k].r * q; W += q; } if (W < .02) return null; const e = clamp(envAt(t) * 1.7 + .25); const cv = clamp(W / .085); return { o: o / W * e * cv, w: lerp(60, w / W, cv), r: r / W, s: s * (1 - r / W * .5) }; }
// ───────────── elenco ─────────────
const sk = { a: '#ffb27a', b: '#e59a62', c: '#c47a48', d: '#96572f', e: '#6f3d22' };
export const HERO = (o = 'oficial', x = {}) => ({ skin: '#ffb27a', hair: { style: 'boy', color: '#6d3621' }, nose: 0, o: OUTFITS[o], ...x });
const ad = 1.17, H0 = '#231614';
export const CAST = {
  policial: { k: ad, skin: sk.a, hair: { style: 'short', color: '#4a2a1a' }, hat: { type: 'quepe', color: '#2a3568' }, mustache: '#4a2a1a', o: { top: 'policia', c: '#2a3568', sleeve: 's', pants: '#252f5c', shoe: ['#2a2a30', '#17171c'] } },
  policialF: { k: ad * .97, skin: sk.c, lash: 1, earring: 1, hair: { style: 'pony', color: H0 }, hat: { type: 'cap', color: '#2a3568', badge: 1 }, o: { top: 'policia', c: '#30448c', sleeve: 's', pants: '#2b3b78', shoe: ['#2a2a30', '#17171c'] } },
  bombeiro: { k: ad, skin: sk.a, hair: { style: 'short', color: '#5a3018' }, hat: { type: 'bombeiro', color: '#ffc21f' }, o: { top: 'bombeiro', c: '#e23b30', sleeve: 'l', pants: '#d43329', prefl: 1, shoe: ['#2a2a30', '#17171c'], boot: 1 } },
  gari: { k: ad, skin: sk.c, hair: { style: 'curlyshort', color: H0 }, hat: { type: 'cap', color: '#2f9e4b' }, o: { top: 'colete', c: '#ff7a1c', under: '#2f9e4b', sc: '#2f9e4b', sleeve: 's', pants: '#2f9e4b', prefl: 1, glove: '#f3efe4', shoe: ['#3a3a40', '#222'] } },
  gariF: { k: ad * .96, skin: sk.d, lash: 1, earring: 1, hair: { style: 'curly', color: H0 }, hat: { type: 'cap', color: '#ff7a1c' }, o: { top: 'macacao', c: '#ff7a1c', sleeve: 'l', pants: '#ff7a1c', prefl: 1, glove: '#2f9e4b', shoe: ['#3a3a40', '#222'] } },
  medica: { k: ad, skin: sk.d, lash: 1, earring: 1, hair: { style: 'curly', color: H0 }, o: { top: 'jaleco', c: '#fdfdff', sleeve: 'l', hem: -240, fl: 14, pants: '#4d3f73', shoe: ['#4a3f38', '#2a2320'] } },
  enfermeiro: { k: ad, skin: sk.a, hair: { style: 'short', color: '#5a3018' }, o: { top: 'scrub', c: '#6da9e4', sleeve: 's', pants: '#6da9e4', shoe: ['#f4f4f8', '#cfd3dc'] } },
  socorrista: { k: ad, skin: sk.b, hair: { style: 'short', color: H0 }, hat: { type: 'capacete', color: '#ffc21f' }, o: { top: 'colete', c: '#ff7a1c', under: '#2a3150', sc: '#2a3150', sleeve: 's', pants: '#2a3150', prefl: 1, shoe: ['#2a2a30', '#17171c'] } },
  professora: { k: ad, skin: sk.a, lash: 1, earring: 1, glasses: 1, hair: { style: 'long', color: '#6d3b22' }, o: { top: 'blusa', collar: 1, c: '#23915a', sleeve: 'l', skirt: '#2e3657', pants: '#2e3657', shoe: ['#3a2a28', '#221614'] } },
  obra: { k: ad, skin: sk.b, beard: '#3b2115', hair: { style: 'short', color: '#3b2115' }, hat: { type: 'capacete', color: '#ffc21f' }, o: { top: 'colete', c: '#ff8a1f', under: '#6b6b74', sc: '#6b6b74', sleeve: 's', pants: '#2a4f93', shoe: ['#7a4322', '#5a3018'] } },
  agricultora: { k: ad, skin: sk.b, lash: 1, earring: 1, hair: { style: 'long', color: '#3a2116' }, hat: { type: 'palha', color: '#eac56f' }, o: { top: 'xadrez', c: '#d6494d', sleeve: 'l', pants: '#1f6f78', shoe: ['#7a4322', '#5a3018'], boot: 1 } },
  pescador: { k: ad, skin: sk.c, beard: '#e9e4dc', browC: '#cfc8bd', hair: { style: 'short', color: '#dcd6cc' }, hat: { type: 'palha', color: '#e3bd68', band: '#2a6fb0' }, o: { top: 'camiseta', c: '#f4f4ee', stripe: '#2a6fb0', sleeve: 's', pants: '#4d5a78', shoe: ['#5a3520', '#3a2014'] } },
  mae: { k: ad, skin: sk.c, lash: 1, earring: 1, hair: { style: 'long', color: H0 }, o: { top: 'blusa', c: '#f2784f', dots: '#ffe9d8', sleeve: 's', skirt: '#f2784f', sdots: '#ffe9d8', pants: '#f2784f', shoe: ['#a33a3a', '#6d2323'] } },
  pai: { k: ad, skin: sk.c, mustache: '#2a1812', hair: { style: 'short', color: H0 }, hat: { type: 'cap', color: '#ffc21f' }, o: { top: 'xadrez', c: '#2b8aa0', sleeve: 'l', pants: '#6b4a34', shoe: ['#5a3520', '#3a2014'] } },
  avo: { k: ad * .94, skin: sk.a, lash: 1, glasses: 1, browC: '#b9b2ac', hair: { style: 'bun', color: '#ece7e2' }, o: { top: 'blusa', collar: 1, c: '#8e4bb0', sleeve: 'l', skirt: '#7b3f9c', pants: '#7b3f9c', shoe: ['#5a3270', '#3a204a'] } },
  avoH: { k: ad, skin: sk.d, mustache: '#efeae4', browC: '#d8d2ca', hair: { style: 'curlyshort', color: '#d9d4cd' }, o: { top: 'blusa', c: '#e8d9b0', collar: 1, sleeve: 's', pants: '#4a4f66', shoe: ['#5a3520', '#3a2014'] } },
  menina: { k: .95, skin: sk.d, lash: 1, hair: { style: 'puffs', color: H0 }, o: { top: 'camiseta', c: '#ffc62e', sleeve: 's', skirt: '#2f62b5', pants: '#2f62b5', shoe: ['#d84343', '#fff'] } },
  menino: { k: .97, skin: sk.c, hair: { style: 'afro', color: H0 }, o: { top: 'camiseta', c: '#ffd23a', stripe: '#2f9e4b', sleeve: 's', pants: '#2b55a8', short: 1, shoe: 'chinelo' } },
  loira: { k: ad, skin: sk.a, lash: 1, earring: 1, hair: { style: 'long', color: '#f0b93f' }, o: { top: 'blusa', c: '#ef5d93', sleeve: 'l', pants: '#2b55a0', shoe: ['#fff', '#d8d8e0'] } },
  aluno: { k: .97, skin: sk.d, hair: { style: 'curlyshort', color: H0 }, o: OUTFITS.escolar }, aluna: { k: .95, skin: sk.a, lash: 1, hair: { style: 'long', color: '#7a4526' }, o: OUTFITS.escolar },
  atleta: { k: ad, skin: sk.e, lash: 1, hair: { style: 'bun', color: H0 }, o: { top: 'camiseta', c: '#e2407a', side: '#fff', sleeve: 's', pants: '#33355c', shoe: ['#46d0b8', '#fff'] } },
  dama: { k: ad, skin: sk.e, lash: 1, earring: 1, hair: { style: 'afro', color: H0 }, o: { top: 'blusa', c: '#c62f55', sleeve: 'n', skirt: '#c62f55', pants: '#c62f55', shoe: ['#c62f55', '#7c1c36'] } },
  executivo: { k: ad, skin: sk.c, beard: H0, hair: { style: 'short', color: H0 }, o: { ...OUTFITS.social, c: '#4a4652', pants: '#3f3b47' } },
  surfista: { k: ad, skin: sk.c, hair: { style: 'curlyshort', color: '#c98a3a' }, o: { top: 'regata', c: '#ff6a5a', sleeve: 'n', pants: '#2fa9b8', short: 1, shoe: 'chinelo' } },
  capitao: { k: ad, skin: sk.b, beard: '#efeae4', browC: '#d8d2ca', hair: { style: 'short', color: '#e6e1da' }, hat: { type: 'quepe', color: '#f6f6fa' }, o: { ...OUTFITS.social, c: '#22366e', pants: '#f2f2f6' } },
  amigoFrio: { k: .97, skin: sk.d, hair: { style: 'curlyshort', color: H0 }, hat: { type: 'touca', color: '#d8433f' }, o: { ...OUTFITS.inverno, c: '#e0a32a', scarf: '#d8433f' } },
};
