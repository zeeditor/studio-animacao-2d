// Rig vetorial do protagonista oficial (traçado sobre protagonista-oficial.png, 1024x1536) e elenco derivado.
// Unidades: px do PNG oficial. Origem = chão entre os pés; altura total ≈ 1325.
import { S, O, R, L, Q, G, A, clip, p2, elp, rrp, poly, dk, lt, INK, PI, TAU, sin, cos, abs, min, max, cl, lerp, hypot, atan2, sqrt, rgba, tx, floor } from './base.mjs';
import { ikPerna } from '../../../lib/web/locomocao.js';
const LW = 13;
const HAIR = p2('M-300 -218C-338 -290-325 -385-240 -437C-225 -500-180 -555-130 -543C-115 -539-108 -530-108 -523C-80 -575-20 -615 57 -593C45 -575 35 -565 27 -553C40 -550 50 -543 60 -535C100 -570 160 -565 205 -515C250 -460 278 -375 262 -238L243 -240C245 -285 235 -320 210 -355C175 -360 140 -380 120 -407C90 -375 50 -360 3 -353C-5 -375 0 -395 -3 -412C-40 -370-100 -335-162 -325C-164 -340-160 -355-156 -365C-190 -330-220 -300-250 -275C-252 -245-262 -225-275 -222C-285 -222-292 -218-300 -218Z');
const HAIRHI = p2('M-206 -440C-150 -530-30 -555 47 -502C-40 -525-140 -500-206 -440ZM-98 -530C-65 -578-15 -592 38 -580L22 -552C-20 -560-60 -552-98 -530ZM68 -530C140 -560 215 -500 238 -370C205 -470 140 -520 68 -530ZM-310 -320C-312 -375-285 -412-245 -428C-280 -390-296 -360-298 -310Z');
const HAIRSH = p2('M-300 -218C-318 -250-322 -290-314 -325C-295 -280-270 -290-250 -290C-200 -330-170 -370-150 -385L-155 -345C-90 -355-30 -395 -3 -430L5 -372C55 -378 95 -398 120 -425C145 -395 180 -375 214 -372C240 -345 250 -300 250 -240L243 -240C245 -285 235 -320 210 -355C175 -360 140 -380 120 -407C90 -375 50 -360 3 -353C-5 -375 0 -395 -3 -412C-40 -370-100 -335-162 -325L-156 -365C-190 -330-220 -300-250 -275C-252 -245-262 -225-275 -222Z');
const FACE = elp(0, -250, 247, 251);

const EX = { // sobrancelhas [dy, ang] · olhos · boca {w,h,c(curva)}
  neutro: { b: [0, 0], m: { w: 62, h: 0, c: 0 } }, sorriso: { b: [0, 0], m: { w: 64, h: 0, c: 34 } },
  alegre: { b: [-8, 0], m: { w: 66, h: 62, c: 20, open: 1 } }, riso: { b: [-14, 0], eye: 'happy', blush: 1, m: { w: 72, h: 78, c: 20, open: 1 } },
  triste: { b: [-4, -.36], m: { w: 52, h: 0, c: -30 } }, choro: { b: [-6, -.34], eye: 'cry', m: { w: 66, h: 62, c: -30, open: 1 } },
  irritado: { b: [22, .3], m: { w: 44, h: 0, c: -10 } }, bravo: { b: [34, .5], m: { w: 64, h: 82, c: -36, open: 1 } },
  paixao: { b: [-6, 0], eye: 'heart', blush: 1, m: { w: 60, h: 56, c: 20, open: 1 } }, medo: { b: [-14, -.32], pup: .62, m: { w: 64, h: 58, c: -34, open: 1 } },
  surpresa: { b: [-24, 0], pup: .82, m: { w: 28, h: 74, c: 0, open: 1, o: 1 } }, preocupado: { b: [-6, -.42], m: { w: 34, h: 24, c: -14, open: 1 } },
  duvida: { b: [0, 0], bl: 16, br: -26, look: [.8, 0], lid: .28, m: { w: 34, h: 0, c: -18 } }, timido: { b: [-6, -.32], blush: 1, look: [0, .8], m: { w: 48, h: 0, c: 26 } },
  sono: { b: [-10, -.1], lid: .5, m: { w: 48, h: 86, c: 0, open: 1, o: 1 } }, determinado: { b: [26, .4], m: { w: 44, h: 0, c: -5 } },
  desmaiado: { b: [0, -.16], eye: 'closed', m: { w: 40, h: 20, c: -8, open: 1 } }, sereno: { b: [-8, 0], eye: 'closed', m: { w: 56, h: 0, c: 26 } },
};
export const EXPR = EX;

function mouth(c, m, x, y) {
  const { w, h = 0, c: k = 0 } = m;
  if (h < 7) { Q(c, [x - w, y - k * .35], [x, y + k * 1.1], [x + w, y - k * .35], INK, 12); return; }
  let p;
  if (m.o) p = elp(x, y + 4, w, h * .56);
  else if (k >= 0) p = p2(`M${x - w} ${y - h * .3}Q${x} ${y - h * .3 + k * .5} ${x + w} ${y - h * .3}Q${x + w * .92} ${y + h * .75} ${x} ${y + h * .75}Q${x - w * .92} ${y + h * .75} ${x - w} ${y - h * .3}Z`);
  else p = p2(`M${x - w} ${y + h * .5}Q${x - w * .85} ${y - h * .6} ${x} ${y - h * .6}Q${x + w * .85} ${y - h * .6} ${x + w} ${y + h * .5}Q${x} ${y + h * .5 + k * .5} ${x - w} ${y + h * .5}Z`);
  S(c, p, '#6d1f28', 0);
  clip(c, p, () => { c.fillStyle = '#f0707f'; c.fill(elp(x, y + h * .72, w * .72, h * .42)); if (!m.o && h > 22 && k >= 0) { c.fillStyle = '#fff'; c.fillRect(x - w, y - h * .5, w * 2, h * .32 + k * .25); } });
  S(c, p, null, 11);
}
function eye(c, x, y, rx, ry, e, sk, side) {
  const t = e.eye;
  if (t === 'happy' || t === 'cry') { Q(c, [x - 60, y + 22], [x, y - 56], [x + 60, y + 22], INK, 15); return; }
  if (t === 'closed' || e.blink > .85) { Q(c, [x - 60, y + 4], [x, y + 44], [x + 60, y + 4], INK, 14); return; }
  const p = elp(x, y, rx, ry); S(c, p, '#fff', 0);
  clip(c, p, () => {
    const px = x + e.lx * 24, py = y + e.ly * 24, k = e.pup ?? 1;
    if (t === 'heart') { G(c, () => S(c, p2('M0 34C-60 -6-34 -48 0 -20C34 -48 60 -6 0 34Z'), '#ef5a6f', 0), x, y, 1.05); }
    else { c.fillStyle = '#1d0f0c'; c.fill(elp(px, py, 42 * k, 46 * k)); c.fillStyle = 'rgba(110,60,40,.45)'; c.fill(elp(px + 3, py + 20 * k, 26 * k, 18 * k)); c.fillStyle = '#fff'; c.fill(elp(px + 9 * k, py - 17 * k, 16 * k)); c.fill(elp(px - 16 * k, py + 23 * k, 5 * k)); }
    c.fillStyle = 'rgba(60,40,90,.13)'; c.fillRect(x - rx, y - ry, rx * 2, 26);
    const lid = max(e.lid ?? 0, e.blink ?? 0); if (lid > .02) { c.fillStyle = dk(sk, .08); c.fillRect(x - rx, y - ry, rx * 2, ry * 2 * lid); L(c, [[x - rx, y - ry + ry * 2 * lid], [x + rx, y - ry + ry * 2 * lid]], INK, 11); }
  });
  S(c, p, null, LW);
  if (e.lash) { L(c, [[x + side * 58, y - 50], [x + side * 82, y - 70]], INK, 10); L(c, [[x + side * 66, y - 30], [x + side * 92, y - 42]], INK, 9); }
}
const HB = { // cabelo atrás do rosto
  longo: (c, h) => { S(c, p2('M-250 -330C-330 -200-330 60-265 130C-200 170-130 130-120 60L130 60C140 130 220 165 280 120C335 40 325 -210 250 -330Z'), h, LW); S(c, p2('M-262 60C-250 100-225 125-200 130M-230 -60C-245 0-240 50-215 90M255 60C245 95 230 115 205 122'), null, 7, dk(h, .35)); },
  crespo: (c, h) => { const n = 17; for (const k of [1, 0]) for (let i = 0; i < n; i++) { const a = PI * .9 + i / (n - 1) * PI * 1.2; O(c, cos(a) * 268, -270 + sin(a) * 262, 74 + (k ? LW / 2 : -LW / 2), 74 + (k ? LW / 2 : -LW / 2), k ? INK : h, 0); } c.fillStyle = h; c.fill(elp(0, -290, 280, 250)); },
  coque: (c, h) => { O(c, 20, -560, 82, 76, h, LW); Q(c, [-25, -575], [15, -610], [60, -580], lt(h, .3), 8); },
  tranca: (c, h) => { for (let i = 0; i < 5; i++) O(c, -262 - i * 6, -130 + i * 56, 42 - i * 3, 38, h, 10); O(c, -290, 150, 22, 18, '#ffd23f', 8); },
};
const HF = {
  oficial: (c, h) => { S(c, HAIR, h, 0); c.fillStyle = dk(h, .24); c.fill(HAIRSH); c.fillStyle = lt(h, .2); c.fill(HAIRHI); S(c, HAIR, null, LW + 1); },
  curto: (c, h) => { const p = p2('M-255 -250C-285 -400-200 -530 0 -532C200 -530 285 -400 255 -250C235 -280 225 -320 222 -350C120 -395 40 -380-20 -400C-90 -370-160 -360-222 -345C-225 -310-240 -280-255 -250Z'); S(c, p, h, 0); clip(c, p, () => { c.strokeStyle = lt(h, .22); c.lineWidth = 22; c.beginPath(); c.arc(0, -250, 246, PI * 1.18, PI * 1.55); c.stroke(); }); S(c, p, null, LW); },
  longo: (c, h) => { const p = p2('M-262 -200C-300 -400-200 -535 0 -535C200 -535 300 -400 262 -200C248 -290 200 -370 60 -430C0 -370-150 -330-225 -320C-245 -285-255 -240-262 -200Z'); S(c, p, h, 0); clip(c, p, () => { c.strokeStyle = lt(h, .22); c.lineWidth = 20; c.beginPath(); c.arc(0, -240, 262, PI * 1.2, PI * 1.55); c.stroke(); }); S(c, p, null, LW); },
  crespo: (c, h) => { const X = [-215, -150, -80, 0, 80, 150, 215], Y = [-385, -430, -455, -462, -455, -430, -385]; for (const k of [1, 0]) X.forEach((x, i) => O(c, x, Y[i], 62 + (k ? 6 : -7), 56 + (k ? 6 : -7), k ? INK : h, 0)); c.fillStyle = h; c.fill(elp(0, -500, 200, 52)); for (const [x, y] of [[-150, -470], [-40, -520], [90, -505], [170, -440]]) Q(c, [x - 24, y + 10], [x, y - 24], [x + 26, y + 8], lt(h, .25), 8); },
  grisalho: (c, h) => { const p = p2('M-258 -215C-300 -330-270 -450-190 -470C-110 -545 60 -550 130 -505C220 -490 295 -350 258 -215C235 -250 226 -300 224 -345C160 -420 60 -400-20 -440C-90 -390-180 -390-224 -345C-228 -300-238 -250-258 -215Z'); S(c, p, h, 0); clip(c, p, () => { c.fillStyle = dk(h, .15); c.fillRect(-300, -330, 90, 140); c.fillRect(210, -330, 90, 140); Q(c, [-170, -440], [0, -530], [140, -470], '#fff', 16); }); S(c, p, null, LW); },
  bebe: (c, h) => { S(c, p2('M-70 -490C-95 -560-30 -600 45 -575C30 -560 20 -550 18 -540C60 -545 80 -520 78 -488C30 -470-30 -470-70 -490Z'), h, LW); Q(c, [-45, -515], [-15, -560], [25, -562], lt(h, .3), 10); },
  careca: () => { }, 
};
HF.coque = HF.longo; HF.tranca = HF.longo;
const HAT = {
  bone: (c, k, o) => { const p = p2('M-268 -345C-290 -520-150 -600 0 -600C160 -600 285 -510 266 -345C150 -395-140 -395-268 -345Z'); S(c, p, k, 0); clip(c, p, () => { c.fillStyle = lt(k, .28); c.fill(elp(-110, -540, 120, 60, -.3)); c.fillStyle = dk(k, .15); c.fillRect(150, -620, 160, 300); }); S(c, p, null, LW); Q(c, [0, -600], [70, -490], [55, -385], dk(k, .4), 7); S(c, p2('M-190 -385C-60 -440 180 -430 330 -340C345 -312 320 -300 290 -306C160 -345-40 -350-190 -330C-215 -345-215 -370-190 -385Z'), dk(k, .1), LW); O(c, 0, -602, 18, 12, k, 9); if (o.faixa) Q(c, [-250, -400], [0, -470], [252, -400], o.faixa, 20); },
  capacete: (c, k) => { const p = p2('M-262 -350C-280 -530-150 -620 0 -620C150 -620 280 -530 262 -350Z'); S(c, p, k, 0); clip(c, p, () => { c.fillStyle = lt(k, .4); c.fill(elp(-120, -540, 90, 50, -.5)); c.fillStyle = dk(k, .16); c.fillRect(140, -640, 160, 300); }); S(c, p, null, LW); S(c, p2('M-52 -615C-40 -640 40 -640 52 -615L44 -372L-44 -372Z'), lt(k, .12), 10); S(c, rrp(-300, -376, 600, 48, 24), k, LW); },
  quepe: (c, k, o) => { S(c, p2('M-290 -520C-200 -640 200 -640 290 -520C300 -470 260 -440 240 -430L-240 -430C-260 -440-300 -470-290 -520Z'), k, LW); R(c, -245, -440, 490, 58, o.faixa || '#f3b93a', 8, LW); S(c, p2('M-215 -388C-100 -350 100 -350 215 -388C190 -320-190 -320-215 -388Z'), '#17141c', LW); S(c, p2('M-34 -560L0 -574L34 -560C34 -520 24 -496 0 -484C-24 -496-34 -520-34 -560Z'), '#ffcf3d', 9); },
  formatura: (c, k, o) => { S(c, p2('M-215 -420L215 -420L205 -345C100 -385-100 -385-205 -345Z'), dk(k, .2), LW); S(c, p2('M0 -625L330 -505L0 -400L-330 -505Z'), k, LW); L(c, [[0, -512], [235, -470], [240 + (o.sw || 0) * 20, -340]], '#ffcf3d', 11); O(c, 240 + (o.sw || 0) * 20, -325, 16, 28, '#ffcf3d', 8); },
  chef: (c) => { S(c, p2('M-205 -385L-215 -470C-320 -490-300 -620-200 -610C-170 -690 -40 -690 0 -640C40 -690 170 -690 200 -610C300 -620 320 -490 215 -470L205 -385Z'), '#fbfbff', LW); Q(c, [-90, -470], [-110, -540], [-80, -580], '#c7cbe0', 8); Q(c, [90, -470], [110, -540], [80, -580], '#c7cbe0', 8); },
  palha: (c, k) => { S(c, p2('M-175 -430C-180 -590-90 -620 0 -620C90 -620 180 -590 175 -430Z'), k, LW); R(c, -178, -470, 356, 44, '#b8452f', 4, 9); S(c, elp(0, -410, 372, 72), k, LW); for (let i = -5; i <= 5; i++) L(c, [[i * 58, -440 + abs(i) * 4], [i * 66, -372 - abs(i) * 5]], dk(k, .25), 5); },
  marinheiro: (c) => { S(c, p2('M-240 -400C-320 -560-160 -600 0 -600C160 -600 320 -560 240 -400Z'), '#fff', LW); R(c, -245, -430, 490, 56, '#28407c', 10, LW); tx(c, '⚓', 0, -500, 80, '#28407c'); },
  bombeiro: (c) => { S(c, p2('M-255 -380C-270 -560-150 -620 0 -640C150 -620 270 -560 255 -380Z'), '#d9302c', LW); S(c, p2('M-335 -345C-300 -430 300 -430 335 -345C200 -395-200 -395-335 -345Z'), '#b8231f', LW); S(c, p2('M-52 -560L0 -585L52 -560C52 -490 36 -455 0 -432C-36 -455-52 -490-52 -560Z'), '#ffcf3d', 10); },
  banda: (c, k) => { R(c, -170, -640, 340, 250, k, 14, LW); R(c, -170, -440, 340, 46, '#ffcf3d', 4, 10); O(c, 0, -540, 40, 40, '#ffcf3d', 10); S(c, p2('M-20 -640C-70 -740 60 -760 30 -640Z'), '#fff', 10); S(c, p2('M-190 -392C-80 -350 80 -350 190 -392C160 -330-160 -330-190 -392Z'), '#17141c', LW); },
  mineiro: (c, k) => { HAT.capacete(c, k); O(c, 0, -500, 44, 44, '#fff3b0', 11); },
  touca: (c, k) => { S(c, p2('M-262 -350C-280 -540-140 -600 0 -600C140 -600 280 -540 262 -350Z'), k, LW); R(c, -278, -392, 556, 66, lt(k, .2), 30, LW); },
};
export function head(c, ch, p) { // origem no pescoço
  const sk = ch.skin, hair = ch.hair || 'oficial', hc = ch.hc || '#6d3a22', yaw = p.yaw || 0, f = yaw * 46;
  const ex = { ...(EX[p.expr] || EX.sorriso) }; const lk = p.look || ex.look || [-.6, -.05];
  const e = { ...ex, lx: cl(lk[0] + (p.sac ? p.sac[0] : 0), -1, 1), ly: cl(lk[1] + (p.sac ? p.sac[1] : 0), -1, 1), blink: ex.eye || ex.pup || p.expr === 'bravo' ? 0 : p.blink || 0, lash: ch.lash, pup: p.pup ?? ex.pup };
  HB[hair]?.(c, hc);
  if (p.back) { // vista de costas
    for (const s of [-1, 1]) O(c, s * 256, -190, 34, 50, sk, LW);
    S(c, FACE, sk, LW);
    const b = p2('M-262 -190C-300 -420-190 -545 0 -545C190 -545 300 -420 262 -190C230 -110 120 -85 0 -85C-120 -85-230 -110-262 -190Z');
    if (hair !== 'careca') { S(c, b, hc, 0); clip(c, b, () => { c.fillStyle = dk(hc, .2); c.fillRect(-300, -190, 600, 120); Q(c, [-180, -400], [-60, -520], [120, -480], lt(hc, .22), 22); }); S(c, b, null, LW); }
    if (hair === 'longo' || hair === 'tranca') { S(c, p2('M-262 -220C-320 0-300 100-255 130C-100 170 100 170 255 130C300 100 320 0 262 -220Z'), hc, LW); Q(c, [-150, -100], [-175, 20], [-160, 110], dk(hc, .3), 8); Q(c, [100, -120], [140, 20], [120, 115], dk(hc, .3), 8); }
    if (ch.hat) G(c, () => HAT[ch.hat]?.(c, ch.hatc, { ...ch, sw: p.sw }), 0, ch.hat === 'bone' ? -14 : 0);
    return;
  }
  O(c, -266 + max(0, yaw) * 22, -172, 40 - max(0, -yaw) * 14, 54, sk, LW); O(c, 256 + min(0, yaw) * 22, -180, 38 - max(0, yaw) * 14, 52, sk, LW);
  c.fillStyle = dk(sk, .12); c.fill(elp(-268 + max(0, yaw) * 22, -170, 20, 32)); c.fill(elp(260 + min(0, yaw) * 22, -178, 16, 30));
  S(c, FACE, sk, 0);
  clip(c, FACE, () => { c.fillStyle = dk(sk, .1); c.beginPath(); c.rect(-300, -520, 600, 540); c.ellipse(-8 + f * .3, -262, 240, 238, 0, 0, TAU); c.fill('evenodd'); if (hair !== 'careca' && hair !== 'bebe') { c.fillStyle = rgba(dk(sk, .5), .22); c.fill(HAIR_SHADOW); } });
  S(c, FACE, null, LW + 1);
  if (ex.blush || ch.blush) for (const s of [-1, 1]) for (const i of [0, 1]) L(c, [[f + s * 160 + i * 24 - 16, -128], [f + s * 160 + i * 24 - 34, -100]], '#f0686a', 10);
  if (ch.beard) { const b = p2('M-243 -215C-190 -150-120 -190 -70 -172C-30 -182 30 -182 70 -172C120 -190 190 -150 243 -215C245 -60 130 28 0 28C-130 28-245 -60-243 -215Z'); S(c, b, ch.beard, LW); }
  const mo = p.mouth ? { ...ex.m, ...p.mouth } : ex.m;
  mouth(c, mo, f + 3, -112);
  if (ch.mustache) S(c, p2(`M${f} -158C${f - 40} -190 ${f - 105} -170 ${f - 125} -128C${f - 85} -138 ${f - 40} -118 ${f} -134C${f + 40} -118 ${f + 85} -138 ${f + 125} -128C${f + 105} -170 ${f + 40} -190 ${f} -158Z`), ch.mustache, 10);
  eye(c, f - 100, -235, 71 - max(0, -yaw) * 10, 80, e, sk, -1); eye(c, f + 102, -240, 69 - max(0, yaw) * 10, 79, e, sk, 1);
  if (ex.eye === 'cry' || p.tear) for (const s of [-1, 1]) { const d = p.tear ? p.tear : 1; S(c, p2(`M${f + s * 130 - 16} -210C${f + s * 140 - 30} ${-160 + d * 40} ${f + s * 140 + 34} ${-160 + d * 40} ${f + s * 130 + 18} -210Z`), '#8fdcff', 8, '#2a8fd0'); }
  if (!ch.oculos_escuro) { }
  (HF[hair] || HF.curto)(c, hc);
  // sobrancelhas acima do cabelo, como na prancha oficial
  const [by, ba] = ex.b, bc = ch.brow || INK; const bw = p.brow || 0;
  for (const s of [-1, 1]) G(c, () => Q(c, [-40, 12], [0, -22], [42, 10], bc, 13), f + s * 104, -352 + (ch.hat && ch.hat !== 'formatura' && ch.hat !== 'chef' ? 26 : 0) + by + (s < 0 ? ex.bl || 0 : ex.br || 0) - bw, 1, s * ba);
  if (ch.glasses) { for (const s of [-1, 1]) S(c, elp(f + s * 102, -237, 92, 92), 'rgba(200,235,255,.16)', 11, ch.glasses); L(c, [[f - 12, -245], [f + 12, -245]], ch.glasses, 11); }
  if (ch.shades) { S(c, p2(`M${f - 205} -300L${f + 205} -300C${f + 200} -190 ${f + 130} -165 ${f + 60} -190L${f + 14} -260L${f - 14} -260L${f - 60} -190C${f - 130} -165 ${f - 200} -190 ${f - 205} -300Z`), '#1b1a26', LW); Q(c, [f - 170, -275], [f - 130, -290], [f - 95, -278], '#8fa3c8', 10); Q(c, [f + 80, -275], [f + 120, -290], [f + 160, -278], '#8fa3c8', 10); }
  if (ch.earring) for (const s of [-1, 1]) O(c, s * 262, -112, 17, 19, '#ffcf3d', 8);
  if (ch.band) Q(c, [-238, -340], [0, -590], [238, -340], ch.band, 34);
  if (ch.hat) G(c, () => HAT[ch.hat]?.(c, ch.hatc, { ...ch, sw: p.sw }), 0, ch.hat === 'bone' ? -14 : 0);
  if (p.sweat) { S(c, p2('M205 -390C175 -340 185 -315 208 -312C232 -315 238 -345 205 -390Z'), '#9fe2ff', 8, '#2a8fd0'); }
}
const HAIR_SHADOW = p2('M-250 -250C-190 -300-160 -310-150 -300C-60 -310 0 -360 6 -330C60 -335 100 -350 122 -380C150 -345 190 -330 230 -320L240 -560L-260 -560Z');

// ---------- figurinos: detalhes desenhados sobre o tronco (recortados) ----------
const T = {
  hoodie: (c, o) => { S(c, p2('M-88 -468L70 -472L104 -396L-122 -392Z'), lt(o.top, .08), 9); S(c, rrp(-175, -392, 350, 60, 8), o.top, 10); },
  colete: (c, o) => { const v = o.vest || '#ff8a1f'; c.fillStyle = v; c.beginPath(); c.moveTo(-200, -700); c.lineTo(-62, -700); c.lineTo(0, -540); c.lineTo(62, -700); c.lineTo(200, -700); c.lineTo(200, -330); c.lineTo(-200, -330); c.fill(); L(c, [[-66, -690], [0, -540], [66, -690]], INK, 10); L(c, [[0, -540], [0, -330]], INK, 9); for (const y of [-510, -430]) { c.fillStyle = '#ffe37a'; c.fillRect(-200, y - 6, 400, 42); c.fillStyle = '#f4f6fb'; c.fillRect(-200, y + 4, 400, 22); } c.fillStyle = '#f4f6fb'; c.fillRect(-128, -700, 26, 190); c.fillRect(102, -700, 26, 190); },
  camisa: (c, o) => { L(c, [[0, -650], [0, -330]], dk(o.top, .35), 8); for (const y of [-590, -520, -450]) O(c, 14, y, 8, 8, '#fff', 5); if (o.xadrez) { c.strokeStyle = rgba(o.xadrez, .55); c.lineWidth = 15; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 52, -700); c.lineTo(i * 52, -320); c.stroke(); } for (let y = -670; y < -320; y += 56) { c.beginPath(); c.moveTo(-200, y); c.lineTo(200, y); c.stroke(); } } if (o.cinto) { c.fillStyle = o.cinto; c.fillRect(-200, -378, 400, 40); R(c, -28, -382, 56, 44, '#e9b949', 4, 7); } },
  terno: (c, o) => { S(c, p2('M-70 -700L70 -700L0 -480Z'), '#fff', 9); S(c, p2('M-20 -664L20 -664L14 -630L26 -540L0 -505L-26 -540L-14 -630Z'), o.tie || '#c62f3b', 7); S(c, p2('M-78 -700L-110 -590L-68 -582L0 -470L0 -500Z'), lt(o.top, .1), 9); S(c, p2('M78 -700L110 -590L68 -582L0 -470L0 -500Z'), lt(o.top, .1), 9); L(c, [[0, -475], [0, -330]], INK, 8); O(c, 14, -430, 8, 8, '#e9e3d0', 4); O(c, 14, -385, 8, 8, '#e9e3d0', 4); if (o.sash) { c.save(); c.lineCap = 'butt'; for (const [col, w] of [[INK, 80], [o.sash[0], 62], [o.sash[1], 22]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-190, -700); c.lineTo(190, -350); c.stroke(); } c.restore(); O(c, 60, -470, 26, 26, '#ffcf3d', 8); } },
  jaleco: (c, o) => { S(c, p2('M-62 -700L62 -700L46 -250L-46 -250Z'), o.under || '#4d9be0', 9); S(c, p2('M-66 -700L-118 -585L-66 -570L-46 -470Z'), '#fff', 9); S(c, p2('M66 -700L118 -585L66 -570L46 -470Z'), '#fff', 9); for (const s of [-1, 1]) R(c, s * 105 - 42, -410, 84, 74, '#f1f5fb', 8, 8, '#8c98b0'); c.strokeStyle = '#2e3446'; c.lineWidth = 15; c.beginPath(); c.moveTo(-74, -690); c.quadraticCurveTo(-110, -560, -80, -520); c.moveTo(74, -690); c.quadraticCurveTo(104, -590, 84, -530); c.stroke(); O(c, -80, -508, 26, 26, null, 11, '#2e3446'); O(c, 84, -510, 24, 24, '#b9c2d6', 9); },
  scrub: (c, o) => { S(c, p2('M-60 -700L0 -590L60 -700Z'), o.skin, 9); R(c, 50, -570, 70, 66, lt(o.top, .1), 6, 7, dk(o.top, .4)); if (o.cruz) { c.fillStyle = '#e04040'; c.fillRect(-100, -565, 20, 58); c.fillRect(-119, -546, 58, 20); } },
  pijama: (c, o) => { L(c, [[0, -650], [0, -330]], dk(o.top, .35), 7); for (const [x, y] of [[-110, -600], [-60, -500], [-120, -420], [70, -580], [120, -500], [60, -420], [-20, -380]]) star(c, x, y, 20, '#ffd84a'); },
  beca: (c, o) => { L(c, [[0, -650], [0, -100]], '#000', 8); S(c, p2('M-90 -700L0 -560L90 -700L130 -700L30 -480L-30 -480L-130 -700Z'), o.fita || '#2fae6a', 9); for (const x of [-110, 110]) L(c, [[x, -480], [x * 1.25, -120]], dk(o.top, .5), 7); },
  avental: (c, o) => { S(c, p2('M-90 -640L90 -640L110 -520L150 -320L-150 -320L-110 -520Z'), o.av || '#d43c36', 9); R(c, -60, -450, 120, 70, lt(o.av || '#d43c36', .12), 8, 7); },
  guarda: (c, o) => { S(c, p2('M-14 -664L14 -664L24 -540L0 -505L-24 -540Z'), '#14131c', 7); S(c, p2('M80 -600L104 -610L128 -600C128 -570 118 -555 104 -548C90 -555 80 -570 80 -600Z'), '#ffcf3d', 7); c.fillStyle = '#17141c'; c.fillRect(-200, -382, 400, 42); R(c, -28, -386, 56, 48, '#c9ced9', 5, 7); R(c, -130, -600, 66, 46, dk(o.top, .15), 6, 7); },
  banda: (c) => { for (const y of [-620, -560, -500, -440]) { L(c, [[-80, y], [80, y]], '#ffcf3d', 13); O(c, -84, y, 11, 11, '#ffe58a', 5); O(c, 84, y, 11, 11, '#ffe58a', 5); } c.fillStyle = '#fff'; c.fillRect(-200, -376, 400, 38); },
  macacao: (c, o) => { S(c, p2('M-95 -590L95 -590L110 -320L-110 -320Z'), o.vest || '#3f6fb5', 9); L(c, [[-85, -585], [-105, -700]], o.vest || '#3f6fb5', 32); L(c, [[85, -585], [105, -700]], o.vest || '#3f6fb5', 32); O(c, -84, -580, 12, 12, '#ffd23f', 6); O(c, 84, -580, 12, 12, '#ffd23f', 6); R(c, -45, -500, 90, 74, dk(o.vest || '#3f6fb5', .08), 8, 7); },
  bombeiro: (c) => { L(c, [[0, -690], [0, -330]], INK, 8); for (const y of [-560, -440]) { c.fillStyle = '#ffe37a'; c.fillRect(-200, y, 400, 40); c.fillStyle = '#e9edf5'; c.fillRect(-200, y + 12, 400, 16); } },
  marinheiro: (c) => { S(c, p2('M-130 -700L-120 -590L0 -500L120 -590L130 -700Z'), '#28407c', 9); S(c, p2('M-20 -540L20 -540L36 -420L0 -450L-36 -420Z'), '#28407c', 8); },
  bolinhas: (c, o) => { for (let y = -650, r = 0; y < -250; y += 58, r++) for (let x = -170 + (r % 2) * 34; x < 190; x += 68) { c.fillStyle = o.dot || '#fff'; c.fill(elp(x, y, 12, 12)); } },
  listra: (c, o) => { c.fillStyle = o.dot || '#ffcf3d'; c.fillRect(-200, -520, 400, 44); c.fillStyle = '#fff'; c.fillRect(-200, -476, 400, 26); },
  artista: (c, o) => { for (const [x, y, k] of [[-80, -560, '#ef5a6f'], [60, -500, '#4bb7e8'], [-30, -430, '#ffd23f'], [100, -400, '#58c46b'], [-120, -420, '#9b6bdf']]) O(c, x, y, 24, 18, k, 0); },
};
export function star(c, x, y, r, col, lw = 0) { const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; p.push([x + cos(a) * q, y + sin(a) * q]); } S(c, poly(p), col, lw); }

export const OUT = {
  hoodie: { top: '#1f829c', d: 'hoodie', col: 'hood', pants: '#24519a', shoe: '#8c4a24' },
  coletor: { top: '#1f8a4c', slv: 'short', d: 'colete', vest: '#ff8a1f', col: 'gola', pants: '#f27c17', stripe: 1, shoe: '#35423e', glove: '#3c4a47', hat: 'bone', hatc: '#ff8a1f' },
  pijama: { top: '#5aa3ea', d: 'pijama', col: 'gola', pants: '#5aa3ea', pat: 1, shoe: '#4a8fe0' },
  medico: { top: '#fbfdff', d: 'jaleco', long: 1, pants: '#4d9be0', shoe: '#f1f3f8' },
  medicaF: { top: '#fbfdff', d: 'jaleco', under: '#a78be0', long: 1, pants: '#4a4270', shoe: '#33303f' },
  beca: { top: '#2b2f4e', d: 'beca', long: 2, pants: '#23233a', shoe: '#2a1f22', hat: 'formatura', hatc: '#2b2f4e' },
  terno: { top: '#28305e', d: 'terno', pants: '#28305e', shoe: '#3b2520' },
  ternoCinza: { top: '#5b6172', d: 'terno', tie: '#2f6fb0', pants: '#4b5060', shoe: '#2c2326' },
  prefeito: { top: '#31355a', d: 'terno', tie: '#b8303a', sash: ['#1f9d55', '#ffd23f'], pants: '#31355a', shoe: '#2a1c1a' },
  seguranca: { top: '#23222e', d: 'terno', tie: '#111118', pants: '#23222e', shoe: '#15141a' },
  guarda: { top: '#2b3f77', slv: 'short', d: 'guarda', col: 'gola', pants: '#26365f', shoe: '#17161d', hat: 'quepe', hatc: '#2b3f77' },
  obra: { top: '#7d8590', slv: 'short', d: 'colete', vest: '#ffb01f', pants: '#2f5fae', shoe: '#6d4022', hat: 'capacete', hatc: '#ffc21f' },
  mineiro: { top: '#8b6f57', d: 'macacao', vest: '#4a5876', pants: '#4a5876', shoe: '#3b2a22', hat: 'mineiro', hatc: '#e8a020' },
  enfermeira: { top: '#4fc0b5', slv: 'short', d: 'scrub', cruz: 1, pants: '#4fc0b5', shoe: '#fff' },
  mae: { top: '#8c5fc9', d: 'listra', pants: '#3b3f7d', shoe: '#c9ccd8' },
  mae2: { top: '#ef6f6a', slv: 'short', d: 'bolinhas', long: 1, saia: 1, pants: '#ef6f6a', bare: 1, shoe: '#c4454a' },
  pai: { top: '#2f8f9d', d: 'camisa', xadrez: '#7ed0d6', col: 'gola', pants: '#6e4a2f', shoe: '#4a3a34' },
  chef: { top: '#fbfbff', d: 'avental', av: '#d43c36', pants: '#3b3b4d', shoe: '#22202a', hat: 'chef', hatc: '#fff' },
  bombeiro: { top: '#cf322d', d: 'bombeiro', pants: '#cf322d', stripe: 1, shoe: '#26242c', glove: '#2b2a33', hat: 'bombeiro', hatc: '#d9302c' },
  marinheiro: { top: '#fbfbff', slv: 'short', d: 'marinheiro', pants: '#28407c', shoe: '#22202a', hat: 'marinheiro', hatc: '#fff' },
  mecanico: { top: '#5d6472', d: 'macacao', vest: '#3d4350', pants: '#3d4350', shoe: '#22202a', glove: '#f0b429' },
  banda: { top: '#d1343b', d: 'banda', pants: '#fbfbff', shoe: '#22202a', hat: 'banda', hatc: '#d1343b' },
  fazenda: { top: '#d8574c', d: 'camisa', xadrez: '#f7a08e', cinto: '#5b3a24', pants: '#2f6f73', shoe: '#6d4022', hat: 'palha', hatc: '#f0cb72' },
  artista: { top: '#fdf6e8', d: 'artista', pants: '#4b5f9e', shoe: '#8c4a24', hat: 'touca', hatc: '#c8456b' },
  musico: { top: '#7a3fa8', d: 'camisa', pants: '#2b2838', shoe: '#1d1b24' },
  casual1: { top: '#f0a92e', slv: 'short', pants: '#3a5fae', shoe: '#e8e8ef' }, casual2: { top: '#3fa66a', slv: 'short', d: 'listra', dot: '#ffe37a', pants: '#5b4630', shoe: '#33303a' },
  casual3: { top: '#e0564f', slv: 'short', d: 'camisa', col: 'gola', pants: '#394a7a', shoe: '#7a4a2a' }, casual4: { top: '#5c7be0', slv: 'short', pants: '#2f3550', shoe: '#f2f2f5' },
  vestido: { top: '#f0c33c', slv: 'short', d: 'bolinhas', dot: '#fff8dd', long: 1, saia: 1, bare: 1, pants: '#f0c33c', shoe: '#b5473c' },
  executiva: { top: '#8a2f55', d: 'terno', tie: '#e9b949', pants: '#3a2436', shoe: '#1f161c' },
};
export const pessoa = {
  hero: { skin: '#ffba85', hair: 'oficial', hc: '#6d3a22' },
  mae: { skin: '#e2a071', hair: 'longo', hc: '#5c2f1c', lash: 1, earring: 1 }, pai: { skin: '#d98f5f', hair: 'curto', hc: '#33201a', mustache: '#33201a', hat: 'bone', hatc: '#f2b01e' },
  medica: { skin: '#a5683f', hair: 'crespo', hc: '#3a221d', lash: 1, earring: 1 }, exec: { skin: '#f3bd94', hair: 'coque', hc: '#8a4a24', lash: 1, glasses: '#3a2436', earring: 1 },
  gov: { skin: '#f0b48a', hair: 'curto', hc: '#4a2c1e', beard: '#4a2c1e' }, prefeito: { skin: '#f4bd95', hair: 'grisalho', hc: '#d3d6df', mustache: '#d3d6df', brow: '#8f93a3' },
  seg1: { skin: '#c98757', hair: 'curto', hc: '#1f1716', shades: 1 }, seg2: { skin: '#f0b48a', hair: 'careca', hc: '#222', shades: 1, mustache: '#3a231a' },
  enf: { skin: '#c78654', hair: 'coque', hc: '#33201c', lash: 1 },
  p1: { skin: '#a5683f', hair: 'crespo', hc: '#2f1d1a' }, p2: { skin: '#f0b48a', hair: 'longo', hc: '#a85a28', lash: 1, band: '#ffd23f' }, p3: { skin: '#d98f5f', hair: 'curto', hc: '#2a1b18', beard: '#2a1b18' },
  p4: { skin: '#8a5433', hair: 'curto', hc: '#1f1514' }, p5: { skin: '#f4c29d', hair: 'tranca', hc: '#c98a35', lash: 1 }, p6: { skin: '#c98757', hair: 'coque', hc: '#dfe1ea', lash: 1, glasses: '#7a4a7a' }, p7: { skin: '#e2a071', hair: 'curto', hc: '#7a4222', mustache: '#7a4222' }, p8: { skin: '#b87547', hair: 'longo', hc: '#241817', lash: 1, earring: 1 },
};
export const mk = (q, o, x = {}) => ({ ...pessoa[q], ...OUT[o], ...x });

function limb(c, pts, w, col, cap = 'round', rad = 55) { // membro contínuo: junta nunca abre
  if (pts.length > 2) { const [a, b, d] = pts, u = [a[0] - b[0], a[1] - b[1]], v = [d[0] - b[0], d[1] - b[1]], lu = hypot(...u) || 1, lv = hypot(...v) || 1, th = Math.acos(cl((u[0] * v[0] + u[1] * v[1]) / (lu * lv), -1, 1)); rad = min(rad, min(lu, lv) * .8 * Math.tan(max(.01, th / 2))); }
  const path = () => { c.beginPath(); c.moveTo(...pts[0]); if (pts.length > 2) c.arcTo(...pts[1], ...pts[2], rad); c.lineTo(...pts[pts.length - 1]); };
  c.lineJoin = 'round'; c.lineCap = cap; c.strokeStyle = INK; c.lineWidth = w + 2 * LW - 2; path(); c.stroke();
  const dot = (r, k) => { if (cap === 'butt') { c.fillStyle = k; c.fill(elp(pts[0][0], pts[0][1], r)); } };
  dot(w / 2 + LW - 1, INK); c.strokeStyle = dk(col, .13); c.lineWidth = w; path(); c.stroke(); dot(w / 2, dk(col, .13));
  c.save(); c.translate(-w * .07, -w * .05); c.strokeStyle = col; c.lineWidth = w * .76; path(); c.stroke(); dot(w * .38, col); c.restore();
}
function ik(a, b, l1, l2, sgn) { let dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1; const M = l1 + l2 - 1; if (d > M) { b = [a[0] + dx / d * M, a[1] + dy / d * M]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = M; } const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - k * k)); return [[a[0] + dx / d * k - sgn * dy / d * h, a[1] + dy / d * k + sgn * dx / d * h], b]; }

function arm(c, ch, p, s) { // s=-1 tela-esq, +1 tela-dir
  const sh = [s * (p.gait ? 104 : 142), -622], raw = s < 0 ? p.hL : p.hR;
  let tgt = raw || [s * 232 + (p.sw || 0) * 7, -345 - (p.breath || 0) * 1.4]; if (raw && !p.handsWorld && p.sw) tgt = [tgt[0] + p.sw * 3, tgt[1] - (p.breath || 0) * .8];
  if (raw && !p.handsWorld && tgt[1] < -690 && s * tgt[0] >= 200) tgt = [tgt[0] * 1.28, tgt[1] * 1.2];
  if (p.handsWorld && raw) { const a = -(p.lean || 0), y0 = -340 + (p.dy || 0), x = tgt[0], y = tgt[1] - y0; tgt = [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a) - 340]; }
  const LA = p.la || min(215, max(148, hypot(tgt[0] - sh[0], tgt[1] - sh[1]) / 2 + 2)); let [e1, h] = ik(sh, tgt, LA, LA, 1), [e2] = ik(sh, tgt, LA, LA, -1); const el = (s < 0 ? p.eL : p.eR);
  const e = el ? (el > 0 ? e1 : e2) : (s * e1[0] + .8 * e1[1] > s * e2[0] + .8 * e2[1] ? e1 : e2);
  const prop = s < 0 ? p.propL : p.propR; const ang = atan2(h[1] - e[1], h[0] - e[0]);
  const back = s < 0 ? p.propLback : p.propRback;
  if (back) G(c, back, h[0], h[1]);
  if (prop && !p.propFront) G(c, prop, h[0], h[1]);
  const skin = ch.glove || ch.skin, short = ch.slv === 'short';
  const hx = h[0] + cos(ang) * 6, hy = h[1] + sin(ang) * 6;
  const hand = () => { if (p.dedo === s) { const q = [[hx, hy], [hx + cos(ang) * 98, hy + sin(ang) * 98]]; L(c, q, INK, 50); L(c, q, skin, 26); } O(c, hx, hy, 55, 53, skin, LW); c.fillStyle = dk(skin, .1); c.fill(elp(hx + 14, hy + 16, 30, 26)); c.fillStyle = skin; c.fill(elp(hx - 2, hy - 3, 42, 40)); if (p.dedo === s) L(c, [[hx, hy], [hx + cos(ang) * 92, hy + sin(ang) * 92]], skin, 26); };
  const wr = [lerp(e[0], h[0], .72), lerp(e[1], h[1], .72)];
  if (short) { limb(c, [sh, e, [lerp(e[0], h[0], .8), lerp(e[1], h[1], .8)]], 74, ch.skin); hand(); const m = [lerp(sh[0], e[0], .74), lerp(sh[1], e[1], .74)]; limb(c, [sh, m], 98, ch.top, 'butt'); const d = atan2(e[1] - sh[1], e[0] - sh[0]); G(c, () => L(c, [[0, -52], [0, 52]], INK, LW), m[0], m[1], 1, d); c.fillStyle = ch.top; }
  else { hand(); limb(c, [sh, e, wr], 100, ch.top, 'butt'); G(c, () => { L(c, [[0, -48], [0, 48]], INK, LW); if (ch.stripe) L(c, [[-26, -44], [-26, 44]], '#ffe37a', 16); }, wr[0], wr[1], 1, ang); }
  if (prop && p.propFront) G(c, prop, h[0], h[1]);
}
function shoeF(c, x, col) { S(c, p2(`M${x - 92} -12C${x - 100} -70 ${x - 40} -96 ${x} -94C${x + 45} -96 ${x + 100} -66 ${x + 92} -12Z`), col, 0); Q(c, [x - 62, -52], [x - 30, -84], [x + 20, -82], lt(col, .25), 12); S(c, p2(`M${x - 92} -12C${x - 100} -70 ${x - 40} -96 ${x} -94C${x + 45} -96 ${x + 100} -66 ${x + 92} -12Z`), null, LW); S(c, rrp(x - 98, -28, 196, 30, 13), '#fff', LW - 1); }
export function shoeP(c, x, y, ang, dir, col) { c.save(); c.translate(x, y); c.rotate(ang); c.scale(dir, 1); const p = p2('M-58 62C-66 10-50 -28 0 -34C40 -34 52 -2 78 6C118 12 128 34 126 62Z'); S(c, p, col, 0); Q(c, [-34, -4], [0, -26], [34, -2], lt(col, .25), 10); S(c, p, null, LW); S(c, rrp(-64, 52, 196, 26, 12), '#fff', LW - 1); c.restore(); }

// marcha: fase derivada da DISTÂNCIA percorrida → pé de apoio fixo no mundo por construção
export function passo(dist, D, st) { // dist em unidades do rig; devolve deslocamentos dos 2 pés
  return [0, .5].map(o => { const ph = ((dist / D + o) % 1 + 1) % 1; if (ph < st) return { x: D * (st / 2 - ph), y: 0, a: ph < .08 ? -.35 * (1 - ph / .08) : ph > st * .72 ? (ph - st * .72) / (st * .28) * .5 : 0, ap: 1 }; const q = (ph - st) / (1 - st), k = q * q * (3 - 2 * q); return { x: lerp(-D * st / 2, D * st / 2, k), y: sin(q * PI), a: lerp(.6, -.4, k), ap: 0 }; });
}
export function drawChar(c, ch, p) {
  c.save(); c.translate(p.x || 0, p.y || 0); if (p.rot) c.rotate(p.rot); const s = p.s || .5; c.scale(s * (p.sx || 1), s * (p.sy || 1));
  if (!p.semSombra) shadow2(c, p.shw || 1);
  const g = p.gait; let dy = p.dy || 0, lean = p.lean || 0, dir = p.dir || 1, pantsW = 120; const shoe = ch.shoe, pn = ch.pants;
  if (g) dir = g.dir || 1;
  const leg = (hip, knee, ank) => { if (ch.bare) { limb(c, [hip, knee, ank], 74, ch.skin, 'butt'); } else { limb(c, [hip, knee, ank], pantsW - (g ? 12 : 0), pn, 'butt', 45); if (ch.stripe) { const a = atan2(ank[1] - knee[1], ank[0] - knee[0]); G(c, () => { L(c, [[0, -46], [0, 46]], '#ffe37a', 18); }, lerp(knee[0], ank[0], .55), lerp(knee[1], ank[1], .55), 1, a); } } };
  if (g) {
    const run = g.run, D = g.D || (run ? 560 : 330), st = run ? .36 : .6, f = passo(g.dist, D, st), lift = run ? 95 : 46;
    const ph = ((g.dist / D) % .5 + .5) % .5 * 2; dy += 14 + (run ? 10 : 0) - abs(sin((ph + .15) * PI)) * (run ? 26 : 10); lean += dir * (run ? .16 : .05);
    // quadril nunca mais alto do que a perna alcança (extensão ≤ 98,5 %)
    for (const i of [0, 1]) { const q = f[i], dx = dir * q.x - (i ? 14 : -14) * dir; dy = max(dy, 340 - 78 - q.y * lift - Math.sqrt(max(0, 264 * 264 - dx * dx))); }
    const hy = -340 + dy;
    const D2 = i => { const q = f[i], ax = dir * q.x + (i ? 1 : -1) * 0, ay = -78 - q.y * lift, hip = [(i ? 14 : -14) * dir, hy]; const k = ikPerna({ x: hip[0], y: hip[1] }, { x: ax, y: ay }, 134, 134, dir); p.dbg?.(i, ax, ay, q, k, hip, dir); const kn = [k.joelho.x, k.joelho.y]; shoeP(c, ax, ay, q.a * dir, dir, shoe); leg(hip, kn, [ax, ay + 4]); };
    c.save(); D2(1); c.restore(); D2(0);
    const sw = f[0].x / (D * st / 2); // braços em oposição às pernas
    if (!p.hL) p = { ...p, hL: run ? [-60 - dir * sw * 150, -455 - abs(sw) * 40] : [-95 - dir * sw * 95, -385 - abs(sw) * 14] };
    if (!p.hR) p = { ...p, hR: run ? [60 + dir * sw * 150, -455 - abs(sw) * 40] : [95 + dir * sw * 95, -385 - abs(sw) * 14] };
  } else if (p.legs === 'kneel') {
    dy += 128; const hy = -340 + dy; shoeP(c, -dir * 175, -118, dir * 1.05, dir, shoe); leg([-dir * 20, hy], [dir * 4, -64], [-dir * 150, -84]); shoeP(c, dir * 132, -78, 0, dir, shoe); leg([dir * 22, hy], [dir * 128, hy - 4], [dir * 128, -76]);
  } else if (p.legs === 'sit') { dy += 262; const hy = -340 + dy; leg([20 * dir, hy], [140 * dir, hy - 26], [262 * dir, -66]); shoeP(c, 285 * dir, -70, -dir * 1.25, dir, shoe); leg([-10 * dir, hy], [110 * dir, hy - 64], [220 * dir, -64]); shoeP(c, 242 * dir, -72, -dir * 1.2, dir, shoe);
  } else if (p.legs !== 'none') { const w = p.bounce || 0; for (const q of [-1, 1]) { shoeF(c, q * 106, shoe); leg([q * 80, -345 + dy], [q * 88, -215 + dy / 2], [q * 90, -84]); if (ch.pat && !ch.bare) for (const [a, b] of [[-20, -270], [18, -190], [-14, -130]]) star(c, q * 86 + a, b, 17, '#ffd84a'); } }
  if (ch.saia || ch.long === 2) { }
  c.translate(0, dy); c.translate(0, -340); c.rotate(lean); c.translate(0, 340);
  const br = p.breath || 0; const farR = g ? dir > 0 : p.farR, farL = g ? dir < 0 : p.farL;
  if (farL) arm(c, ch, { ...p, gait: g, dy }, -1); if (farR) arm(c, ch, { ...p, gait: g, dy }, 1);
  // tronco
  const bot = ch.long === 2 ? -95 : ch.long ? -232 : -334, bw = ch.long === 2 ? 212 : ch.long ? (ch.saia ? 205 : 182) : 165, tw = g ? 122 : 146, kw = g ? bw * .86 : bw;
  const tp = p2(`M${-tw + 26} -690C${-tw - 4} -682 ${-tw - 14} -650 ${-tw - 14 - br} -600L${-kw} ${bot}Q0 ${bot + 16} ${kw} ${bot}L${tw + 14 + br} -600C${tw + 14} -650 ${tw + 4} -682 ${tw - 26} -690Z`);
  S(c, tp, ch.top, 0);
  clip(c, tp, () => { c.fillStyle = dk(ch.top, .13); c.fillRect(tw * .62, -700, 200, 640); c.fillStyle = lt(ch.top, .13); c.fillRect(-tw - 30, -700, 44, 640); if (!p.back) T[ch.d]?.(c, ch); else if (ch.d === 'colete') { c.fillStyle = ch.vest; c.fillRect(-220, -700, 440, 400); for (const y of [-520, -430]) { c.fillStyle = '#ffe37a'; c.fillRect(-220, y, 440, 42); } } c.fillStyle = 'rgba(30,10,50,.17)'; c.fill(elp(0, -690, 150, 52)); });
  S(c, tp, null, LW);
  if (ch.col === 'hood') { S(c, p2('M-165 -700C-170 -735-120 -745-60 -728L0 -660L55 -728C110 -745 162 -735 158 -700C150 -655 60 -655 12 -645L0 -652L-20 -645C-80 -655-150 -660-165 -700Z'), ch.top, LW); S(c, p2('M-42 -722L0 -660L40 -722Z'), ch.skin, 9); for (const x of [-48, 45]) { L(c, [[x, -645 + (p.sw || 0) * 0], [x - 2 + (p.sw || 0) * 10, -548]], '#166478', 27); L(c, [[x, -645], [x - 2 + (p.sw || 0) * 10, -552]], '#fff', 17); } }
  else { S(c, rrp(-46, -728, 92, 54, 20), dk(ch.skin, .12), 10); if (ch.col === 'gola') { S(c, p2('M-92 -706L-20 -640L0 -676L20 -640L92 -706L60 -724L0 -690L-60 -724Z'), lt(ch.top, .1), 10); } }
  if (p.chest) p.chest(c);
  const upL = p.frontL ?? (p.hL && p.hL[1] < -690), upR = p.frontR ?? (p.hR && p.hR[1] < -690);
  if (!farL && !upL) arm(c, ch, { ...p, gait: g, dy }, -1); if (!farR && !upR) arm(c, ch, { ...p, gait: g, dy }, 1);
  c.save(); c.translate(p.hx || 0, -712 + (p.hy || 0) - br); c.rotate(p.tilt || 0); const hs = ch.hs || 1; c.scale(hs, hs); head(c, ch, { ...p, yaw: p.yaw ?? (g ? dir * .9 : 0), look: p.look ?? (g ? [dir * .75, 0] : undefined) }); c.restore();
  if (!farL && upL) arm(c, ch, { ...p, gait: g, dy }, -1); if (!farR && upR) arm(c, ch, { ...p, gait: g, dy }, 1);
  if (p.over) p.over(c);
  c.restore();
}
function shadow2(c, w) { c.fillStyle = 'rgba(28,14,44,.30)'; c.fill(elp(14, -4, 265 * w, 34)); }
// vida: respiração, piscada irregular, micro-movimento
const alvo = (n, s) => { const q = Math.sin(n * 127.1 + s * 311.7) * 43758.5, u = q - floor(q), g = Math.sin(n * 269.5 + s * 183.3) * 43758.5, v = g - floor(g); return u < .45 ? [0, 0] : [(u - .72) * .75, (v - .5) * .3]; };
const SAC = (a, s, d = .1) => { const n = floor(a / 1.15), k = min(1, (a / 1.15 - n) * 1.15 / d), e = k * k * (3 - 2 * k), A = alvo(n - 1, s), B = alvo(n, s); return [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e]; }; // microssacadas; a cabeça acompanha mais devagar
export function vivo(t, seed = 0) { const a = t + seed * 1.7; const per = 2.7 + (seed * 37 % 10) / 7, q = ((a + seed) % per); const b = q < .16 ? sin(q / .16 * PI) : 0; return { giro: SAC(a, seed, .6)[0] * .55, brow: -9 * SAC(a + .4, seed + 7, .3)[1] * 3, blink: b > .55 ? 1 : b, breath: 3 + 3 * sin(a * 2.1), sac: SAC(a, seed), balanco: .011 * sin(a * .93) + .005 * sin(a * 2.2), tilt: .022 * sin(a * 1.27) + .012 * sin(a * 2.3 + 1), hy: 3 * sin(a * 2.1 + .6), sw: sin(a * 1.9) }; }
export function bebe(c, ch, p) { // bebê: origem = base do corpo
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); const s = p.s || .4; c.scale(s, s); const t = p.t || 0;
  if (p.modo === 'engatinha') { // perfil para a direita
    if (!p.semSombra) shadow2(c, 1.35); const k = p.dist / 170 * PI; const a = sin(k), b = cos(k);
    limb(c, [[150, -190], [175 + a * 26, -100], [185 + a * 55, -32 - max(0, b) * 26]], 66, ch.top); O(c, 190 + a * 55, -28 - max(0, b) * 26, 38, 32, ch.skin, 11);
    limb(c, [[-150, -160], [-110 - a * 22, -62], [-230 - a * 40, -46]], 82, ch.pants); O(c, -250 - a * 40, -46, 40, 36, ch.skin, 11);
    const bp = p2('M-240 -200C-250 -320-60 -350 60 -340C190 -335 230 -260 200 -190C150 -120-60 -110-150 -110C-215 -115-240 -150-240 -200Z'); S(c, bp, ch.top, 0); clip(c, bp, () => { c.fillStyle = ch.vest || ch.top; c.fillRect(-110, -360, 290, 270); c.fillStyle = '#ffe37a'; c.fillRect(-40, -360, 44, 270); c.fillRect(80, -360, 40, 270); c.fillStyle = '#fff'; c.fillRect(-30, -360, 20, 270); c.fillStyle = 'rgba(30,10,60,.16)'; c.fillRect(-260, -160, 500, 80); c.fillStyle = ch.pants; c.fillRect(-270, -360, 150, 280); }); S(c, bp, null, LW);
    limb(c, [[120, -200], [140 - a * 26, -105], [150 - a * 55, -32 - max(0, -b) * 26]], 70, ch.top); O(c, 155 - a * 55, -28 - max(0, -b) * 26, 40, 34, ch.skin, 11);
    limb(c, [[-160, -170], [-120 + a * 22, -56], [-240 + a * 40, -44]], 88, ch.pants); O(c, -262 + a * 40, -44, 42, 38, ch.skin, 11);
    c.save(); c.translate(235, -215 + b * 6); c.rotate(.06 + a * .035); c.scale(.8, .8); head(c, ch, { yaw: .7, look: [.6, -.1], ...p.h }); c.restore();
  } else { // sentado / embrulhado
    if (p.manta) { const m = p2('M-170 -190C-210 -20-120 60 0 70C120 60 210 -20 170 -190C90 -230-90 -230-170 -190Z'); S(c, m, p.manta, LW); Q(c, [-160, -150], [20, -60], [120, 40], dk(p.manta, .25), 10); Q(c, [160, -150], [90, -90], [20, -62], dk(p.manta, .25), 10); }
    else { const w = sin(t * 5) * 14; O(c, -80, -26, 62, 44, ch.pants, LW); O(c, 80, -26, 62, 44, ch.pants, LW); const bp = p2('M-125 -210C-160 -60-130 -10 0 -8C130 -10 160 -60 125 -210Z'); S(c, bp, ch.top, LW); if (ch.vest) clip(c, bp, () => { G(c, () => T.colete(c, ch), 0, 300, .8); }); O(c, -152, -128 + w, 40, 40, ch.skin, 11); O(c, 152, -128 - w, 40, 40, ch.skin, 11); }
    c.save(); c.translate(0, -195); c.rotate(p.tilt || 0); c.scale(.82, .82); head(c, ch, p.h || {}); c.restore();
  }
  c.restore();
}
