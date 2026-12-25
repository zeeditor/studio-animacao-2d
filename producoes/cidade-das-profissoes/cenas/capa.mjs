// Capa 1080×1920: node capa.mjs saida.png  (texto e rosto dentro do recorte central 3:4 da grade do perfil)
import fs from 'node:fs'; import * as B from './base2.mjs'; import * as V from './env.mjs'; import { mk, drawChar, vivo } from './char.mjs';
const { S, R, O, L, G, A, clip, p2, poly, tx, glow, grade, INK, W, H, rg, lg, elp } = B;
const cv = B.createCanvas(W, H), c = cv.getContext('2d'), T = 2, HY = 2110, Z = 1.1;
const esq = poly([[-20, -20], [600, -20], [480, 1940], [-20, 1940]]), dir = poly([[600, -20], [1100, -20], [1100, 1940], [480, 1940]]);
const heroi = (o, p) => drawChar(c, mk('hero', o), { ...vivo(T, 3), tilt: 0, hy: 0, blink: 0, x: 540, y: HY, s: Z, yaw: 0, look: [0, 0], semSombra: 1, ...p });
// lado do destino imposto
clip(c, esq, () => {
  V.ceu(c, 'capa1', '#2c3560', '#6d6f9c', '#a58aa0'); V.nuvens(c, T, 5, 420, 4, '#8f93b8', '#6f7299');
  G(c, () => V.favela(c, 'capa1', 1420, { seed: 3 }), 0, 60, 1); V.fachada(c, -60, 1720, 620, 470, { seed: 5, col: '#e07a4c', tij: 1, teto: 'telha', itens: [['j', 60, 330, 120, 100, 1]] }); V.terra(c, 1700, -100, 700); grade(c, '#5a62a0', .62);
  V.chuva(c, T, 170, .55); glow(c, 330, 1050, 560, '#ff9a4a', .42);
  G(c, () => { L(c, [[0, 420], [0, -470]], INK, 46); L(c, [[0, 420], [0, -470]], '#c98a4f', 26); S(c, p2('M-70 -470L70 -470L104 -640L-104 -640Z'), '#f0cb5a', 11); for (const x of [-52, -18, 18, 52]) L(c, [[x, -490], [x * 1.35, -622]], '#b98f2a', 7); }, 142, 1560, 1, -.05);
  heroi('coletor', { expr: 'triste', hL: [-352, -520], hR: [150, -420] });
  G(c, () => { S(c, p2('M0 -34C26 4 24 34 0 34C-24 34-26 4 0 -34Z'), '#7fd0ff', 8); c.fillStyle = '#fff'; c.fill(elp(-7, 12, 5, 9)); }, 372, 1196, 1.15);
});
// lado do sonho
clip(c, dir, () => {
  V.ceu(c, 'capa2', '#1fa8ee', '#8fe0fb', '#fff2c0'); V.nuvens(c, T, 33, 420, 5); V.sol(c, 960, 740, 84, '#ffe26a', T);
  V.predio(c, 470, 1720, 760, 640, { seed: 5, col: '#eaf5fa', varanda: 0, topo: 1 }); R(c, 846, 1108, 150, 118, '#fff', 14, 8); L(c, [[921, 1132], [921, 1202]], '#e23c3c', 26); L(c, [[886, 1167], [956, 1167]], '#e23c3c', 26); V.calcada(c, 1716, 240, 400, 1200, '#e6ddd0'); V.raios(c, 1000, 700, '#fff2c0', .16, 6, T, .5); glow(c, 760, 1050, 620, '#fff0b0', .55);
  V.confete(c, T, 60, 4, 620, 1900);
  heroi('medico', { expr: 'riso', hR: [330, -560], hL: [-150, -420], propR: g => V.livro(g, 0, -80, '#d8433c', 1, 2.3, .1) });
});
// divisória luminosa
glow(c, 540, 1000, 900, '#ffffff', .12); L(c, [[600, -20], [480, 1940]], INK, 30); L(c, [[600, -20], [480, 1940]], '#fff6d0', 15);
// etiquetas
const etq = (s, x, y, col, r) => G(c, () => { R(c, -190, -66, 380, 132, INK, 24, 0); R(c, -182, -66, 364, 122, col, 20, 9); tx(c, s, 0, 4, 88, '#fff', { lw: 14 }); }, x, y, 1, r);
etq('DESTINO', 262, 1590, '#d8332f', -.05); etq('SONHO', 818, 1590, '#23a457', .05);
// título
c.fillStyle = lg(c, 0, 0, 0, 760, 'rgba(12,8,30,.5)', 'rgba(12,8,30,.36)', 'rgba(12,8,30,0)'); c.fillRect(0, 0, W, 760);
const tit = (s, y, z, col) => { tx(c, s, 540, y + 10, z, '#000', { lw: 40, ink: 'rgba(0,0,0,.45)', maxW: 960 }); tx(c, s, 540, y, z, col, { lw: 32, ink: '#120a14', maxW: 960 }); };
tit('SUA PROFISSÃO', 400, 190, '#fff'); tit('ESCOLHIDA AO NASCER', 578, 150, '#ffd93b');
V.moldura(c); fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
