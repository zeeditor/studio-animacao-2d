// Conjuntos reutilizáveis de cena
import * as l from './lib.js'; import * as p from './props.js'; import { boneco, sombra, P2, FIG, EL, selo } from './rig.js';
const { G, F, S, L, D, T, R4: R, em, rr, ell, poly, gl, gr, rgba, esc, cla, mix, lerp, cl, sin, cos, PI, TAU, INK, rnd, cam, e, seg, back } = l;
export const passo = (ch, s, run = 0) => l.lerp(330, 560, run) * s * (ch.kid ? .74 : 1) * (ch.hero ? .97 : 1);
/** caminhante com pés travados: posição e fase derivam da mesma distância */
export function anda(ch, x0, y, s, v, t, o = {}) { const d = v * t, dir = v < 0 ? -1 : 1, q = { x: x0 + d, y, s, ch, v: 's', dir, fase: Math.abs(d) / passo(ch, s, o.run || 0) + (o.f0 || 0), ...o }; if (o.sh !== 0) P2(q, .26, .5, .24); else boneco(q); return q; }
export function ciclista(x, y, s, dist, o = {}) { const rot = dist / (137 * s), ped = rot * .5; const q = { x, y, s: s / .97, ch: FIG.entregador, v: 's', modo: 'pedalar', ped, lean: o.lean ?? .16, bob: sin(ped * 2) * 3, ...o }; q.mN = q.mN || [530 + 188, 1085 - 62]; q.mF = q.mF || [530 + 196, 1085 - 68]; q.meio = () => { p.pedal(ped, 1); p.bici(rot, ped, { velha: 1, torta: o.torta ?? 1 }); }; q.perto = () => p.pedal(ped, 0); F(ell(x + 80 * s, y, 330 * s, 26 * s), rgba('#140c20', .38)); boneco(q); }
export const LOJAS = [{ n: 'PADARIA', t: '#d8433a' }, { n: 'CAFÉ', t: '#2c8a57', c: '#3b4d3f' }, { n: 'MODA', t: '#8a4bb0', c: '#5a3560', nc: '#6a3590' }, { n: 'LIVROS', t: '#2f6fc4', c: '#33466e', nc: '#28529c' }, { n: 'FLORES', t: '#ef7a9a', c: '#5c4636', nc: '#c22a62' }, { n: 'MERCADO', t: '#ef9a1f', c: '#6b4a2a' }];
/** quadra de prédios variados. base y, escala s, x inicial */
export function quadra(x, y, s, n, sd = 1, o = {}) { em(x, y, () => { let X = 0; for (let i = 0; i < n; i++) { const w = 250 + Math.floor(rnd(sd + i * 3) * 130), h = 470 + rnd(sd + i * 5) * 380; const loja = (i + sd) % 3 !== 2 || o.loja ? LOJAS[(i * 5 + sd) % 6] : null; p.predio(X, 0, w, h, { sd: sd * 10 + i, st: (i * 3 + sd) % 4, loja, noite: o.noite }); if (o.cor) F(rr(X - 14, -h - 30, w + 28, h + 30), o.cor); X += w + 10; } }, s); }
export function centro(t, c, o = {}) { // c = câmera; cidade diurna completa até a rua
  const G0 = o.y0 ?? 1150; cam(c, .06, () => { if (o.noite) { p.ceu('#0d1238', '#27306e', '#6a4a8a'); p.estrelas(t); p.lua(820, 330, 70); } else if (o.por) { p.ceu('#5a4aa8', '#f08a6a', '#ffd48a'); p.sol(760, 760, 90, '#ffd070'); } else { p.ceu('#3aa9ec', '#9adcf6', '#e6f7f4'); p.sol(820, 260, 74); } });
  cam(c, .14, () => p.nuvens(t, 6, { y: 120, h: 460, sd: o.sd || 0, ...(o.noite ? { c: '#3a4080', s: '#20265a', a: .6 } : o.por ? { c: '#ffd0b0', s: '#d8788a', a: .9 } : {}) }));
  cam(c, .3, () => { p.skyline(G0 - 40, o.noite ? '#1c2458' : o.por ? '#a8688f' : '#8fc3dd', 3, 760, o.noite); }); cam(c, .45, () => p.skyline(G0, o.noite ? '#262f6c' : o.por ? '#8a527f' : '#74a9cc', 8, 520, o.noite));
  if (!o.noite) cam(c, .5, () => p.aves(t, -100 + (o.sd || 0) * 40, 420, 5, '#33506e'));
  cam(c, .7, () => { R(-2500, G0, 6000, 1600, o.noite ? '#4a4a78' : o.por ? '#c98a78' : '#cbc5bd'); quadra(-560 + (o.dx || 0), G0, o.s || 1.25, 6, o.sd || 1, { noite: o.noite }); });
}
/** avenida em perspectiva: pp(X,Z,Y) → tela */
export const PV = { x: 540, hy: 640, gy: 1500 };
export const pp = (X, Z, Y = 0) => { const k = 1 / (1 + Z); return [PV.x + X * k, PV.hy + (PV.gy - PV.hy - Y) * k, k]; };
export function avenida(t, o = {}) {
  const q = (a, b, c, d) => poly([a, b, c, d]); const far = 9;
  p.ceu(...(o.ceu || ['#3aa9ec', '#a6e0f6', '#f4f3dc'])); p.sol(770, 250, 66); p.nuvens(t, 5, { y: 60, h: 300, sd: 3 }); p.montanhas(PV.hy + 20, '#8cc0b8', 170, 2); p.skyline(PV.hy + 30, '#8fbfd6', 5, 190);
  R(-600, PV.hy + 10, 2400, 1600, '#7fb56a');
  S(q(pp(-900, -.45), pp(-900, far), pp(900, far), pp(900, -.45)), '#cfc8be', 5); S(q(pp(-520, -.45), pp(-520, far), pp(520, far), pp(520, -.45)), '#585d6e', 5);
  F(q(pp(-500, -.45), pp(-500, far), pp(-420, far), pp(-420, -.45)), rgba('#fff', .05)); for (let i = 0; i < 26; i++) { const z = -.4 + i * .42 + 0; F(q(pp(-12, z), pp(-12, z + .2), pp(12, z + .2), pp(12, z)), '#f7d95a'); } for (const s of [-1, 1]) { F(q(pp(s * 490, -.45), pp(s * 490, far), pp(s * 478, far), pp(s * 478, -.45)), '#eee6d2'); for (let i = 0; i < 16; i++) L([pp(s * 520, -.4 + i * .3), pp(s * 900, -.4 + i * .3)], 3, rgba(INK, .22)); }
  l.graos(120, PV.hy + 120, 840, 900, 90, rgba('#fff', .06), 3, 7);
  for (const s of [-1, 1]) for (let i = 6; i >= 0; i--) {
    const z0 = .25 + i * 1.0, z1 = z0 + .94, h = 900 + rnd(i * 3 + s * 7) * 700, c = ['#e8a25c', '#d9705a', '#7fb6c9', '#e9cf7c', '#a9b98a', '#c593ad', '#ddb99a'][(i * 2 + (s > 0 ? 3 : 0)) % 7], X = s * 900, cf = mix(s > 0 ? esc(c, .2) : cla(c, .1), '#bfe0ee', Math.min(.5, i * .09));
    const a = pp(X, z0), b = pp(X, z1), a2 = pp(X, z0, h), b2 = pp(X, z1, h), ex = pp(X + s * 900, z0), ex2 = pp(X + s * 900, z0, h); S(poly([a, ex, ex2, a2]), mix(c, '#fff', .12), 6); S(poly([a, b, b2, a2]), cf, 6); const lw = Math.max(2, 5 * a[2]);
    for (let j = 0; j < 4; j++) for (let f = 1; f < Math.floor(h / 230); f++) { const u0 = z0 + .1 + j * .21, u1 = u0 + .13, y0 = 90 + f * 220, y1 = y0 + 130; S(poly([pp(X, u0, y0), pp(X, u1, y0), pp(X, u1, y1), pp(X, u0, y1)]), '#86c8e8', lw); }
    S(poly([pp(X, z0 + .08, 30), pp(X, z0 + .6, 30), pp(X, z0 + .6, 190), pp(X, z0 + .08, 190)]), '#a9dcf0', lw); S(poly([pp(X, z0 + .68, 0), pp(X, z0 + .84, 0), pp(X, z0 + .84, 210), pp(X, z0 + .68, 210)]), '#8a4f2c', lw); S(poly([pp(X, z0 + .02, 250), pp(X, z1 - .02, 250), pp(X - s * 130, z1 - .02, 200), pp(X - s * 130, z0 + .02, 200)]), i % 2 ? '#d8433a' : '#2c8a57', lw);
    if (i < 6) { const m = pp(s * 610, z0 + .5); p.arvore(m[0], m[1], .62 * m[2], t + i, '#4fae3c'); const n = pp(s * 545, z0 + .02); p.luminaria(n[0], n[1], .8 * n[2], 0, -s); }
  }
}
/** rua transversal em primeiro plano com faixas de pedestre */
export function cruzamento(y, h = 330) { R(-900, y, 2900, h, gl(y, y + h, '#4f5464', '#646a7c')); L([[-900, y], [180, y]], 5); L([[900, y], [2000, y]], 5); l.graos(-100, y, 1280, h, 60, rgba('#fff', .06), 5, 6); for (let x = -300; x < 1500; x += 200) S(poly([[x, y + h * .5], [x + 110, y + h * .5], [x + 104, y + h * .5 + 14], [x - 8, y + h * .5 + 14]]), '#f7d95a', 0); for (let i = 0; i < 9; i++) { const x = 196 + i * 78; F(poly([[x, y - 74], [x + 44, y - 74], [x + 44 + (i - 4) * 5, y - 8], [x + (i - 4) * 5, y - 8]]), rgba('#f8f4e6', .92)); } }
export const filma = (ch, x, y, s, t, i, o = {}) => ({ x, y, s, ch, seed: i, aR: 66 + sin(t * 1.4 + i) * 3, bR: 88, zR: 1, objR: () => em(0, -52, () => p.celCostas(92, 158, ['#3a3f52', '#c23a62', '#2c7a8a', '#6a4bb0'][i % 4]), 1, 1, -.05), turn: .2, look: [.5, .1], exp: 'feliz', ...o });
/** quarto/ambiente interno genérico */
export function sala(y, par, piso, o = {}) { R(-900, -900, 2900, y + 900, gl(0, y, esc(par, .12), par)); if (o.listra) for (let x = -900; x < 2000; x += 120) R(x, -900, 60, y + 900, rgba(esc(par, .4), .10)); S(rr(-900, y - 34, 2900, 34), cla(par, .35), 5); R(-900, y, 2900, 1500, gl(y, y + 700, esc(piso, .18), piso)); L([[-900, y], [2000, y]], 6); for (let i = 0; i < 9; i++) { const yy = y + 14 + i * i * 9 + i * 16; L([[-900, yy], [2000, yy]], 3, rgba(INK, .16)); for (let x = -900 + (i % 2) * 160; x < 2000; x += 320) L([[x, yy], [x + (x - 540) * .06, yy + 30 + i * 18]], 3, rgba(INK, .16)); } }
export function multidao(y, s, t, n, sd = 0, o = {}) { const ks = ['xadrez', 'moca', 'jovem', 'floral', 'rapaz', 'mulher', 'idoso', 'executivo', 'senhoraP', 'madame', 'catador', 'professora']; for (let i = 0; i < n; i++) { const ch = EL[ks[(i * 5 + sd) % 12]]; const q = { x: (o.x0 ?? -40) + i * (o.dx || 150), y: y + (i % 2) * 14, s, ch, seed: i + sd, t, exp: 'feliz', up: Math.abs(sin(t * 5 + i * 1.7)) * (o.pulo ?? 14), pulo: 1, ...(o.pose ? o.pose(i) : {}) }; boneco(q); } }
export { l, p, boneco, sombra, P2, FIG, EL, selo };
