// Rig vetorial em camadas, no espaço de coordenadas da referência oficial (1024×1536; chão y=1437, eixo x=530)
import { G, D, S, F, L, T, em, ell, rr, poly, esc, cla, mix, rgba, lerp, cl, sin, cos, PI, TAU, INK, noise, rnd, gr, gl, createCanvas, setC, Path2D } from './lib.js';
import { ikPerna, ik2Lado } from '../../../lib/web/locomocao.js';
const LW = 12;
// ---------- expressões (16 oficiais + extras) ----------
const N0 = { by: 0, ba: 0, lid: 0, la: 0, lb: 0, ps: 1, es: 1, hap: 0, w: 48, o: 0, k: 0, r: 0, bl: 0, te: 0, he: 0, su: 0, lx: 0, ly: 0 };
export const EXP = {
  neutro: { w: 44 }, sorriso: { w: 62, k: 36 }, feliz: { w: 62, o: 62, k: 30, by: -8 }, alegria: { w: 72, o: 82, k: 30, hap: 1, bl: 1, by: -14 },
  triste: { w: 48, k: -32, ba: -14, by: -4 }, chorando: { w: 62, o: 52, k: -40, ba: -18, hap: 1, te: 1 }, irritado: { w: 42, k: -16, ba: 16, by: 14, la: 10, lid: .12 }, furioso: { w: 58, o: 74, k: -40, ba: 24, by: 20, la: 16, lid: .15 },
  apaixonado: { w: 60, o: 48, k: 30, he: 1, bl: 1 }, assustado: { w: 62, o: 52, k: -44, ba: -16, by: -14, ps: .72, es: 1.06 }, surpreso: { w: 24, o: 62, r: 1, by: -20, ps: .85, es: 1.08 }, preocupado: { w: 32, o: 14, k: -18, ba: -18, su: 1 },
  desconfiado: { w: 30, k: -14, lid: .3, ba: 6, lx: 22 }, vergonha: { w: 44, k: 30, ba: -14, bl: 1, ly: 24 }, cansado: { w: 42, o: 60, r: 1, lid: .5, ba: -6 }, determinado: { w: 52, k: 24, ba: 20, by: 14, la: 12, lid: .12 },
  bravo: { w: 50, o: 34, k: -30, ba: 22, by: 18, la: 14, lid: .15 }, esnobe: { w: 38, k: 14, lid: .46, by: -14, ly: 10 }, grito: { w: 60, o: 92, k: -10, by: -16, ps: .9, es: 1.05 }, ofendido: { w: 40, o: 30, k: -26, ba: 10, by: -10, ps: .85, su: 1 }, esforco: { w: 58, o: 26, k: -14, ba: 24, by: 16, la: 16, lid: .22, su: 1 }, sereno: { w: 56, k: 34, hap: 1 }
};
export const expr = x => { if (Array.isArray(x)) { const a = expr(x[0]), b = expr(x[1]), o = {}; for (const k in N0) o[k] = lerp(a[k], b[k], x[2]); return o; } return typeof x === 'object' ? { ...N0, ...x } : { ...N0, ...EXP[x || 'neutro'] }; };
// ---------- elenco ----------
const SK = { a: '#ffb988', b: '#e8a06c', c: '#c98050', d: '#a5623a', e: '#7f4a2c', f: '#ffcfa8' };
export const HERO = { hero: 1, sk: 'a', hair: 'hero', hc: '#6b361e', es: 1 };
const H1 = (top, bot, sho = '#8a4a26', x = {}) => ({ ...HERO, top, bot, sho, ...x });
export const FIG = {
  oficial: H1({ t: 'hoodie', c: '#2a86a0', sl: 'l' }, { t: 'pants', c: '#29528c' }),
  regata: H1({ t: 'tank', c: '#f4f1ea', sl: 'n' }, { t: 'shorts', c: '#2d62b5' }, '#2d62b5', { sand: 1 }),
  pijama: H1({ t: 'pijama', c: '#6fa8e4', sl: 'l' }, { t: 'pants', c: '#6fa8e4', est: 1 }, '#4f93dc'),
  entregador: H1({ t: 'polo', c: '#d02b30', sl: 's' }, { t: 'pants', c: '#3b3f52' }, '#33363f', { hat: 'bone', hatc: '#d02b30', bag: 1, dark: 1 }),
  terno: H1({ t: 'suit', c: '#2b3a68', sl: 'l', tie: '#c9232e' }, { t: 'pants', c: '#28345c' }, '#4a2b1e'),
  casual: H1({ t: 'tee', c: '#35984a', sl: 's' }, { t: 'pants', c: '#29528c' })
};
const P = (sk, hair, hc, top, bot, sho, x = {}) => ({ sk, hair, hc, top, bot, sho, ...x });
export const EL = {
  executivo: P('b', 'curto', '#3a2417', { t: 'suit', c: '#4a4f5e', sl: 'l', tie: '#d8a62a' }, { t: 'pants', c: '#41465a' }, '#2c2430'),
  madame: P('f', 'longo', '#e0ab45', { t: 'dress', c: '#d8437e', sl: 's', col: 1 }, { t: 'none' }, '#a92c62', { ear: '#ffd34d', lash: 1 }),
  ricaco: P('a', 'calvo', '#d9d4cc', { t: 'suit', c: '#6a2142', sl: 'l', tie: '#f3c845' }, { t: 'pants', c: '#4a1a33' }, '#2c1820', { bigode: '#d9d4cc', hat: 'cartola', hatc: '#3a2140' }),
  prefeito: P('b', 'calvo', '#cfcac4', { t: 'suit', c: '#24365e', sl: 'l', tie: '#1f8a4c', faixa: 1 }, { t: 'pants', c: '#22304f' }, '#241a22', { bigode: '#cfcac4', gordo: 1.14 }),
  vizinha: P('c', 'coque', '#ece8ea', { t: 'dress', c: '#8a4bb0', sl: 's', gola: 1 }, { t: 'none' }, '#6a3590', { oculos: 1, lash: 1 }),
  mulher: P('d', 'cacheado', '#33201a', { t: 'tee', c: '#f0a424', sl: 's' }, { t: 'pants', c: '#2f5f8f' }, '#efe9e2', { ear: '#ffd34d', lash: 1 }),
  moca: P('b', 'longo', '#6d3b20', { t: 'tee', c: '#8948bd', sl: 'l', barra: '#f2c33c' }, { t: 'pants', c: '#3b3f86' }, '#e6e2ea', { ear: '#ffd34d', lash: 1 }),
  floral: P('d', 'longo', '#2b1a14', { t: 'dress', c: '#ef6a5e', sl: 's', bol: 1 }, { t: 'none' }, '#c94a52', { lash: 1 }),
  xadrez: P('c', 'curto', '#2d1c14', { t: 'shirt', c: '#2f8ea6', sl: 'l', xad: 1 }, { t: 'pants', c: '#7a5636' }, '#5b5450', { bigode: '#2d1c14', hat: 'bone', hatc: '#eeb52c' }),
  jovem: P('e', 'cacheado', '#1d1310', { t: 'hoodie', c: '#e2632c', sl: 'l' }, { t: 'pants', c: '#2b2f45' }, '#f0ece4'),
  rapaz: P('a', 'espeto', '#a8622a', { t: 'tee', c: '#2fae8a', sl: 's' }, { t: 'shorts', c: '#495069' }, '#efeae4'),
  idoso: P('b', 'calvo', '#e8e4e0', { t: 'shirt', c: '#8fb7dd', sl: 'l', col2: '#6b4a34' }, { t: 'pants', c: '#4c3b3a' }, '#3d2a24', { bigode: '#e8e4e0', hat: 'boina', hatc: '#6d6a70' }),
  catador: P('d', 'curto', '#2a1b16', { t: 'tee', c: '#8d8468', sl: 's', rem: 1 }, { t: 'pants', c: '#5a5148', rem: 1 }, '#4c3a2e', { barba: '#2a1b16' }),
  senhoraP: P('e', 'coque', '#55494a', { t: 'dress', c: '#7d8d80', sl: 's', rem: 1 }, { t: 'none' }, '#5b4a40', { lash: 1 }),
  guarda: P('c', 'curto', '#231712', { t: 'suit', c: '#23242c', sl: 'l', tie: '#23242c' }, { t: 'pants', c: '#1f2028' }, '#17151a', { escuros: 1, gordo: 1.12 }),
  garcom: P('a', 'curto', '#3a2417', { t: 'vest', c: '#23242c', sl: 'l', sc: '#f6f3ee', bow: '#c9232e' }, { t: 'pants', c: '#23242c' }, '#17151a'),
  motorista: P('c', 'curto', '#2d1c14', { t: 'vest', c: '#2c3a63', sl: 's', sc: '#9cc4ec', bow: 0 }, { t: 'pants', c: '#2a3355' }, '#241a22', { hat: 'quepe', hatc: '#2c3a63', bigode: '#2d1c14' }),
  bombeiro: P('d', 'curto', '#231712', { t: 'fogo', c: '#d2322b', sl: 'l' }, { t: 'pants', c: '#d2322b', fx: 1 }, '#2b2b31', { hat: 'fogo', hatc: '#f2b91f' }),
  socorrista: P('b', 'longo', '#4a2a1a', { t: 'colete', c: '#ef7a1f', sl: 's', sc: '#2c3557' }, { t: 'pants', c: '#2c3557', fx: 1 }, '#26262c', { lash: 1 }),
  professora: P('b', 'longo', '#5e3420', { t: 'shirt', c: '#2c8a57', sl: 'l' }, { t: 'skirt', c: '#34405e' }, '#2f2a30', { oculos: 1, lash: 1 }),
  k1: P('d', 'cacheado', '#241713', { t: 'escola', c: '#f5f3ee', sl: 's' }, { t: 'shorts', c: '#2b4f94' }, '#e9e4de', { kid: 1 }),
  k2: P('f', 'maria', '#d9973a', { t: 'escola', c: '#f5f3ee', sl: 's' }, { t: 'skirt', c: '#2b4f94' }, '#c94a52', { kid: 1, lash: 1 }),
  k3: P('b', 'espeto', '#4a2a1a', { t: 'escola', c: '#f5f3ee', sl: 's' }, { t: 'pants', c: '#2b4f94' }, '#4b6ea8', { kid: 1 }),
  k4: P('e', 'maria', '#1d1310', { t: 'escola', c: '#f5f3ee', sl: 's' }, { t: 'skirt', c: '#2b4f94' }, '#8a4bb0', { kid: 1, lash: 1 }),
  k5: P('a', 'curto', '#b4541e', { t: 'escola', c: '#f5f3ee', sl: 's' }, { t: 'shorts', c: '#2b4f94' }, '#35984a', { kid: 1, oculos: 1 })
};
// ---------- partes ----------
function tubo(a, b, d, w0, w1, k0 = 0, k1 = 1, meia = 0) {
  const m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], q = [b[0] + .55 * (b[0] - m[0]), b[1] + .55 * (b[1] - m[1])], n = 14, l = [], r = [];
  for (let i = 0; i <= n; i++) { const t = lerp(k0, k1, i / n), u = 1 - t, x = u * u * a[0] + 2 * u * t * q[0] + t * t * d[0], y = u * u * a[1] + 2 * u * t * q[1] + t * t * d[1]; let dx = 2 * u * (q[0] - a[0]) + 2 * t * (d[0] - q[0]), dy = 2 * u * (q[1] - a[1]) + 2 * t * (d[1] - q[1]); const h = Math.hypot(dx, dy) || 1; dx /= h; dy /= h; const w = lerp(w0, w1, i / n) / 2; if (meia) { const sg = (dy > 0 ? 1 : -1); l.push([x - dy * -w * .25 * sg * -1, y + dx * w * .25 * sg * -1 * -1]); r.push([x + dy * w * sg * meia, y - dx * w * sg * meia]); } else { l.push([x + dy * w, y - dx * w]); r.push([x - dy * w, y + dx * w]); } }
  return poly([...l, ...r.reverse()]);
}
function curva(a, b, d, k0, k1, off = 0) { const m = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], q = [b[0] + .55 * (b[0] - m[0]), b[1] + .55 * (b[1] - m[1])], p = []; for (let i = 0; i <= 18; i++) { const t = lerp(k0, k1, i / 18), u = 1 - t; p.push([u * u * a[0] + 2 * u * t * q[0] + t * t * d[0] + off, u * u * a[1] + 2 * u * t * q[1] + t * t * d[1]]); } return p; }
const dobra = (a, b, d) => { const x = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(d[1] - b[1], d[0] - b[0]); return Math.abs(Math.atan2(sin(x), cos(x))); };
function grosso(a, b, d, w, cor, k0, k1, lw) { const c = G.c, ln = (p, l, st) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineWidth = l; c.strokeStyle = st; c.lineCap = 'butt'; c.lineJoin = 'round'; c.stroke(); }; const ep = .02; if (lw) ln(curva(a, b, d, k0 - ep, k1 + ep), w + lw, INK); ln(curva(a, b, d, k0, k1), w - lw, cor); ln(curva(a, b, d, k0, k1, -w * .3), w * .3, rgba(esc(cor, .55), .28)); ln(curva(a, b, d, k0, k1, w * .16), w * .5, rgba(cla(cor, .8), .13)); }
const jeito = (a, b, d, w0, w1, cor, k0, k1, lw = LW) => dobra(a, b, d) > 1.05 ? grosso(a, b, d, (w0 + w1) / 2, cor, k0, k1, lw) : S(tubo(a, b, d, w0, w1, k0, k1), cor, lw, () => { F(tubo(a, b, d, w0, w1, k0, k1, -1), rgba(esc(cor, .55), .30)); F(tubo(a, b, d, w0 * .9, w1 * .9, k0, k1, .9), rgba(cla(cor, .8), .13)); });
function braco(ch, sh, el, ha, o = {}) {
  const sk = SK[ch.sk], t = ch.top, sl = t.sl, cm = t.sc || t.c, mao = o.luva || sk;
  if (sl === 'l') { S(ell(ha[0], ha[1], 55, 55), mao, LW, () => F(ell(ha[0] + 18, ha[1] + 22, 50, 48), rgba(esc(mao, .5), .18))); jeito(sh, el, ha, 92, 106, cm, 0, .80); if (t.t === 'fogo') jeito(sh, el, ha, 98, 102, '#f4d53a', .56, .66, 5); if (t.t === 'pijama') for (const k of [.3, .6]) estrela(lerp(sh[0], ha[0], k), lerp(sh[1], ha[1], k), 13, '#ffe27a'); if (t.xad) jeito(sh, el, ha, 94, 100, cla(cm, .25), .4, .5, 0); }
  else { jeito(sh, el, ha, 66, 60, sk, sl === 'n' ? 0 : .22, .96); S(ell(ha[0], ha[1], 53, 53), mao, LW); F(ell(ha[0], ha[1], 47, 47), mao); jeito(sh, el, ha, 58, 50, sk, .7, .95, 0); if (sl === 's') { jeito(sh, el, ha, 92, 104, cm, 0, .45); if (t.t === 'escola') jeito(sh, el, ha, 104, 106, '#2b4f94', .38, .45, 6); } }
  // polegar
  const dx = ha[0] - el[0], dy = ha[1] - el[1], h = Math.hypot(dx, dy) || 1; if (o.pol !== 0) L([[ha[0] - dy / h * 6 * (o.lado || 1), ha[1] + dx / h * 6 * (o.lado || 1)], [ha[0] - dy / h * 20 * (o.lado || 1) + dx / h * 22, ha[1] + dx / h * 20 * (o.lado || 1) + dy / h * 22]], 7, rgba(INK, .55));
}
export function estrela(x, y, r, cor, lw = 0, rot = 0) { const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5 + rot, q = i % 2 ? r * .48 : r; p.push([x + cos(a) * q, y + sin(a) * q]); } S(poly(p), cor, lw); }
const TOR = D('M398,735 L668,735 C684,850 690,950 696,1035 L688,1076 C600,1096 450,1096 362,1074 L355,1030 C370,930 384,840 398,735Z');
const TORS = D('M432,740 C500,722 580,726 640,748 C672,850 676,960 668,1070 C600,1094 470,1094 408,1074 C396,960 404,850 432,740Z');
const VES = D('M398,735 L668,735 C684,850 700,960 742,1215 C620,1246 440,1246 322,1215 C350,1040 384,840 398,735Z');
const SAIA = D('M362,1040 L692,1040 C708,1100 724,1160 736,1220 C620,1246 440,1246 322,1220 C336,1160 350,1100 362,1040Z');
function tronco(ch, v) {
  const t = ch.top, col = t.c, side = v === 's', p = t.t === 'dress' ? VES : side ? TORS : TOR, c = G.c;
  const som = () => { F(D('M610,700 C640,900 620,1050 600,1300 L800,1300 L800,700Z'), rgba(esc(col, .6), .22)); F(D('M380,735 C420,850 560,850 690,735Z'), rgba(esc(col, .7), .22)); F(D('M400,760 C392,900 378,1000 368,1070 L396,1080 C404,980 415,860 424,770Z'), rgba(cla(col, .9), .16)); };
  S(p, t.t === 'vest' || t.t === 'colete' ? (t.t === 'vest' ? t.c : t.c) : col, LW, () => {
    if (t.xad) { c.globalAlpha = .35; for (let i = 0; i < 8; i++) { R(350 + i * 48, 720, 16, 380, cla(col, .5)); R(340, 760 + i * 44, 380, 12, esc(col, .4)); } c.globalAlpha = 1; }
    if (t.bol) for (let i = 0; i < 26; i++) F(ell(345 + (i % 6) * 72 + (Math.floor(i / 6) % 2) * 34, 800 + Math.floor(i / 6) * 88, 13), '#fff3e6');
    if (t.t === 'pijama') for (const [x, y] of [[440, 850], [480, 1000], [600, 830], [640, 960], [590, 1040], [420, 930]]) estrela(x, y, 17, '#ffe27a');
    if (t.t === 'suit') { F(D('M462,730 L610,730 L540,930Z'), '#f7f4ee'); if (t.tie) S(D('M518,768 L556,768 L548,796 L562,900 L538,932 L514,900 L526,796Z'), t.tie, 6); }
    if (t.t === 'vest') { F(D('M450,730 L620,730 L536,860Z'), t.sc); }
    if (t.t === 'colete') { F(D('M478,730 L590,730 L536,830Z'), t.sc); R(350, 880, 380, 26, '#f7e45a'); R(350, 985, 380, 26, '#f7e45a'); R(350, 906, 380, 8, '#e9e9e9'); }
    if (t.t === 'fogo') { for (const y of [870, 1000]) { R(340, y, 380, 40, '#f4d53a'); R(340, y + 13, 380, 14, '#dfe3e6'); } R(340, 935, 380, 34, '#2b2b31'); S(rr(505, 928, 60, 48, 6), '#d6b24a', 6); }
    if (t.barra) R(340, 1040, 380, 18, t.barra);
    if (t.rem) { F(D('M600,960 l58,8 l-6,54 l-60,-6Z'), mix(col, '#c98f4a', .5)); }
    som();
  });
  const lin = (s, w = 8) => L(s, w);
  if (t.t === 'hoodie') { S(D('M455,964 L612,964 L655,1040 L412,1040Z'), cla(col, .06), 9); lin('M362,1040 C450,1056 600,1056 692,1040', 9); if (!side) { S(D('M385,712 C360,722 360,750 392,764 C440,782 490,776 536,770 C590,778 640,776 672,760 C694,742 688,716 662,706Z'), col, LW, () => F(D('M392,740 C450,770 620,770 670,738 L690,790 L380,790Z'), rgba(esc(col, .5), .35))); F(D('M494,722 L580,722 L536,772Z'), SK[ch.sk]); lin('M494,722 L536,772 L580,722', 9); lin('M491,776 L487,878', 26); lin('M491,776 L487,878', 15); L('M491,776 L487,878', 14, '#fff'); lin('M582,776 L586,878', 26); L('M582,776 L586,878', 14, '#fff'); } }
  if (t.t === 'tee' || t.t === 'escola' || t.t === 'tank') { S(D('M462,722 C480,785 590,785 610,722Z'), SK[ch.sk], 9); if (t.t === 'escola') { L('M456,728 C480,800 592,800 616,728', 13, '#2b4f94'); S(ell(620, 850, 24), '#f2c33c', 5); T('E', 620, 854, 32, '#2b4f94'); } }
  if (t.t === 'polo' || t.t === 'shirt' || t.t === 'pijama') { const cc = t.col2 || cla(col, .2); F(D('M490,722 L584,722 L536,790Z'), SK[ch.sk]); S(D('M462,716 L536,790 L488,812 L432,748Z'), cc, 8); S(D('M612,716 L536,790 L586,812 L640,748Z'), cc, 8); lin(t.t === 'polo' ? 'M536,790 L536,880' : 'M536,790 L536,1084', 7); for (const y of t.t === 'polo' ? [822, 858] : [850, 930, 1010]) F(ell(554, y, 7), INK); if (t.t === 'polo' && !side) { S(rr(585, 850, 52, 44, 10), '#fff', 5); L('M596,872 l10,10 l18,-20', 7, col); } if (t.col2) { lin('M400,760 L400,1080', 6); } }
  if (t.t === 'suit') { if (!side) { S(D('M462,722 L436,790 L468,812 L452,842 L540,952 L518,870Z'), cla(col, .1), 8); S(D('M610,722 L636,790 L604,812 L622,842 L540,952 L556,870Z'), cla(col, .1), 8); lin('M540,952 L540,1086', 7); F(ell(560, 985, 9), INK); F(ell(560, 1035, 9), INK); lin('M410,985 L470,992', 7); lin('M605,992 L668,985', 7); } else { S(D('M560,735 L600,830 L640,745Z'), '#f7f4ee', 7); S(D('M596,752 L612,752 L618,850 L604,850Z'), t.tie || col, 5); }
    if (t.faixa) S(D('M400,770 L446,738 L690,1010 L690,1072Z'), '#f2c33c', 8, () => { L([[418, 758], [700, 1070]], 22, '#2c8a57'); }); }
  if (t.t === 'vest') { L('M450,726 L536,862 L620,726', 9); lin('M536,862 L536,1084', 7); for (const y of [900, 960, 1020]) F(ell(552, y, 7), '#e8c65a'); if (t.bow) { S(D('M536,770 L494,748 L494,796Z M536,770 L578,748 L578,796Z'), t.bow, 7); S(ell(536, 771, 11), t.bow, 6); } }
  if (t.t === 'colete') { lin('M536,830 L536,1084', 7); S(ell(620, 850, 26), '#fff', 5); L('M620,834 V866 M604,850 H636', 9, '#2f6fc4'); }
  if (t.t === 'dress') { S(D('M470,722 C490,775 585,775 602,722Z'), SK[ch.sk], 9); lin('M374,985 C450,1004 620,1004 694,985', 9); if (t.col) for (let i = 0; i < 7; i++) S(ell(478 + i * 19.5, 752 + sin(i / 6 * PI) * 36, 10), '#fff6e0', 4); if (t.gola) { S(D('M452,724 C470,790 530,792 536,776 C545,792 602,790 622,724 C600,770 480,770 452,724Z'), '#fff', 7); F(ell(536, 840, 9), '#fff'); F(ell(536, 890, 9), '#fff'); } }
}
const R = (x, y, w, h, f) => { G.c.fillStyle = f; G.c.fillRect(x, y, w, h); };
function sapatoF(x, y, cor, dark, sand, sk) { em(x, y, () => { const p = D('M-98,-32 C-100,-96 -40,-104 0,-102 C62,-102 97,-66 97,-28 C97,-8 80,0 0,0 C-80,0 -102,-8 -98,-32Z'); if (sand) { S(p, sk, LW, () => R(-110, -28, 220, 40, cor)); L('M-60,-34 L0,-78 L62,-34', 16, cor); } else S(p, cor, LW, () => { R(-110, -30, 220, 34, '#f7f1e8'); L([[-110, -31], [110, -31]], 6); F(D('M-70,-80 C-30,-100 30,-96 60,-72 C20,-82 -30,-84 -70,-80Z'), rgba(cla(cor, .8), .35)); F(D('M40,-100 C70,-70 70,-50 60,-32 L110,-32 L110,-110Z'), rgba(INK, .15)); }); }); }
function sapatoS(x, y, a, cor) { em(x, y, () => { S(D('M-60,6 C-62,-34 -36,-46 4,-42 C48,-42 56,-12 92,0 C124,8 132,28 128,44 C122,56 -52,56 -58,48Z'), cor, LW, () => { R(-80, 30, 230, 40, '#f7f1e8'); L([[-80, 29], [150, 29]], 6); F(D('M10,-36 C44,-34 52,-8 88,4 C50,4 24,-10 10,-36Z'), rgba(cla(cor, .8), .35)); }); }, 1, 1, a); }
function perna(ch, a, b, d, side) { const bt = ch.bot, sk = SK[ch.sk], w0 = side ? 122 : 128, w1 = side ? 104 : 130; if (bt.t === 'pants') { jeito(a, b, d, w0, w1, bt.c, 0, 1); if (bt.fx) jeito(a, b, d, w0, w1, '#f4d53a', .62, .74, 5); if (bt.est) { estrela((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 15, '#ffe27a'); estrela((d[0] + b[0]) / 2 + 14, (d[1] + b[1]) / 2, 15, '#ffe27a'); } if (bt.rem) F(rr(b[0] - 26, b[1] - 20, 50, 46, 6), rgba('#c98f4a', .6)); } else { jeito(a, b, d, 84, 76, sk, .1, 1); if (ch.top.t !== 'dress' && !bt.saia && bt.t === 'shorts') jeito(a, b, d, w0 + 4, w0 + 12, bt.c, 0, .55); if (bt.t !== 'shorts' && !ch.sand) jeito(a, b, d, 80, 78, '#fff', .82, 1); } }
// ---------- cabeça ----------
const HAIR = D('M240,508 C200,470 198,395 216,355 C230,312 262,284 296,270 C308,215 350,163 396,160 C412,160 424,168 432,180 C462,130 505,108 550,108 C572,108 590,113 601,121 C592,134 584,147 582,157 C590,165 597,165 603,163 C626,147 650,145 674,150 C742,166 792,250 803,335 C811,390 808,430 786,480 C782,430 768,392 746,358 C712,352 676,328 659,292 C640,332 600,358 545,361 C552,336 548,312 539,294 C505,338 450,368 380,390 L385,352 C362,392 332,422 292,444 C300,465 296,488 292,500 C270,494 252,498 240,508Z');
const FACE = D('M300,440 C288,600 400,717 536,717 C682,717 779,612 778,460 C776,330 700,236 536,236 C380,236 306,320 300,440Z');
const CURTO = D('M292,452 C262,300 330,158 540,152 C748,152 812,300 784,452 C776,400 764,368 742,336 C650,352 560,318 520,282 C470,330 390,352 336,340 C314,372 300,410 292,452Z');
const ESP = D('M290,460 C262,400 250,360 238,300 L300,300 L280,214 L362,226 L376,142 L456,176 L520,96 L570,168 L668,120 L682,200 L764,206 L752,284 L822,310 C806,370 800,410 786,452 C778,410 764,370 746,344 L690,318 L650,360 L590,306 L540,366 L480,312 L430,366 L388,320 L334,366 C310,390 300,420 290,460Z');
const LFR = D('M288,470 C250,280 340,140 540,136 C740,136 828,280 790,470 C776,400 730,330 610,250 C560,330 400,370 336,360 C310,390 296,430 288,470Z');
const LBK = D('M250,420 C230,220 360,120 540,118 C730,120 850,230 830,420 C850,600 880,720 838,850 C800,912 700,880 640,800 L440,800 C370,880 280,905 242,850 C205,720 240,600 250,420Z');
const bolhas = (pts, cor, lw = LW) => { for (const [x, y, r] of pts) S(ell(x, y, r), null, lw * 2); for (const [x, y, r] of pts) F(ell(x, y, r), cor); for (const [x, y, r] of pts) F(ell(x - r * .2, y - r * .3, r * .5, r * .32), rgba(cla(cor, .6), .22)); };
const CAC = []; for (let i = 0; i < 13; i++) { const a = PI * 1.06 + i / 12 * PI * .88; CAC.push([538 + cos(a - .0) * 262, 410 + sin(a) * 232, 62]); } CAC.push([282, 470, 52], [796, 470, 52]);
const CACF = [[350, 300, 52], [420, 262, 56], [500, 246, 56], [585, 246, 56], [660, 266, 54], [728, 310, 48], [470, 210, 60], [600, 206, 60], [390, 230, 56], [690, 236, 54]];
function cabeloTras(ch) { const h = ch.hair, k = ch.hc; if (h === 'longo') S(LBK, k, LW, () => F(D('M640,120 L900,120 L900,920 L700,920 C740,700 760,400 640,120Z'), rgba(INK, .2))); if (h === 'cacheado') bolhas(CAC, k); if (h === 'coque') { S(ell(560, 128, 84, 76), k, LW, () => F(ell(590, 150, 60, 50), rgba('#8a7f95', .3))); } if (h === 'maria') { for (const x of [212, 862]) { S(ell(x, 380, 76, 112, x < 500 ? .3 : -.3), k, LW, () => F(ell(x + 20, 420, 60, 80), rgba(INK, .15))); S(ell(x < 500 ? 268 : 808, 330, 24), '#e8486a', 7); } } }
function cabeloFrente(ch, ov) {
  const h = ch.hair, k = ch.hc, hl = rgba(cla(k, .35), .8), dk = rgba(INK, .26);
  if (h === 'hero') S(HAIR, k, LW + 1, () => { F(D('M300,430 C340,400 372,362 392,318 C452,330 512,292 541,244 C556,290 640,286 660,240 C690,292 730,320 775,330 L812,500 L200,530 L240,440Z'), rgba('#3a1608', .38)); const q = '#a2613f'; F(D('M333,284 C378,214 480,170 590,214 C500,196 398,226 333,284Z'), q); F(D('M440,196 C478,146 530,128 578,134 L566,158 C520,150 478,166 440,196Z'), q); F(D('M226,392 C230,336 256,302 298,284 C264,314 240,350 226,392Z'), q); F(D('M622,168 C704,176 772,262 786,366 C760,284 704,204 622,168Z'), q); L('M432,180 C424,190 420,200 418,212 M582,157 C574,164 566,170 556,172 C576,184 590,190 602,212', 8, '#3a1a0c'); });
  if (h === 'curto') S(CURTO, k, LW, () => { F(D('M292,452 C340,330 480,300 520,250 C600,310 700,330 790,300 L800,460Z'), dk); F(D('M360,240 C430,180 560,170 660,204 C560,196 440,206 360,240Z'), hl); });
  if (h === 'espeto') S(ESP, k, LW, () => { F(D('M280,460 L334,320 L388,280 L480,280 L540,320 L650,310 L746,300 L830,460Z'), dk); F(D('M330,250 C420,190 560,190 660,220 C560,214 430,220 330,250Z'), hl); });
  if (h === 'longo' || h === 'maria') S(LFR, k, LW, () => { F(D('M288,470 C330,340 520,320 610,220 C730,290 790,380 800,480Z'), dk); F(D('M350,250 C420,180 560,160 660,200 C560,196 440,210 350,250Z'), hl); });
  if (h === 'coque') S(LFR, k, LW, () => { F(D('M288,470 C330,340 520,320 610,220 C730,290 790,380 800,480Z'), rgba('#8a7f95', .35)); L('M420,170 C400,220 380,270 370,340 M560,150 C590,190 640,240 700,290', 6, rgba('#8a7f95', .6)); });
  if (h === 'cacheado') bolhas(CACF, k, 0);
  if (h === 'calvo') { for (const s of [1, -1]) em(538, 0, () => S(D('M-250,470 C-280,420 -276,350 -240,310 C-216,340 -214,400 -232,460Z'), k, LW), s, 1); L('M430,268 C490,248 560,246 610,256', 9, rgba('#fff', .55)); }
}
function chapeu(ch) {
  const k = ch.hatc; const sh = () => { F(D('M620,60 L860,60 L860,420 L700,420 C740,300 720,160 620,60Z'), rgba(INK, .2)); F(D('M340,230 C390,160 460,130 520,126 C440,160 390,200 360,260Z'), rgba('#fff', .28)); };
  if (ch.hat === 'bone') { S(D('M244,352 C222,180 350,72 526,70 C700,70 806,180 800,334 C680,262 400,262 244,352Z'), k, LW + 1, sh); L('M520,72 C500,130 492,200 498,280 M526,72 C610,110 668,180 690,282', 7, rgba(INK, .5)); S(ell(526, 74, 24, 12), k, 8); S(D('M250,356 C400,252 690,248 836,356 C858,392 822,402 794,388 C660,318 420,312 300,376 C262,392 236,384 250,356Z'), esc(k, .12), LW, () => F(D('M250,350 C400,262 690,258 836,350 L836,330 L250,330Z'), rgba('#fff', .2))); }
  if (ch.hat === 'quepe') { S(D('M250,300 C190,250 220,130 536,118 C860,130 880,250 822,300Z'), k, LW, sh); S(D('M286,372 L300,286 C440,250 640,250 774,286 L788,372 C660,316 420,316 286,372Z'), '#1b2240', LW); L('M306,318 C440,282 640,282 768,318', 14, '#f0c343'); S(ell(536, 226, 34, 38), '#f0c343', 8); }
  if (ch.hat === 'fogo') { S(D('M290,300 C290,150 400,84 536,78 C680,84 786,150 786,300Z'), k, LW, sh); L('M536,80 V290', 16, esc(k, .2)); S(D('M196,330 C330,252 740,252 876,330 C860,380 800,372 760,362 C650,322 430,322 312,362 C270,374 210,380 196,330Z'), k, LW); S(D('M490,170 L536,152 L582,170 C584,230 560,262 536,272 C512,262 488,230 490,170Z'), '#e6eaee', 8); }
  if (ch.hat === 'cartola') { S(D('M346,282 L320,20 C440,-8 640,-8 756,20 L730,282Z'), k, LW, sh); S(D('M338,214 L342,276 L734,276 L738,214Z'), '#e6b93a', 8); S(ell(538, 292, 330, 50), k, LW); F(ell(520, 282, 240, 18), rgba('#fff', .14)); }
  if (ch.hat === 'boina') { S(D('M230,330 C180,230 330,110 560,110 C790,112 880,230 834,330 C700,270 380,270 230,330Z'), k, LW, sh); S(ell(552, 110, 20, 14), k, 7); }
  if (ch.hat === 'festa') { }
}
function rosto(ch, x, p) {
  const c = G.c, tu = p.turn || 0, dx = tu * 78, sk = SK[ch.sk], t = p.t, sq = 1 - Math.abs(tu) * .12;
  const lx = cl((p.look?.[0] || 0) * 30 + x.lx, -32, 32), ly = cl((p.look?.[1] || 0) * 30 + x.ly, -32, 32);
  const bk = p.blink ?? piscar(t, p.seed || 0);
  const olhos = [[440, 480, 75, 83, -1], [643, 474, 73, 81, 1]];
  for (const [ex, ey, a, b, sd] of olhos) em(538 + (ex - 538) * sq + dx, ey, () => {
    const es = x.es, lid = Math.max(x.lid, bk);
    if (ch.escuros) { return; }
    if (x.hap > .5 && !p.noHap) { L(`M-62,14 C-40,-34 40,-34 62,14`, 15); if (ch.lash) L(`M${sd * 58},10 l${sd * 22},-8`, 8); return; }
    const o = ell(0, 0, a * es, b * es);
    S(o, '#fff', LW + 1, () => {
      F(D('M-90,-90 H90 V-52 C40,-72 -40,-72 -90,-52Z'), rgba('#7a6a90', .20));
      if (x.he > .5) { em(0, 4, () => S(D('M0,40 C-60,0 -50,-44 -22,-44 C-8,-44 0,-32 0,-26 C0,-32 8,-44 22,-44 C50,-44 60,0 0,40Z'), '#ef5470', 6), 1 + .1 * sin(t * 9)); }
      else { const px = -14 + lx + (tu * 14), py = -2 + ly; F(ell(px, py, 41 * x.ps, 46 * x.ps), '#1d0c08'); F(ell(px + 3, py + 14, 28 * x.ps, 24 * x.ps), '#3b1a10'); F(ell(px + 7, py - 16, 16), '#fff'); F(ell(px - 15, py + 22, 5.5), '#fff'); }
      if (lid > .01 || x.la) { const yy = -b + 2 * b * lid, q = x.la * sd; F(poly([[-a - 20, -b - 30], [a + 20, -b - 30], [a + 20, yy - q * 1.6], [-a - 20, yy + q * 1.6]]), mix(sk, '#d8845a', .22)); if (lid > .04 || x.la) L([[-a - 20, yy + q * 1.6], [a + 20, yy - q * 1.6]], 12); }
    });
    if (ch.lash) L(sd < 0 ? 'M-60,-52 l-20,-14 M-44,-68 l-14,-20' : 'M60,-52 l20,-14 M44,-68 l14,-20', 8);
  });
  if (ch.oculos) { for (const [ex, ey] of olhos) S(ell(538 + (ex - 538) * sq + dx, ey, 92, 94), rgba('#dff3ff', .12), 11, null, '#3a2a40'); L([[532 + dx, 470], [552 + dx, 470]], 11, '#3a2a40'); }
  if (ch.escuros) { S(D(`M${340 + dx},430 H${736 + dx} C${742 + dx},520 ${700 + dx},556 ${640 + dx},550 C${580 + dx},546 ${566 + dx},500 ${540 + dx},480 C${514 + dx},500 ${500 + dx},546 ${440 + dx},550 C${370 + dx},556 ${336 + dx},510 ${340 + dx},430Z`), '#1b1a24', LW); L([[390 + dx, 460], [440 + dx, 452]], 12, rgba('#fff', .45)); }
  // boca
  let { w, o, k, r } = x; if (p.fala) { const m = p.fala, a = p.falaK ?? 1; w = lerp(w, m.w + (k > 0 ? 6 : 0), a); o = lerp(o, m.o, a); r = lerp(r, m.r, a); k = lerp(k, k * .5, a * cl(m.o / 30)); }
  if (r > .3) w = lerp(w, Math.min(w, 32), r);
  em(546 + dx * 1.18, ch.barba || ch.bigode ? 612 : 602, () => {
    if (ch.barba) S(D('M-206,-90 C-180,80 -90,112 0,112 C90,112 180,80 200,-90 C150,-30 110,-52 0,-54 C-110,-52 -150,-30 -206,-90Z'), ch.barba, LW);
    if (o < 5) L(`M${-w},${-k * .5} Q0,${k} ${w},${-k * .5}`, 14);
    else { const m = D(r > .5 ? `M0,${-o * .55} C${w * 1.25},${-o * .55} ${w * 1.25},${o * .62} 0,${o * .62} C${-w * 1.25},${o * .62} ${-w * 1.25},${-o * .55} 0,${-o * .55}Z` : k >= -6 ? `M${-w},${-k * .5} Q0,${k * .25} ${w},${-k * .5} C${w * .92},${o * 1.18} ${-w * .92},${o * 1.18} ${-w},${-k * .5}Z` : `M${-w},${o * .55} C${-w * 1.02},${-o * .75 + k * .2} ${w * 1.02},${-o * .75 + k * .2} ${w},${o * .55} Q0,${o * .32} ${-w},${o * .55}Z`); S(m, '#6d1f22', 12, () => { F(ell(0, r > .5 ? o * .55 : k >= -6 ? o * .92 : o * .62, w * .72, o * .42), '#ef7480'); if (o > 26 && r < .5) R(-w, k >= -6 ? -k * .5 - 10 : -o * .8 + k * .2, 2 * w, k >= -6 ? k * .4 + 20 : o * .4, '#fff'); }); }
    if (ch.bigode) S(D('M0,-46 C-40,-72 -100,-50 -122,-10 C-84,-22 -40,-6 0,-20 C40,-6 84,-22 122,-10 C100,-50 40,-72 0,-46Z'), ch.bigode, 9);
  });
  if (x.bl > .3) for (const bx of [372, 712]) for (const i of [0, 26]) L([[bx + dx + i, 598], [bx + dx + i - 14, 618]], 10, rgba('#f0584e', x.bl * .8));
  if (x.te > .3) for (const [bx, s] of [[384, 1], [700, -1]]) { const k = (t * 1.3 + (s > 0 ? 0 : .4)) % 1; S(D(`M${bx + dx},500 c-14,30 -28,60 -20,92 c8,24 36,22 38,-4 c0,-30 -14,-52 -18,-88Z`), '#7fd0fb', 7, null, '#2a7fc4'); F(ell(bx + dx - 2, 560 + k * 70, 12, 17), '#a9e2ff'); }
  if (x.su > .3) { const k = (t * .8 + (p.seed || 0) * .37) % 1; em(744 + dx * .5, 360 + k * 90, () => S(D('M0,-26 C10,-8 18,4 18,16 C18,34 -18,34 -18,16 C-18,4 -10,-8 0,-26Z'), '#8fd8fb', 6, null, '#2a7fc4'), 1, 1, 0, 1 - k * k); }
  // sobrancelhas
  if (Math.abs(x.ba) <= 5 && x.by <= 6) for (const sd of [-1, 1]) em(sd < 0 ? 538 - 104 * sq + dx : 538 + 109 * sq + dx, (ch.hair === 'hero' ? 362 : 364) + x.by, () => L('M-40,10 C-24,-12 22,-14 40,10', ch.hair === 'coque' ? 11 : 14, ch.escuros ? INK : INK), 1, 1, sd * x.ba * -PI / 180);
}
export const piscar = (t, s) => { const per = 2.6 + rnd(s + 3) * 1.8, u = (t + rnd(s) * per) % per; return u < .16 ? sin(u / .16 * PI) : 0; };
function cabeca(ch, x, p) {
  const sk = SK[ch.sk], tu = p.turn || 0;
  const orelha = sd => em(sd < 0 ? 298 - tu * 34 : 778 - tu * 34, sd < 0 ? 552 : 530, () => { S(ell(sd * 24, 0, 46, 56), sk, LW, () => F(ell(sd * 34, 6, 20, 30), rgba('#c9602f', .35))); if (ch.ear) S(ell(sd * 34, 58, 17), ch.ear, 7); }, sd * tu > 0 ? 1 - Math.abs(tu) * .8 : 1, 1);
  orelha(-1); orelha(1);
  if (ch.hero || ch.hair !== 'hero') S(FACE, sk, LW + 1, () => { F(D('M318,600 C400,700 640,720 770,560 L800,760 L280,760Z'), rgba('#c25a2a', .20)); F(D('M290,430 C400,420 560,370 640,320 C700,370 760,390 800,392 L800,200 L280,200Z'), rgba('#b04a22', .20)); });
  rosto(ch, x, p);
  em(-tu * 14, 0, () => cabeloFrente(ch));
  // sobrancelhas acima da franja em emoções fortes
  if (Math.abs(x.ba) > 5 || x.by > 6) for (const sd of [-1, 1]) em(538 + sd * 106 + tu * 78, 362 + x.by, () => L(`M-42,${x.ba > 5 ? 3 : 10} C-24,${x.ba > 5 ? -6 : -12} 22,${x.ba > 5 ? -6 : -14} 42,${x.ba > 5 ? 3 : 10}`, 16), 1, 1, sd * x.ba * -1.25 * PI / 180);
  if (ch.hat) chapeu(ch);
}
// ---------- selo de nota ----------
export const corNota = v => v === '?' ? '#8a4bd8' : v >= 10 ? '#ffc61a' : v >= 7 ? '#3fc35a' : v >= 5 ? '#35a7e8' : v >= 3 ? '#f58a1f' : v > 0 ? '#e0402f' : '#7d828c';
export function selo(x, y, s, v, o = {}) {
  const c = o.cor || corNota(v), tx = o.txt ?? (typeof v === 'number' ? (Math.abs(v - Math.round(v)) < .05 ? String(Math.round(v)) : v.toFixed(1).replace('.', ',')) : v);
  em(x, y, k => {
    if (v >= 10 || o.glow) { k.save(); k.globalCompositeOperation = 'screen'; F(ell(0, 0, 210, 150), gr(0, 0, 210, rgba(c, .55), rgba(c, 0))); k.restore(); }
    const w = 118 + Math.max(0, tx.length - 1) * 21;
    S(D(`M-16,58 L0,86 L16,58Z`), esc(c, .2), 9);
    S(rr(-w, -62, w * 2, 124, 58), c, 11, () => { R(-300, 14, 600, 80, rgba(esc(c, .5), .35)); F(rr(-w + 18, -50, w * 2 - 36, 34, 18), rgba('#fff', .42)); if (v >= 10) { const q = ((G.t * .6 + (o.seed || 0)) % 1.6) * 420 - 300; F(poly([[q, -70], [q + 40, -70], [q - 20, 70], [q - 60, 70]]), rgba('#fff', .55)); } });
    estrela(-w + 58, 0, 40, v === 0 ? '#c9ccd2' : '#fff', 7, o.sr || 0);
    T(tx, 34, 8, 104, '#fff', { lw: 16 });
    if (v === 0) L('M88,-58 L74,-34 L92,-12 L78,8', 6, rgba(INK, .8)), L('M-70,60 L-58,40 L-74,26', 6, rgba(INK, .8));
  }, s * (o.sx ?? 1), s, o.r || 0, o.a ?? 1);
}
// ---------- personagem ----------
/** o: {x,y,s,dir,ch,exp,pose...}. Vista 'f' (frontal) ou 's' (lateral ¾, anda para +x; dir=-1 espelha) */
export function boneco(o) {
  const c = G.c, ch = o.ch, t = o.t ?? G.t, sd = o.seed || 0, x = expr(o.exp), v = o.v || 'f';
  const resp = sin(t * 2.3 + sd * 2) * 3, kid = ch.kid;
  const s = o.s * (kid ? .74 : 1) * (ch.hero ? .97 : 1), dir = o.dir || 1;
  const p = { t, seed: sd, turn: o.turn ?? (v === 's' ? .85 : 0), look: o.look || [0, 0], blink: o.blink, fala: o.fala, falaK: o.falaK, noHap: o.noHap };
  let topoX = 0, topoY = 0;
  c.save(); c.translate(o.x, o.y); c.scale(s * dir, s); if (o.rot) c.rotate(o.rot); if (o.sq) c.scale(1 / Math.sqrt(o.sq), o.sq);
  c.translate(-530, -1437);
  let hip = [530, 1085], bob = o.bob || 0, lean = o.lean || 0, up = o.up || 0;
  const pes = {};
  if (v === 's') {
    const L1 = o.modo === 'pedalar' ? 158 : 150, L2 = o.modo === 'pedalar' ? 154 : 146, ph = o.fase ?? 0, run = o.run || 0, S0 = lerp(330, 560, run), d = lerp(.6, .42, run);
    if (o.modo === 'pedalar') { } else if (o.modo === 'parado') { bob += 6; pes.N = { x: 560, y: 1381, a: 0 }; pes.F = { x: 500, y: 1381, a: 0 }; }
    else {
      const alt = run ? Math.abs(sin(ph * TAU + .5)) * 26 * run : (1 - cos(ph * TAU * 2)) * 6; bob += 13 - alt + run * 18;
      for (const [n, of] of [['N', 0], ['F', .5]]) { const f = ((ph + of) % 1 + 1) % 1; if (f < d) { const k = f / d, px = S0 * d * (.5 - k); let a = 0, y = 1381; if (k < .12) a = -.3 * (1 - k / .12); if (k > .74) { const g = (k - .74) / .26; a = .5 * g; y -= 26 * g; } pes[n] = { x: 530 + px, y, a }; } else { const k = (f - d) / (1 - d), q = sm2(k); pes[n] = { x: 530 + S0 * d * (-.5 + q), y: 1381 - 26 * (1 - k) - sin(k * PI) * lerp(44, 120, run), a: lerp(.5 + run * .5, -.3, q) }; } }
    }
    if (o.modo === 'pedalar') for (const n of ['N', 'F']) { const a = o.ped + (n === 'F' ? PI : 0); pes[n] = { x: 530 + 78 + cos(a) * 46, y: 1085 + 238 + sin(a) * 46 - 54, a: .12 + .14 * sin(a) }; }
    const legF = n => { const f = pes[n], r = ikPerna({ x: hip[0] + (n === 'N' ? 4 : -4), y: hip[1] + bob - up }, { x: f.x, y: f.y - 16 - up * (o.modo ? 0 : 1) }, L1, L2, 1); const an = [r.tornozelo.x, r.tornozelo.y]; if (n === 'F') c.save(); perna(ch, [hip[0] + (n === 'N' ? 4 : -4), hip[1] + bob - up], [r.joelho.x, r.joelho.y], an, true); sapatoS(an[0], an[1] + 16, f.a, ch.sho); if (n === 'F') { c.restore(); } };
    o._pes = pes;
    c.save(); legF('F'); c.restore(); if (o.meio) em(530, 1085, o.meio);
    // tronco
    const rotT = () => { c.translate(hip[0], hip[1] + bob - up); c.rotate(lean); c.translate(-hip[0], -hip[1]); };
    const inv = (X, Y) => { const a = -lean, q = X - hip[0], w = Y - (hip[1] + bob - up); return [hip[0] + q * cos(a) - w * sin(a), hip[1] + q * sin(a) + w * cos(a)]; };
    const sw = o.modo ? 0 : sin(ph * TAU) * lerp(30, 62, run), A = 150, B = 146;
    const arm = (n) => { const sh = [n === 'N' ? 520 : 566, 806]; let el, ha; const tg = n === 'N' ? o.mN : o.mF; if (tg) { const h = inv(tg[0], tg[1]); const r = ik2Lado({ x: sh[0], y: sh[1] }, { x: h[0], y: h[1] }, A, B, -1); el = [r.meio.x, r.meio.y]; ha = [r.fim.x, r.fim.y]; if (el[1] < sh[1] - 40 && !o.cotUp) { const r2 = ik2Lado({ x: sh[0], y: sh[1] }, { x: h[0], y: h[1] }, A, B, 1); el = [r2.meio.x, r2.meio.y]; } } else { const ang = (n === 'N' ? o.aN ?? (cos(ph * TAU + PI) * lerp(30, 58, run)) : o.aF ?? (cos(ph * TAU) * lerp(30, 58, run))) * PI / 180, b = ang + (n === 'N' ? o.bN ?? lerp(16, 80, run) : o.bF ?? lerp(16, 80, run)) * PI / 180; el = [sh[0] + sin(ang) * A, sh[1] + cos(ang) * A]; ha = [el[0] + sin(b) * B, el[1] + cos(b) * B]; } return [sh, el, ha]; };
    c.save(); rotT(); let q = arm('F'); braco(ch, ...q, { pol: 0 }); if (o.objF) em(q[2][0], q[2][1], o.objF); if (ch.bag && o.bag !== 0) mochila(ch, 's'); c.restore();
    if (ch.top.t === 'dress' || ch.bot.t === 'skirt') { legF('N'); }
    c.save(); rotT(); if (ch.hair === 'longo') { c.save(); cabT(c, o, resp); cabeloTras(ch); c.restore(); } if (ch.bot.t === 'skirt') S(SAIA, ch.bot.c, LW); tronco(ch, 's'); if (ch.bag && o.bag !== 0) L('M470,744 C440,830 440,930 470,1010', 30, INK), L('M470,744 C440,830 440,930 470,1010', 18, '#33343c'); c.restore();
    if (o.perto) em(530, 1085, o.perto); if (!(ch.top.t === 'dress' || ch.bot.t === 'skirt')) legF('N'), c.save(), rotT(), S(D('M408,1030 L668,1030 L668,1072 C600,1094 470,1094 408,1074Z'), ch.top.c, 0), L('M408,1074 C470,1094 600,1094 668,1070', LW), c.restore();
    c.save(); rotT(); c.save(); cabT(c, o, resp); if (ch.hair !== 'longo') cabeloTras(ch); cabeca(ch, x, p); if (o.naCabeca) o.naCabeca(c); c.restore(); q = arm('N'); if (o.objNb) em(q[2][0], q[2][1], o.objNb); braco(ch, ...q, { lado: -1 }); if (o.objN) em(q[2][0], q[2][1], o.objN); c.restore();
    topoX = lean * 1000 * .5; topoY = bob - up;
  } else {
    const g = ch.gordo || 1, sit = o.sentado;
    // pernas frontais; stepL/stepR = altura do pé (marcha no lugar)
    const pf = (sdg) => { const X = sdg < 0 ? 432 : 606, st = (sdg < 0 ? o.pL : o.pR) || 0, ab = (o.abre || 0) * sdg; const a = [X, 1078 + bob - up], d = [X - 6 * -sdg + ab, 1352 - st - (o.pulo ? up : 0)], b = [(a[0] + d[0]) / 2 + sdg * (st * .22), (a[1] + d[1]) / 2]; perna(ch, a, b, d, false); sapatoF(d[0] + sdg * -2 + (sdg < 0 ? -12 : 14), d[1] + 85, ch.sho, 0, ch.sand, SK[ch.sk]); };
    if (!sit) { pf(-1); pf(1); }
    if (!sit && ch.bot.t !== 'none' && ch.top.t !== 'dress') { em(0, bob - up, () => S(D('M364,1040 H692 L680,1120 H560 L520,1132 L480,1120 H366Z'), ch.bot.t === 'skirt' ? ch.bot.c : ch.bot.c, 0)); }
    if (ch.bot.t === 'skirt') em(0, bob - up, () => S(SAIA, ch.bot.c, LW, () => L('M430,1090 L410,1230 M530,1090 V1236 M630,1090 L650,1230', 6, rgba(INK, .35))));
    c.translate(530, 1085 + bob - up); c.rotate(lean); c.translate(-530, -1085);
    if (ch.hair === 'longo' || ch.hair === 'cacheado') { c.save(); cabT(c, o, resp); cabeloTras(ch); c.restore(); }
    if (ch.bag && o.bag !== 0) mochila(ch, 'f');
    const br = (sdg) => { const a = ((sdg < 0 ? o.aL : o.aR) ?? 17 + resp * .4) * PI / 180, b = a + ((sdg < 0 ? o.bL : o.bR) ?? 5) * PI / 180, k = (sdg < 0 ? o.eL : o.eR) || 1, sh = [530 + sdg * 128 * g, 794 + resp], el = [sh[0] + sdg * sin(a) * 150 * k, sh[1] + cos(a) * 150 * k], ha = [el[0] + sdg * sin(b) * 146 * k, el[1] + cos(b) * 146 * k]; return [sh, el, ha]; };
    const BL = br(-1), BR = br(1), fr = (q, sdg) => { const z = sdg < 0 ? o.zL : o.zR; return z ?? ((q[2][0] - 530) * sdg < 215 || q[2][1] < 760); };
    const pb = (q, sdg) => { const ob = sdg < 0 ? o.objL : o.objR, obB = sdg < 0 ? o.objLb : o.objRb; if (obB) em(q[2][0], q[2][1], obB); braco(ch, ...q, { lado: sdg }); if (ob) em(q[2][0], q[2][1], ob); };
    if (!fr(BL, -1)) pb(BL, -1); if (!fr(BR, 1)) pb(BR, 1);
    em(530, 0, () => em(-530, 0, () => tronco(ch, 'f')), g, 1);
    if (ch.bag && o.bag !== 0) for (const m of [-1, 1]) { const q = `M${530 + m * 78},738 C${530 + m * 112},820 ${530 + m * 116},900 ${530 + m * 118},980`; L(q, 34); L(q, 20, '#33343c'); }
    if (o.noPeito) o.noPeito(c);
    c.save(); cabT(c, o, resp); if (ch.hair !== 'longo' && ch.hair !== 'cacheado') cabeloTras(ch); cabeca(ch, x, p); if (o.naCabeca) o.naCabeca(c); c.restore();
    if (fr(BL, -1)) pb(BL, -1); if (fr(BR, 1)) pb(BR, 1);
    topoX = lean * 1000; topoY = bob - up;
  }
  c.restore();
  if (o.nota != null) { const topo = ch.hat === 'cartola' ? -20 : ch.hair === 'coque' ? 20 : ch.hair === 'cacheado' ? 80 : 70; const hY = o.y - (1437 - topo) * s + topoY * s, k = o.notaK ?? 1; if (k > .01) selo(o.x + (topoX * 1.05 + (v === 's' ? 40 : 6) + (o.tilt || 0) * 560) * s * dir, hY - 118 * o.s - sin(t * 2.1 + sd * 1.7) * 13 * o.s, o.s * 1.02 * k * (o.notaS || 1), o.nota, { r: sin(t * 1.6 + sd) * .05, seed: sd, ...(o.selo || {}) }); }
}
const sm2 = k => k * k * (3 - 2 * k);
function cabT(c, o, resp) { c.translate(530, 705 + resp * .7); c.rotate((o.tilt || 0) + noise((o.t ?? G.t) * .7, o.seed || 0) * .012); if (o.hs) c.scale(o.hs, o.hs); c.translate(-530, -705 + (o.hy || 0)); }
function mochila(ch, v) { if (v === 's') { S(rr(196, 720, 236, 270, 26), '#d02b30', LW, () => { R(196, 900, 260, 100, rgba(INK, .2)); R(196, 720, 260, 34, rgba('#fff', .25)); }); L([[200, 790], [428, 790]], 8); S(ell(300, 870, 44), '#fff', 8); L('M280,870 l14,16 l28,-32', 13, '#d02b30'); } else { S(rr(346, 700, 376, 300, 30), '#b7242a', LW, () => R(346, 700, 376, 40, rgba('#fff', .2))); } }
/** Sombra projetada: silhueta do personagem achatada no chão */
const off = createCanvas(420, 420);
export function sombra(o, k = .32, inc = .55, a = .3) {
  const m = G.c, oc = off.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 420, 420); G.c = oc; const es = 380 / 1500; boneco({ ...o, x: 210, y: 400, s: es, nota: null, noShadow: 1 }); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-in'; oc.fillStyle = '#1c0f2e'; oc.fillRect(0, 0, 420, 420); oc.globalCompositeOperation = 'source-over'; G.c = m;
  const f = o.s / es; m.save(); m.globalAlpha *= a; m.translate(o.x, o.y - 8 * o.s * 10 * .1); m.transform(1, 0, -inc, k, 0, 0); m.scale(f, -f * -1); m.translate(-210, -400); m.drawImage(off, 0, 0); m.restore();
  F(ell(o.x, o.y - 4, 215 * o.s * (o.ch.kid ? .74 : 1), 34 * o.s), rgba('#1c0f2e', .34));
}
export const P2 = (o, k, i, a) => { sombra(o, k, i, a); boneco(o); };
