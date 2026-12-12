// Cenas 5–17: emprego/aluguel/assalto, desigualdade, interior (cidade histórica, cachoeira, fazenda), saúde e emprego,
// mineração, tragédias, seca, 853 municípios, represas, culinária e chamada final.
import { P, f, lerp, clamp, rng, closedPath, openPath, fs } from './util.js';
import { MUNDO, PXM, K_RIG, W, H, kf, kfP, ease, prog, osc, tw, PAL, bocaFalando, piscar, ator, caminhada, poseBase } from './nucleo.js';
import { PROTAGONISTA, estilo, setLuz } from './personagem.js';
import * as A from './arte.js';
import * as B from './arte2.js';
import { camada, use, chao, linhaChao, juntas, tela, atorMundo, balao, pop, ceu, C4, VO, quarto, PED1, PED2 } from './cenas1.js';
import * as D from './detalhes.js';
const { sh, rc, rr, ln, pl, OL } = A;
const M = PXM;

const LADRAO = estilo(PROTAGONISTA, { nome: 'ladrao', pele: '#c98a5a', peleS: '#a56a40', cabelo: { tipo: 'curto', cor: '#1d1612', corS: '#0d0a08', corL: '#3a2c22' },
  olhos: { iris: '#4a3020', irisS: '#2a1a10', irisL: '#6a4a30', grande: .78, palpebra: .5 }, roupa: { tipo: 'moletom', cor: '#3a3d48', corS: '#262830', corL: '#4a4e5c', cordao: '#9aa0aa' },
  chapeu: 'bone', boneCor: '#2b2b30', calca: { cor: '#2b2f3a', corS: '#1b1e26' } });
const MULHER = estilo(PROTAGONISTA, { nome: 'mulher', pele: '#a8693f', peleS: '#85502d', blush: '#d77a62', altura: .95, cabelo: { tipo: 'cacheado', cor: '#2a1a12', corS: '#160d08', corL: '#4a3326' },
  olhos: { iris: '#5a3a22', irisS: '#3a2414', irisL: '#8a6040', grande: .86, palpebra: .36 }, roupa: { tipo: 'vestido', cor: '#e8a23a', corS: '#b97c22', corL: '#e8a23a', estampa: '#fff1c8' }, sapato: 'simples', tenis: { cor: '#8a5a3a', corS: '#5e3a22', sola: '#3a2414' } });
const FAZENDEIRO = estilo(PROTAGONISTA, { nome: 'fazendeiro', pele: '#d9a072', peleS: '#b37a50', cabelo: { tipo: 'calvo', cor: '#8a8a90', corS: '#5e5e66', corL: '#b0b0b6' }, chapeu: 'palha', bigode: '#7a7a80',
  olhos: { iris: '#4a7a3a', irisS: '#2f5a26', irisL: '#7aaa5a', grande: .8, palpebra: .45 }, roupa: { tipo: 'camisa', cor: '#c94a3a', corS: '#9a3428', corL: '#f4efe4' }, calca: { cor: '#3a5a8a', corS: '#28406a' }, sapato: 'simples', tenis: { cor: '#5e3a22', corS: '#3a2414', sola: '#2a1a10' } });
const SENHOR = estilo(PROTAGONISTA, { nome: 'senhor', pele: '#8a5a3b', peleS: '#6a4228', cabelo: { tipo: 'calvo', cor: '#e0e0e4', corS: '#a0a0a8', corL: '#fff' }, barba: '#e8e8ec', altura: .96,
  olhos: { iris: '#3a2414', irisS: '#1a0e08', irisL: '#6a4a30', grande: .78, palpebra: .5 }, roupa: { tipo: 'camisa', cor: '#7fa8c9', corS: '#5a84a6', corL: '#f4efe4' }, calca: { cor: '#6a5a4a', corS: '#4a3e32' }, sapato: 'simples', tenis: { cor: '#3a2414', corS: '#2a1a10', sola: '#1a0e08' } });

const rot = (t, ini, fim, txt, cor = '#ffd23f', y = 300, tam = 70) => {
  const k = pop(t, ini) * (1 - prog(t, fim - .25, fim));
  if (k <= 0) return '';
  const w = txt.length * tam * .56 + 90;
  return `<g transform="translate(540 ${y}) scale(${fs(k)})"><rect x="${f(-w / 2)}" y="${f(-tam * .95)}" width="${f(w)}" height="${f(tam * 1.75)}" rx="${f(tam * .55)}" fill="${cor}" stroke="${OL}" stroke-width="9"/><text x="0" y="${f(tam * .33)}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${tam}" fill="${OL}">${txt}</text></g>`;
};
const passaros = (t, x, y, n = 4, k = 1) => { let s = ''; for (let i = 0; i < n; i++) { const px = x + ((t * 60 + i * 140) % 1400) * k, py = y + osc(t + i, 2, 30) + i * 30, a = osc(t * 3 + i, .4, 14); s += `<path d="M${f(px - 22 * k)} ${f(py)}q${f(11 * k)} ${f(-a * k)} ${f(22 * k)} 0q${f(11 * k)} ${f(-a * k)} ${f(22 * k)} 0" stroke="${OL}" stroke-width="${f(5 * k)}" fill="none" stroke-linecap="round"/>`; } return s; };

// ======================================================================================================
// C5 — emprego, aluguéis caros, assaltos (Belo Horizonte, rua do centro)
// ======================================================================================================
/** mandacaru (cacto do sertão), base em y = 0 */
function mandacaru(x, h) {
  const tronco = sh(`M${x - 60} 0L${x - 55} ${-h}Q${x} ${-h - 70} ${x + 55} ${-h}L${x + 60} 0Z`, '#5a8a48', { ow: 7 });
  const braco = (sx, y0, hh) => sh(`M${x + sx * 50} ${y0}L${x + sx * 170} ${y0}Q${x + sx * 230} ${y0} ${x + sx * 230} ${y0 - 60}L${x + sx * 230} ${y0 - hh}Q${x + sx * 180} ${y0 - hh - 60} ${x + sx * 130} ${y0 - hh}L${x + sx * 130} ${y0 - 60}L${x + sx * 50} ${y0 - 60}Z`, '#4f7f3f', { ow: 6 });
  let s = `<ellipse cx="${x}" cy="4" rx="160" ry="22" fill="#000" opacity=".2"/>` + braco(-1, -h * .45, h * .35) + braco(1, -h * .62, h * .3) + tronco;
  for (let i = -1; i <= 1; i++) s += ln(x + i * 25, -20, x + i * 25, -h + 20, '#3f6a32', 5, .6);
  return s;
}

const C5 = {
  id: 'c5', ini: tw('apesar'), fim: tw('desigualdade') - .3,
  estatico: () => {
    let fach = '';
    // fachada comercial (d = 2): prédio de escritórios com porta de vidro (2,4 m) e placa VAGAS; imobiliária
    fach += rc(-2200, -14 * M, 2900, 14 * M, '#e9eef2', { ow: 9 }) + rr(-2200 + 2900 * .78, -14 * M, 2900 * .22, 14 * M, '#b8c2cc', .6);
    for (let a = 0; a < 4; a++) for (let j = 0; j < 4; j++) fach += rc(-2050 + j * 700, -13.2 * M + a * 3 * M, 500, 1.8 * M, '#5a90c6', { ow: 5 });
    fach += rc(-1500, -2.6 * M, 1500, 2.6 * M, '#3b4a5c', { ow: 8 }) + rc(-1100, -2.4 * M, 700, 2.4 * M, '#9fd1ef', { ow: 6 }) + ln(-750, -2.4 * M, -750, 0, OL, 5);
    fach += rc(-1480, -3.4 * M, 1460, .7 * M, '#1f5fa8', { ow: 7 }) + `<text x="-750" y="${-3.4 * M + 150}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="150" fill="#fff">EMPRESA</text>`;
    // imobiliária ao lado
    fach += rc(700, -9 * M, 2600, 9 * M, '#f2c46a', { ow: 9 }) + rr(700 + 2600 * .8, -9 * M, 520, 9 * M, '#c99a44', .55);
    for (let a = 0; a < 2; a++) for (let j = 0; j < 3; j++) fach += rc(900 + j * 800, -8 * M + a * 3 * M, 600, 1.6 * M, '#4f86bd', { ow: 5 }) + rc(860 + j * 800, -8 * M + a * 3 * M + 1.6 * M, 680, .18 * M, '#fff', { ow: 4 });
    fach += rc(900, -2.6 * M, 2200, 2.6 * M, '#5a4a3c', { ow: 8 }) + rc(1100, -2.3 * M, 1000, 2.3 * M, '#9fd1ef', { ow: 6 });
    return { c5_fach: fach };
  },
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tEmp = tw('emprego,'), tAlu = tw('alugueis'), tAss = tw('assaltos');
    const cam = { x: kf(t, [[t0, -330], [tEmp + .4, -260], [tAlu - .5, -220], [tAlu, 20, 'power2.inOut'], [tAss - .3, 40], [tAss + .2, -60, 'power2.inOut'], [this.fim + .4, -80]]),
      y: kf(t, [[t0, -330], [this.fim + .4, -320]]), z: kf(t, [[t0, 1.5], [tAlu - .5, 1.6], [tAlu, 1.55], [tAss, 1.6], [this.fim + .4, 1.75]]), rot: kf(t, [[tAss - .1, 0], [tAss + .05, -1.2, 'power2.out'], [tAss + .4, 0, 'power2.inOut']]) };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/>` + camada(cam, 110, use('c4_predios'));
    s += chao(cam, 110, 2, '#b8b3a6') + camada(cam, 2, use('c5_fach'));
    s += chao(cam, 2, -11.5, '#d6cfc2') + D.ladrilhos(cam, 2, -11, 1.2, .8, '#aea494', 3, .55) + D.pisoTatil(cam, 1.0) + D.manchas(cam, -9000, 9000, 1.9, -3, 51, 70, ['#a39a8a', '#8f8676', '#c9c1b2'], 50, .35);
    s += D.bueiro(cam, -900, 1.6) + camada(cam, 1.7, D.lixeira(-1500) + D.vaso(1900, 170, '#b8643a', '#4f9a3c', 52));
    { const pp = this._pedC ||= caminhada({ x0: 6200, t0: t0 + .3, n: 22, frente: -1, periodo: .52, comprimento: 230 }); const sp = pp.estado(t);
      s += atorMundo(cam, PED2, poseBase({ ...sp, head: { turn: sp.turn * .8, face: { open: 1, blink: piscar(t, 57), gx: -.4, boca: 'fechada' } } }), 0, 1.45); }
    // placa VAGAS (cavalete, d = 0,9) e placa ALUGA-SE com preço subindo
    const kV = 1 - prog(t, tAlu, tAlu + .2);
    let pl1 = `<g transform="translate(800 0)">` + sh(`M-1400 0L-1250 ${-1.3 * M}L-1050 ${-1.3 * M}L-900 0`, 'none', { ow: 14 }) + rc(-1450, -2.0 * M, 600, 1.0 * M, '#fff8e0', { ow: 8, rx: 16 }) +
      `<text x="-1150" y="${-2.0 * M + 120}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="100" fill="#1f8a4a">VAGAS</text><text x="-1150" y="${-2.0 * M + 215}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="62" fill="${OL}">abertas ✓</text></g>`;
    s += camada(cam, 0.9, pl1);
    const preco = Math.round(kf(t, [[tAlu - .2, 1500], [tAlu + 1.0, 3900, 'power3.in']]) / 50) * 50;
    const qA = tela(cam, 150, -2.35 * M, 2);
    s += `<g transform="translate(${f(qA.x)} ${f(qA.y)}) scale(${fs(cam.z * MUNDO.p(2) * 1.25)}) rotate(-3)"><rect x="-300" y="-150" width="600" height="300" rx="20" fill="#e8403a" stroke="${OL}" stroke-width="10"/><text x="0" y="-55" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="76" fill="#fff">ALUGA-SE</text><rect x="-250" y="-20" width="500" height="130" rx="16" fill="#fff"/><text x="0" y="82" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="92" fill="${preco > 3000 ? '#d6352b' : OL}">R$ ${preco.toLocaleString('pt-BR')}</text></g>`;
    // ladrão: passa atrás (d = 1,2) apressado, encara o celular do protagonista e segue — tensão sem violência explícita
    const andaL = this._andaL ||= caminhada({ x0: 6200, t0: tAss - 1.6, n: 9, frente: -1, periodo: 0.36, comprimento: 270 });
    if (t > tAss - 1.7) {
      const stL = andaL.estado(t);
      const lad = poseBase({ ...stL, head: { turn: -0.6 + prog(t, tAss - .3, tAss) * 1.0, face: { open: .8, blink: piscar(t, 31), gx: .6, gy: .3, browL: -.3, browR: -.3, browAng: -.5, boca: 'fechada' } } });
      s += atorMundo(cam, LADRAO, lad, 0, 1.2);
    }
    // protagonista: pose de confiança (emprego) → susto com o aluguel → esconde o celular no assalto
    const sAlu = prog(t, tAlu + .1, tAlu + .4), sAss = prog(t, tAss - .1, tAss + .25);
    const vira = kf(t, [[t0, -.25], [tAlu - .4, -.25], [tAlu + .1, .35, 'power2.inOut'], [tAss - .2, .35], [tAss + .1, .55]]);
    const celular = `<g transform="translate(16 -40) rotate(-10)"><rect x="-30" y="-56" width="60" height="112" rx="12" fill="#2b2b30" stroke="${OL}" stroke-width="7"/><rect x="-22" y="-46" width="44" height="88" rx="6" fill="#62c7f0"/></g>`;
    const pz = poseBase({
      hipX: -300, hipDy: osc(t, 3, 3) + sAss * 20, lean: -sAss * .05,
      legs: { modo: 'parado', abre: 10 },
      head: { turn: vira, tilt: osc(t, 1.9, .03) - sAlu * .06, dx: osc(t, 1.2, 2),
        face: { open: 1 + sAlu * .3 - sAss * .1, blink: piscar(t, 17), gx: lerp(-.3, .6, prog(t, tAlu - .4, tAlu)) - sAss * .9, gy: -.2 - sAlu * .2, browL: .2 + sAlu * .7, browR: .2 + sAlu * .7, browAng: sAss * .6,
          boca: t < tAlu ? 'sorriso' : (t < tAss - .1 ? (Math.abs(t - tAlu - .5) < .5 ? 'susto' : 'O') : 'triste') } },
      armR: { alvo: kfP(t, [[t0, P(30, 272)], [tEmp - .3, P(30, 272)], [tEmp, P(150, 40), 'back.out(1.6)'], [tAlu - .3, P(150, 40)], [tAlu + .1, P(60, -60), 'back.out'], [tAss - .3, P(60, -60)], [tAss, P(-10, 90), 'power3.out']]),
        mao: t < tAlu - .3 ? 'joia' : (t < tAss - .3 ? 'aberta' : 'segura'), cotovelo: 1, prop: t > tAss - .25 ? celular : '' },
      armL: { alvo: kfP(t, [[t0, P(-30, 272)], [tAlu, P(-30, 272)], [tAlu + .2, P(-60, -70), 'back.out'], [tAss - .3, P(-60, -70)], [tAss, P(10, 80), 'power3.out']]), mao: t > tAss - .1 ? 'aberta' : (t > tAlu ? 'aberta' : 'relax'), cotovelo: -1 },
    });
    s += atorMundo(cam, PROTAGONISTA, pz, 0, 0);
    if (t > tAss) { const q = tela(cam, pz.hipX * K_RIG + 150, -2.05 * M, 0); s += `<g transform="translate(${f(q.x)} ${f(q.y)}) scale(${fs(pop(t, tAss) * 1.3)})"><path d="M-14 -90L14 -90L8 10L-8 10Z" fill="#e8403a" stroke="${OL}" stroke-width="7"/><circle cx="0" cy="40" r="14" fill="#e8403a" stroke="${OL}" stroke-width="7"/></g>`; }
    // sem rótulos: as placas VAGAS/ALUGA-SE e o ladrão passando já dizem oportunidades/aluguéis/assaltos
    return s;
  },
};

// ======================================================================================================
// C6 — desigualdade social: condomínios de luxo × aglomerado na encosta
// ======================================================================================================
const C6 = {
  id: 'c6', ini: tw('desigualdade') - .3, fim: tw('ja'),
  estatico: () => {
    let lux = '';
    const pal = [{ cor: '#f4f6f8', corS: '#c4ccd4', topo: '#5a6470', vidro: '#2f6fa8', caixa: 1, terreo: '#2a3440' }, { cor: '#d8e4ec', corS: '#a8b8c6', topo: '#4a5462', vidro: '#2a5a8a', terreo: '#2a3440' }];
    let x = -11000; for (let i = 0; i < 3; i++) { const w = 10 * M; lux += A.predio(x, w, 18 + i * 4, pal[i % 2], 90 + i, { luzes: .35 }); x += w + 2.5 * M; }
    lux += rc(-11000, -1.2 * M, 37 * M, 1.2 * M, '#e9e2d4', { ow: 8 }) + rc(-8000, -1.0 * M, 8 * M, .7 * M, '#4fc3e8', { ow: 6 });
    for (let i = 0; i < 6; i++) lux += A.arvore(-10800 + i * 2000, 6 * M, 120 + i, { cor: '#3f8f3a', corS: '#2c6a28', corL: '#6fbf4a' });
    return { c6_lux: lux, c6_morro: B.encosta(-2000, 26000, 0, 46 * M, 8) };
  },
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, fim = this.fim;
    const cam = { x: kf(t, [[t0, -600], [fim + .4, 600, 'power1.inOut']]), y: kf(t, [[t0, -2300], [fim + .4, -2200]]), z: kf(t, [[t0, .3], [fim + .4, .33]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuTarde)"/>` + `<circle cx="760" cy="520" r="420" fill="url(#solG)"/>`;
    s += camada(cam, 1500, use('c4_serra')) + chao(cam, 1500, 60, '#7a9a62');
    s += camada(cam, 70, use('c6_morro'));
    s += camada(cam, 40, use('c6_lux'));
    s += chao(cam, 40, -11.5, '#8f8a80') + chao(cam, 22, 10, '#4a4d55') + D.linhaChao2(cam, 16, '#f2c94c', 30) + chao(cam, 10, -11.5, '#cfc6b6') + D.ladrilhos(cam, 10, -11, 2, 1.5, '#a89f8f', 3, .5) + D.manchas(cam, -30000, 30000, 9, -4, 61, 80, ['#a39a8a', '#8f8676'], 120, .3);
    s += camada(cam, 9, Array.from({ length: 9 }, (_, i) => A.arvore(-24000 + i * 6000, 6 * M, 600 + i)).join('') + D.capim(-30000, 30000, 62, 40, 160));
    s += D.quadChao(cam, -30000, 30000, 10, -11.5, '#3a2a40', 'opacity=".12"');   // sombra longa das torres ao entardecer
    s += chao(cam, -4.6, -11.5, '#7d9e52') + D.quadChao(cam, -30000, 30000, -4.6, -4.9, '#b9b1a2') + D.manchas(cam, -9000, 9000, -5, -11, 66, 90, ['#6a8a3c', '#94b866', '#5a7a32'], 160, .55);
    s += camada(cam, -4, D.capim(-9000, 9000, 64, 70, 260, ['#6a8a3c', '#4f7a2e', '#8aa84f']) + D.flores(-8000, 8000, 65, 16));
    s += camada(cam, -8, D.capim(-5000, 5000, 67, 40, 320, ['#5a7a32', '#3f6a2a', '#7a9a42']) + D.flores(-4000, 4000, 68, 10) + D.pedra(-1400, 900, 380, '#9a8f80', 6) + D.pedra(1500, 700, 260, '#8d8478', 7));
    // muro divisor entre os dois mundos
    s += camada(cam, 30, rc(-1400, -3 * M, 7 * M, 3 * M, '#cfc6b6', { ow: 8 }) + rc(-1400, -3.6 * M, 7 * M, .6 * M, '#8a8f96', { ow: 6 }) + Array.from({ length: 24 }, (_, i) => ln(-1350 + i * 86, -3.6 * M, -1350 + i * 86, -4.6 * M, '#5a5f66', 8)).join(''));
    // balança da desigualdade
    const k = pop(t, t0 + .25), inc = kf(t, [[t0, 0], [t0 + .9, -14, 'elastic.out(1,.5)']]);
    s += `<g transform="translate(540 1120) scale(${fs(k * 1.05)})"><rect x="-12" y="-20" width="24" height="250" fill="#c8a24a" stroke="${OL}" stroke-width="8"/><g transform="rotate(${f(inc)})"><rect x="-300" y="-36" width="600" height="22" rx="10" fill="#c8a24a" stroke="${OL}" stroke-width="8"/>` +
      `<g transform="translate(-280 ${f(-14)}) rotate(${f(-inc)})"><path d="M0 0L-70 110L70 110Z" fill="none" stroke="${OL}" stroke-width="5"/><path d="M-90 110Q0 160 90 110Z" fill="#e9d38a" stroke="${OL}" stroke-width="8"/><text x="0" y="96" text-anchor="middle" font-size="70">💰</text></g>` +
      `<g transform="translate(280 ${f(-14)}) rotate(${f(-inc)})"><path d="M0 0L-70 110L70 110Z" fill="none" stroke="${OL}" stroke-width="5"/><path d="M-90 110Q0 160 90 110Z" fill="#e9d38a" stroke="${OL}" stroke-width="8"/><text x="0" y="98" text-anchor="middle" font-size="52">🪙</text></g></g>` +
      `<circle cx="0" cy="-20" r="26" fill="#c8a24a" stroke="${OL}" stroke-width="8"/><path d="M-120 230L120 230L90 200L-90 200Z" fill="#c8a24a" stroke="${OL}" stroke-width="8"/></g>`;
    s += rot(t, t0 + .2, fim + .3, 'desigualdade social', '#fff', 300, 70);
    return s;
  },
};

// ======================================================================================================
// C7 — "Já no interior ... cidades históricas": ladeira de pedra, casario colonial, igreja barroca
// ======================================================================================================
const C7 = {
  id: 'c7', ini: tw('ja'), fim: tw('cachoeiras,', 1) - .12,
  medidas: [{ nome: 'porta casa colonial', altura: 2.3, d: 2.2, ref: [2.1, 2.4] }, { nome: 'casa colonial térrea (parede)', altura: 3.6, d: 2.2, ref: [3.0, 4.0] }, { nome: 'sobrado colonial', altura: 6.4, d: 2.2, ref: [6.0, 7.5] }],
  estatico: () => {
    let c = ''; let x = -9000; const cores = [['#f4efe4', '#2f6fb5'], ['#f2d16b', '#2f8a52'], ['#f4efe4', '#a8402a'], ['#cfe6f5', '#2f6fb5'], ['#f4efe4', '#3b8a6a'], ['#f2b9a0', '#2f6fb5']];
    for (let i = 0; i < 12; i++) { const w = (5 + (i % 3)) * M, [cor, mol] = cores[i % cores.length]; c += A.casaColonial(x, w, M, { sobrado: i % 3 === 1, cor, moldura: mol, seed: i + 3 }); x += w + .15 * M; }
    // lampiões coloniais
    let lp = ''; for (let i = -4; i < 6; i++) { const lx = i * 9 * M; lp += rc(lx - 20, -3.6 * M, 40, 3.6 * M, '#2b2b30', { ow: 5 }) + `<path d="M${lx - 70} ${-3.6 * M}L${lx + 70} ${-3.6 * M}L${lx + 50} ${-4.3 * M}L${lx - 50} ${-4.3 * M}Z" fill="#ffe7a3" stroke="${OL}" stroke-width="7"/><path d="M${lx - 80} ${-4.3 * M}L${lx} ${-4.6 * M}L${lx + 80} ${-4.3 * M}Z" fill="#2b2b30" stroke="${OL}" stroke-width="6"/>`; }
    let vs = ''; for (let i = -6; i < 8; i++) { const vx = i * 4.3 * M + 1.3 * M; vs += i % 3 === 0 ? D.banco(vx, '#3f6b8a') : D.vaso(vx, 150 + (i % 2) * 40, ['#b8643a', '#3f78c4', '#d9a23a'][(i + 9) % 3], '#4f9a3c', 70 + i); vs += D.flores(vx + 260, vx + 700, 90 + i, 3); }
    return { c7_vasos: vs, c7_casas: c, c7_igreja: A.igreja(0, M, 1) + A.arvore(-4200, 7 * M, 44) + A.arvore(4300, 6 * M, 45), c7_lamp: lp, c7_morros: A.serra(-2e5, 2e5, 0, 60000, 77, ['#79a85e', '#5a8a48', '#9ac878']) };
  },
  quadro(t) {
    setLuz(-12, -8);
    const t0 = this.ini, tHist = tw('cidades'), fim = this.fim;
    const anda = this._anda ||= caminhada({ x0: -2800, t0: t0 + .1, n: 10, frente: 1, periodo: .52, comprimento: 250 });
    const st = anda.estado(t), xA = st.hipX * K_RIG;
    const cam = { x: lerp(xA + 100, 0, ease('power2.inOut')(prog(t, tHist - .6, tHist + .6))), y: kf(t, [[t0, -250], [tHist - .6, -250], [tHist + .6, -1250, 'power2.inOut'], [fim + .4, -1300]]),
      z: kf(t, [[t0, 1.35], [tHist - .6, 1.35], [tHist + .6, .62, 'power2.inOut'], [fim + .4, .6]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/>` + `<circle cx="180" cy="320" r="360" fill="url(#solG)"/>`;
    for (let i = 0; i < 3; i++) { const q = tela(cam, -20000 + i * 18000 + t * 400, -26000, 300); s += A.nuvem(q.x, q.y, 300 * Math.max(.6, cam.z)); }
    s += D.passaros(t - this.ini, -200, 380, 4, .8, 50, 7) + camada(cam, 600, use('c7_morros')) + chao(cam, 600, 30, '#86b56a');
    s += camada(cam, 30, use('c7_igreja')) + chao(cam, 30, 2.2, 'url(#paralelepipedo)');
    s += chao(cam, 30, 2.2, '#4a3a2a', undefined, undefined, 'opacity=".12"');
    s += camada(cam, 2.2, use('c7_casas'));
    s += chao(cam, 2.2, -11.5, 'url(#paralelepipedo)') + juntas(cam, 2.2, -6, 1.2, '#6f675d', 2, .35) + D.manchas(cam, -20000, 20000, 2.1, -4, 71, 70, ['#6f675d', '#9a8f80', '#5e7a3a'], 40, .35);
    s += camada(cam, 2.0, use('c7_vasos'));
    s += passaros(t, 100, 360, 4, .9);
    const pz = poseBase({ ...st, head: { turn: lerp(.5, .2, prog(t, tHist - .8, tHist)), tilt: -prog(t, tHist - .8, tHist) * .1, dx: -st.hipDy * .1,
      face: { open: 1 + prog(t, tHist - .8, tHist) * .2, blink: piscar(t, 41), gx: .5, gy: -prog(t, tHist - .8, tHist) * .8, browL: .3, browR: .3, boca: t > tHist - .5 ? 'sorriso' : 'fechada' } } });
    s += atorMundo(cam, PROTAGONISTA, pz, 0, 0);
    s += camada(cam, -1.2, use('c7_lamp'));
    s += rot(t, t0 + .15, tHist - .2, 'interior', '#bdf0c9', 300) + rot(t, tHist, fim + .3, 'cidades históricas', '#fff', 300);
    return s;
  },
};

// ======================================================================================================
// C8 — cachoeiras
// ======================================================================================================
const C8 = {
  id: 'c8', ini: tw('cachoeiras,', 1) - .12, fim: tw('fazendas') - .08,
  quadro(t) {
    setLuz(-12, -8);
    const t0 = this.ini;
    const cam = { x: 0, y: kf(t, [[t0, -640], [this.fim + .4, -580]]), z: kf(t, [[t0, .6], [this.fim + .4, .66]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/>`;
    s += camada(cam, 60, B.cachoeira(t, 0, 7 * M, 34 * M) + A.arvore(-8000, 9 * M, 3) + A.arvore(8200, 10 * M, 6) + A.arvore(-5600, 7 * M, 7) + A.arvore(6000, 6 * M, 9));
    s += chao(cam, 60, 6, 'url(#agua)');
    for (let i = 0; i < 6; i++) s += linhaChao(cam, 8 + i * 8, '#bfeaff', 20, -3000 + osc(t + i, 2, 400), 3000 + osc(t + i, 2, 400), .5, '120 200');
    s += D.aguaViva(cam, t, 58, 6.5, 81, 50) + D.particulas(t, 82, 40, { x0: 300, x1: 800, y0: 500, y1: 1150, cor: '#ffffff', r: 9, vy: -30, vx: 4, op: .45 });
    s += chao(cam, 6, -11.5, '#8f7f62') + D.manchas(cam, -12000, 12000, 6, -6, 83, 140, ['#6f6250', '#a69878', '#5e7a3a', '#7a9a3c'], 70, .45);
    s += camada(cam, 5.5, D.pedra(-1800, 900, 420, '#8d8a84', 1) + D.pedra(1500, 1100, 520, '#7f7c77', 2) + D.pedra(2600, 600, 260, '#94918a', 3) + D.capim(-3000, 3600, 84, 26, 120));
    s += camada(cam, 6, A.arbusto(-2200, 2400, 1500, 3, '#4c9440') + A.arbusto(2600, 2600, 1300, 6, '#3f8a38') + sh('M-1500 0Q-1300 -500 -700 -380Q-300 -420 -200 0Z', '#a2978a'));
    // protagonista de costas? → de frente, mãos para o alto, comemorando a vista
    const pz = poseBase({ hipDy: osc(t, 1.2, 4), head: { turn: .1, tilt: osc(t, 1.5, .04), face: { open: 1.15, blink: piscar(t, 51), gy: -.3, browL: .6, browR: .6, boca: 'sorriso' } },
      armL: { alvo: P(-170, -140), mao: 'aberta' }, armR: { alvo: P(170, -150), mao: 'aberta', cotovelo: 1 } });
    s += atorMundo(cam, PROTAGONISTA, pz, .3, 1);
    s += camada(cam, -1.5, D.pedra(-560, 380, 200, '#86837d', 4) + D.capim(-760, -330, 85, 7, 130) + D.flores(-700, -380, 86, 4) + D.pedra(600, 420, 230, '#7a776f', 5) + D.capim(430, 800, 87, 8, 140));
    s += D.raios(t, 980, -60, 32, 5, 2000, '#fff7d6', .05);
    s += rot(t, t0 + .1, this.fim + .3, 'cachoeiras', '#cfeeff', 300);
    return s;
  },
};

// ======================================================================================================
// C9 — fazendas e rotina tranquila: varanda da casa de fazenda, rede, vacas no pasto, pôr do sol
// ======================================================================================================
const C9 = {
  id: 'c9', ini: tw('fazendas') - .08, fim: tw('mas'),
  medidas: [{ nome: 'porta casa de fazenda', altura: 2.1, d: 4, ref: 2.1 }, { nome: 'parede casa de fazenda', altura: 3.2, d: 4, ref: [3.0, 4.0] }, { nome: 'cerca', altura: 1.3, d: 9, ref: [1.0, 1.6] }],
  estatico: () => ({
    c9_casa: B.casaTerrea(-1800, 8, { cor: '#f6f0e2', corS: '#d8ccb4', telhado: '#b8552f', porta: '#2f6fb5', janelas: 2, seed: 4 }) + A.arvore(1300, 7 * M, 71, { cor: '#d9a83a', corS: '#b37f22', corL: '#f2cf5a' }),
    c9_pasto: A.cerca(-12000, 12000, 1.3 * M) + A.serra(-3e5, 3e5, -0, 40000, 12, ['#8fbf62', '#6f9f4a', '#a8d478']).replace('<clipPath', '<g transform="translate(0 -1200)"><clipPath') + '</g>',
  }),
  quadro(t) {
    setLuz(-14, -6);
    const t0 = this.ini, tTranq = tw('tranquila.');
    const cam = { x: kf(t, [[t0, 1500], [tw('uma', 2) - .55, 900], [tw('uma', 2) + .7, -20, 'power2.inOut'], [this.fim + .4, -60]]), y: kf(t, [[t0, -900], [tw('uma', 2) - .55, -800], [tw('uma', 2) + .7, -380, 'power2.inOut'], [this.fim + .4, -360]]), z: kf(t, [[t0, .55], [tw('uma', 2) - .55, .62], [tw('uma', 2) + .7, 1.3, 'power2.inOut'], [this.fim + .4, 1.38]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuTarde)"/><circle cx="${f(820 - (t - t0) * 6)}" cy="${f(700 + (t - t0) * 10)}" r="160" fill="#fff0b0"/><circle cx="${f(820 - (t - t0) * 6)}" cy="${f(700 + (t - t0) * 10)}" r="420" fill="url(#solG)"/>`;
    s += camada(cam, 300, A.serra(-1e5, 1e5, 0, 20000, 61, ['#7a8fb0', '#62789a', '#8fa3c0']));
    s += chao(cam, 300, 9, '#a6cc6a');
    s += camada(cam, 18, A.vaca(-2400 + Math.sin(t * .3) * 80, M, 2, 1, .6 + osc(t, 3, .3)) + A.vaca(1600, M, 5, -1, 0) + A.vaca(4200, M, 8, 1, .8) + A.arvore(-5200, 8 * M, 72));
    s += camada(cam, 9, use('c9_pasto'));
    s += chao(cam, 9, 4, '#b9d47a') + camada(cam, 8.5, D.capim(-12000, 12000, 91, 60, 140) + D.flores(-12000, 12000, 92, 30));
    s += camada(cam, 4, use('c9_casa')) + chao(cam, 4, -11.5, '#c9a46a') + D.manchas(cam, -12000, 12000, 3.9, -5, 93, 120, ['#b08a52', '#d9b97a', '#8a9a4a'], 60, .45);
    s += camada(cam, 3.9, D.capim(-6000, 6000, 94, 30, 110) + D.vaso(-2300, 170, '#b8643a', '#4f9a3c', 95) + D.vaso(3200, 140, '#3f78c4', '#4f9a3c', 96));
    // varanda: protagonista numa cadeira de balanço, olhos fechados, xícara de café na mão (balanço suave)
    const bal = osc(t, 2.2, 1), piv = tela(cam, -.6 * M, 0, .6), kk = K_RIG * cam.z * MUNDO.p(.6);
    const cadeira = (k) => `<g transform="translate(${f(piv.x)} ${f(piv.y)}) rotate(${f(bal * 4)}) scale(${fs(k)})">` +
      `<path d="M-260 10Q0 60 260 10" stroke="${OL}" stroke-width="30" fill="none"/><path d="M-260 10Q0 60 260 10" stroke="#8a5a32" stroke-width="16" fill="none"/>` +
      rc(-190, -470, 40, 480, '#8a5a32', { ow: 8 }) + rc(150, -470, 40, 480, '#8a5a32', { ow: 8 }) + rc(-200, -470, 400, 50, '#a06a3c', { ow: 8 }) + rc(-190, -1000, 380, 540, '#a06a3c', { ow: 9, rx: 30 }) +
      Array.from({ length: 5 }, (_, i) => ln(-150 + i * 75, -960, -150 + i * 75, -500, '#7a4a26', 8)).join('') + `</g>`;
    s += cadeira(kk);
    const pzC = poseBase({ hipDy: 175, head: { turn: .1, tilt: -.06 + bal * .03, face: { open: 0, blink: 1, browL: .25, browR: .25, boca: 'sorriso' } },
      armL: { alvo: P(-90, 170), mao: 'relax' }, armR: { alvo: P(60, 60), mao: 'segura', cotovelo: 1, prop: `<g transform="translate(14 -16)">${sh('M-30 -40L30 -40L26 30Q0 40 -26 30Z', '#f5f2ea')}</g>` }, legs: { modo: 'parado', abre: 8 } });
    s += `<g transform="rotate(${f(bal * 4)} ${f(piv.x)} ${f(piv.y)})">${ator(PROTAGONISTA, pzC, piv.x, piv.y - 40 * kk, kk, { sombra: false })}</g>`;
    const qx = tela(cam, -.5 * M + 30, -1.25 * M, .6);
    for (let i = 0; i < 2; i++) { const u = ((t * .5 + i / 2) % 1); s += `<ellipse cx="${f(qx.x + 30 + osc(t + i, 1.4, 8))}" cy="${f(qx.y - u * 120)}" rx="${f(14 + u * 16)}" ry="${f(18 + u * 18)}" fill="url(#vapor)" opacity="${f((1 - u) * .8)}"/>`; }
    const b = tela(cam, .4 * M, -2.2 * M, .6), a = b;
    // fazendeiro chega com o café ("rotina mais tranquila")
    const fz = poseBase({ turn: 0, hipDy: osc(t, 3, 3), head: { turn: -.3, face: { open: .9, blink: piscar(t, 61), gx: -.6, boca: 'sorriso' } }, armR: { alvo: kfP(t, [[t0, P(80, 140)], [tTranq - .5, P(80, 140)], [tTranq, P(-60, 40), 'back.out(1.4)']]), mao: 'segura', cotovelo: 1, prop: `<g transform="translate(10 -10)">${sh('M-30 -40L30 -40L26 30Q0 40 -26 30Z', '#f5f2ea')}</g>` } });
    s += atorMundo(cam, FAZENDEIRO, fz, 0.95, 1.4);
    s += passaros(t, 80, 500, 3, .8);
    s += rot(t, t0 + .1, tw('uma', 2) - .1, 'fazendas', '#ffe2a6', 300) + rot(t, tw('uma', 2), this.fim + .3, 'rotina tranquila', '#fff', 300);
    // "Zzz"
    if (t > tTranq) for (let i = 0; i < 3; i++) { const u = ((t - tTranq) * .7 + i / 3) % 1; s += `<text x="${f(b.x - 60 + u * 80)}" y="${f(a.y - 40 - u * 160)}" font-family="Fredoka" font-weight="700" font-size="${f(80 + u * 50)}" fill="#fff" stroke="${OL}" stroke-width="6" paint-order="stroke" opacity="${f(1 - u)}">z</text>`; }
    return s;
  },
};

// ======================================================================================================
// C10 — emprego e atendimento médico especializado são desafios em cidades pequenas
// ======================================================================================================
const C10 = {
  id: 'c10', ini: tw('mas'), fim: tw('minas', 2),
  medidas: [{ nome: 'porta do posto de saúde', altura: 2.1, d: 1.8, ref: 2.1 }, { nome: 'parede do posto (casa térrea)', altura: 3.4, d: 1.8, ref: [3.0, 4.0] }, { nome: 'loja fechada (casa térrea)', altura: 3.2, d: 1.8, ref: [3.0, 4.0] }],
  razoes: [{ nome: 'protagonista ÷ porta (mesmo plano)', a: 1.75, b: 2.1, esperado: .83 }],
  estatico: () => {
    const placaPosto = rc(-300 + 0, -3.25 * M, 9 * M * .6, .7 * M, '#fff', { ow: 7 }) + `<text x="${-300 + 9 * M * .3}" y="${-3.25 * M + 150}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="140" fill="#2f8a52">✚ POSTO DE SAÚDE</text>`;
    let s = B.casaTerrea(-300, 9, { cor: '#e8f2ec', corS: '#b8cfc2', telhado: '#5a8a6a', porta: '#2f8a52', parede: 3.4, janelas: 2, placa: placaPosto, seed: 9 });
    s += B.casaTerrea(-4600, 3.6, { cor: '#f2b9a0', corS: '#c98f78', telhado: '#a8402a', porta: '#6a5a4a', parede: 3.2, janelas: 0, seed: 10 }) +
      `<g transform="translate(${-4600 + 0.22 * 3.6 * M} ${-1.6 * M}) rotate(-8)"><rect x="-20" y="-60" width="330" height="120" rx="12" fill="#e8403a" stroke="${OL}" stroke-width="7"/><text x="145" y="25" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="70" fill="#fff">FECHADO</text></g>`;
    s += B.casaTerrea(2700, 5, { cor: '#f6e7a8', corS: '#d1bd76', telhado: '#c4623a', porta: '#8a4a2a', janelas: 1, seed: 11 });
    // mural de vagas vazio
    s += rc(-2700, -2.9 * M, 1300, 1.3 * M, '#8a5a32', { ow: 8 }) + rc(-2640, -2.84 * M, 1180, 1.18 * M, '#d9b48a', { ow: 5 }) + `<text x="-2380" y="${-2.9 * M + 230}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="92" fill="${OL}">VAGAS:</text><text x="-1760" y="${-2.9 * M + 290}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="230" fill="#d6352b">0</text>` + ln(-2600, -1.6 * M, -2600, 0, OL, 14) + ln(-1500, -1.6 * M, -1500, 0, OL, 14);
    s += D.banco(-950, '#7a5a3a') + D.vaso(-1300, 150, '#b8643a', '#4f9a3c', 302) + D.capim(-2800, 2600, 303, 30, 110) + D.lixeira(2500, '#3f78c4');
    let fd = ''; let xx = -12000; for (let i = 0; i < 14; i++) { const w = 4 + (i % 3); fd += B.casaTerrea(xx, w, { cor: ['#f2d16b', '#cfe6f5', '#f2b9a0', '#e8f2ec', '#f6e7a8'][i % 5], corS: '#c9b98a', telhado: ['#c4623a', '#a8402a', '#b8552f'][i % 3], porta: '#6a5a4a', janelas: 1, seed: 40 + i }) + (i % 2 ? A.arvore(xx + w * M + .5 * M, 7 * M, 320 + i) : ''); xx += (w + 1.2) * M; }
    return { c10_fundo: fd, c10_rua: s, c10_morro: A.serra(-1e5, 1e5, 0, 14000, 91, ['#8fbf62', '#6f9f4a', '#a8d478']) };
  },
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tEmp = tw('emprego', 2), tMed = tw('atendimento'), tDes = tw('desafio.');
    const anda = this._anda ||= caminhada({ x0: -2400, t0: t0 + .1, n: 12, frente: 1, periodo: .52, comprimento: 280 });
    const st = anda.estado(t);
    const xA = st.hipX * K_RIG;
    const cam = { x: xA + kf(t, [[t0, -150], [tMed, 150], [this.fim + .4, 220]]), y: kf(t, [[t0, -400], [this.fim + .4, -380]]), z: kf(t, [[t0, 1.05], [tMed, 1.1], [tDes, 1.25], [this.fim + .4, 1.3]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/>` + camada(cam, 300, use('c10_morro')) + chao(cam, 300, 1.8, '#c7b48a');
    s += camada(cam, 9, use('c10_fundo')) + chao(cam, 9, 1.8, '#cdbf9c') + D.manchas(cam, -12000, 12000, 8.5, 2, 304, 60, ['#b8a77f', '#9a8a66'], 90, .4) + D.passaros(t - t0, -100, 420, 4, .8, 55, 9);
    s += camada(cam, 1.8, use('c10_rua')) + chao(cam, 1.8, -11.5, '#d8cdb4') + juntas(cam, 1.8, -6, 1.5, '#b8ab90', 3, .5) + D.ladrilhos(cam, 1.8, -11, 9, .9, '#b8ab90', 3, .45) + D.manchas(cam, -9000, 9000, 1.7, -4, 305, 80, ['#b8ab90', '#9a8f7a', '#8a9a4a'], 50, .4);
    // fila de pacientes esperando no banco (senhora, senhor, mãe com bebê)
    s += camada(cam, 1.2, rc(2.8 * M, -.48 * M, 4.6 * M, .14 * M, '#8a5a32', { ow: 6 }) + rc(2.9 * M, -.34 * M, .14 * M, .34 * M, '#5e3a22', { ow: 4 }) + rc(7.2 * M, -.34 * M, .14 * M, .34 * M, '#5e3a22', { ow: 4 }));
    const sentado = (e, xm, seed, olha) => atorMundo(cam, e, poseBase({ hipDy: 175 + osc(t + seed, 3, 3), head: { turn: olha, tilt: osc(t + seed, 2.5, .04), face: { open: .7, blink: piscar(t, seed), gx: olha, boca: 'triste', browAng: .4 } },
      armL: { alvo: P(-40, 200), mao: 'relax' }, armR: { alvo: P(40, 200), mao: 'relax' }, legs: { modo: 'parado', abre: 6 } }), xm, 1.2);
    s += sentado(VO, 3.6, 71, .3) + sentado(SENHOR, 5.0, 72, -.2) + sentado(MULHER, 6.4, 73, -.4);
    // relógio da espera
    const qr = tela(cam, 4.6 * M, -3.1 * M, 1.8);
    if (t > tMed) { const ang = (t - tMed) * 540; s += `<g transform="translate(${f(qr.x)} ${f(qr.y - 60)}) scale(${fs(pop(t, tMed + .3) * .9)})"><circle r="70" fill="#fff" stroke="${OL}" stroke-width="10"/><path d="M0 0L0 -46" stroke="${OL}" stroke-width="9" stroke-linecap="round" transform="rotate(${f(ang)})"/><path d="M0 0L30 0" stroke="#d6352b" stroke-width="9" stroke-linecap="round" transform="rotate(${f(ang / 12)})"/></g>`; }
    // aviso na porta
    const qa = tela(cam, 1.5 * M, -2.6 * M, 1.8);
    s += `<g transform="translate(${f(qa.x)} ${f(qa.y)}) scale(${fs(cam.z * MUNDO.p(1.8) * 1.6 * pop(t, tMed + .2))}) rotate(3)"><rect x="-170" y="-110" width="340" height="200" rx="10" fill="#fffbe8" stroke="${OL}" stroke-width="8"/><text x="0" y="-45" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="${OL}">Especialista?</text><text x="0" y="12" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="34" fill="#d6352b">só na cidade-polo</text><text x="0" y="62" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="44" fill="${OL}">🚌 200 km</text></g>`;
    const pz = poseBase({ ...st, head: { turn: lerp(.5, .15, prog(t, tDes - .6, tDes)), dx: -st.hipDy * .1, face: { open: 1, blink: piscar(t, 81), gx: t < tMed ? .2 : .6, gy: -.2, browL: .1, browR: .5, browAng: .5, boca: t > tDes - .3 ? 'triste' : 'fechada' } },
      ...(t > anda.tFim + .3 ? { armR: { alvo: P(60, -30), mao: 'relax', cotovelo: 1, maoRot: 40 } } : {}) });
    s += atorMundo(cam, PROTAGONISTA, pz, 0, 0);
    s += rot(t, tEmp - .1, tMed - .2, 'emprego?', '#ffd0c9', 300) + rot(t, tMed, this.fim + .3, 'médico especialista?', '#fff', 300);
    return s;
  },
};

// ======================================================================================================
// C11 — potência mineral: cava a céu aberto, caminhão fora-de-estrada; "porém" → consequências ambientais
// ======================================================================================================
const C11 = {
  id: 'c11', ini: tw('minas', 2), fim: tw('as'),
  medidas: [{ nome: 'caminhão fora-de-estrada', altura: 6.6, d: 8, ref: [5.5, 7.5] }],
  estatico: () => ({ c11_cava: B.cavaMina(-30000, 30000, 38 * M, 7) + Array.from({ length: 12 }, (_, i) => A.arvore(-30000 + i * 5200, 9 * M, 200 + i).replace(/<path /g, `<path transform="translate(0 ${-38 * M})" `).replace(/<circle /g, `<circle transform="translate(0 ${-38 * M})" `)).join('') + A.serra(-9e4, -24000, -30 * M, 20 * M, 5, ['#7a9a62', '#5a7a48', '#9ab87a']) + A.serra(24000, 9e4, -30 * M, 22 * M, 6, ['#7a9a62', '#5a7a48', '#9ab87a']) }),
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tPor = tw('porem,'), tAmb = tw('ambientais.');
    const cinza = prog(t, tPor - .1, tPor + .8);
    const cam = { x: kf(t, [[t0, -150], [this.fim + .4, 250]]), y: kf(t, [[t0, -380], [tPor, -330], [this.fim + .4, -280]]), z: kf(t, [[t0, .62], [tPor, .74], [this.fim + .4, .86]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/><rect width="${W}" height="${H}" fill="url(#ceuCinza)" opacity="${f(cinza * .85)}"/>`;
    s += camada(cam, 90, use('c11_cava')) + chao(cam, 90, 8, '#b8653a');
    // rio que fica barrento
    s += chao(cam, 60, 40, cinza > .5 ? 'url(#lama)' : 'url(#agua)', undefined, undefined, `opacity="${f(1)}"`);
    if (cinza > 0 && cinza < 1) s += chao(cam, 60, 40, 'url(#lama)', undefined, undefined, `opacity="${f(cinza)}"`);
    // pilhas de minério e esteira
    s += camada(cam, 22, sh('M-9000 0Q-6000 -3600 -3000 0Z', '#5e2a16') + sh('M5000 0Q8000 -4200 11000 0Z', '#6e3420'));
    // caminhão andando
    const xC = kf(t, [[t0, -6000], [this.fim + .4, 5200, 'none']]);
    s += camada(cam, 8, B.caminhaoMina(xC, 1));
    // poeira
    for (let i = 0; i < 10; i++) { const q = tela(cam, xC - 6 * M - i * 300 - (t * 200 % 300), -.5 * M - i * 60, 8); s += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f((40 + i * 14) * cam.z * 2)}" fill="#c48a5a" opacity="${f(.35 - i * .03 + cinza * .2)}"/>`; }
    s += chao(cam, 8, -11.5, '#a5512c') + D.manchas(cam, -20000, 20000, 7.5, -6, 111, 160, ['#8a3f20', '#c06a3c', '#6e3018'], 90, .45);
    for (const dd of [6.2, 5.6]) s += D.quadChao(cam, -20000, 20000, dd, dd - .25, '#6e3018', 'opacity=".35"');   // marcas de pneu do caminhão
    s += camada(cam, -1, D.pedra(-1050, 500, 220, '#8a4a2a', 11) + D.pedra(820, 600, 260, '#7a3e22', 12) + D.pedra(1900, 500, 200, '#94502e', 13) + D.pedra(-2200, 600, 240, '#7a3e22', 14) +
      [-600, 560].map((cx, i) => `<path d="M${cx - 90} 0L${cx} -320L${cx + 90} 0Z" fill="#f28a2c" stroke="${OL}" stroke-width="7"/><path d="M${cx - 55} -110L${cx + 55} -110L${cx + 40} -170L${cx - 40} -170Z" fill="#fff"/>`).join(''));
    const pz = poseBase({ hipDy: osc(t, 3, 3), head: { turn: -.2 + cinza * .1, tilt: osc(t, 2, .03), face: { open: 1.1 - cinza * .2, blink: piscar(t, 91), gx: -.5, gy: -.3, browL: .5 - cinza * .6, browR: .5 - cinza * .3, browAng: cinza * .6, boca: cinza > .5 ? 'triste' : 'O' } },
      armR: { alvo: kfP(t, [[t0, P(30, 272)], [t0 + .8, P(190, -60), 'back.out']]), mao: 'aponta', cotovelo: 1 }, armL: { alvo: cinza > .5 ? P(40, 40) : P(-30, 272), mao: cinza > .5 ? 'aberta' : 'relax' } });
    s += atorMundo(cam, { ...PROTAGONISTA, chapeu: 'bone', boneCor: '#f2b632' }, pz, .5, -3.2);          // posição fixa no mundo (antes acompanhava a câmera e deslizava)
    s += rot(t, t0 + .5, tPor - .1, 'potência mineral', '#ffd23f', 300) + rot(t, tPor + .2, this.fim + .3, 'impacto ambiental', '#cfd6dc', 300);
    // minério de ferro (ícone)
    return s;
  },
};

// ======================================================================================================
// C12 — tragédias de Mariana (2015) e Brumadinho (2019): vale coberto de lama, homenagem respeitosa
// ======================================================================================================
const C12 = {
  id: 'c12', ini: tw('as'), fim: tw('no', 4),
  estatico: () => {
    let r = '';
    // casas parcialmente soterradas
    for (let i = 0; i < 6; i++) { const x = -9000 + i * 3400, inc = (i % 2 ? 1 : -1) * (4 + i); r += `<g transform="translate(${x} ${(.6 + (i % 3) * .3) * M}) rotate(${inc})">${B.casaTerrea(0, 4 + (i % 2), { cor: '#cfc6b6', corS: '#a89f8f', telhado: '#7a5a48', porta: '#5a4a3c', janelas: 1, seed: 30 + i })}</g>`; }
    for (let i = 0; i < 7; i++) r += `<g transform="translate(${-10000 + i * 3200} 0) rotate(${(i % 2 ? 1 : -1) * 15})">${B.arvoreSeca(0, 6 * M, 30 + i)}</g>`;
    return { c12_ruinas: r };
  },
  quadro(t) {
    setLuz(-10, -9);
    const t0 = this.ini, tMar = tw('mariana'), tBru = tw('brumadinho'), tMarc = tw('marcas');
    const cam = { x: kf(t, [[t0, -150], [this.fim + .4, 150]]), y: kf(t, [[t0, -560], [this.fim + .4, -380]]), z: kf(t, [[t0, .75], [tMarc, 1.05], [this.fim + .4, 1.2]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuCinza)"/>`;
    s += camada(cam, 400, A.serra(-2e5, 2e5, 0, 40000, 8, ['#7d8a78', '#66725f', '#94a08a']));
    s += chao(cam, 400, 12, 'url(#lama)');
    s += camada(cam, 12, use('c12_ruinas'));
    s += chao(cam, 12, 3, '#8a5232') + chao(cam, 3, -11.5, '#6e4a32') + D.manchas(cam, -20000, 20000, 11, -6, 121, 160, ['#5a3a26', '#8a6040', '#4a3020'], 110, .5);
    s += camada(cam, 4, [-5200, -1800, 2400, 5600].map((cx, i) => `<g transform="rotate(${[-8, 6, -4, 10][i]} ${cx} 0)">${rc(cx - 500, -90, 1000, 70, '#8a6a4a', { ow: 6 })}${rc(cx - 300, -150, 700, 60, '#6e5038', { ow: 6 })}</g>`).join('') +
      `<ellipse cx="-3600" cy="-120" rx="160" ry="150" fill="#2b2b30" stroke="${OL}" stroke-width="8"/><ellipse cx="-3600" cy="-120" rx="70" ry="66" fill="#6e4a32"/>` + D.pedra(4200, 800, 300, '#7a5a42', 15));
    for (let i = 0; i < 6; i++) s += linhaChao(cam, 4 + i * 1.4, '#a8683f', 30, -20000 + osc(t + i, 3, 600), 20000, .5, '400 260');
    // cartões de memória
    const card = (x, y, k, lugar, ano) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${fs(k)})"><rect x="-230" y="-95" width="460" height="190" rx="26" fill="#f4f1ea" stroke="${OL}" stroke-width="9"/><text x="0" y="-12" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="76" fill="${OL}">${lugar}</text><text x="0" y="62" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="58" fill="#8a5232">${ano}</text></g>`;
    s += card(300, 380, pop(t, tMar - .05), 'Mariana', '2015') + card(780, 600, pop(t, tBru - .05), 'Brumadinho', '2019');
    // protagonista em silêncio, mão no peito; flores e laço de luto
    const tr = prog(t, tMarc - .6, tMarc);
    const pz = poseBase({ hipDy: osc(t, 3.4, 3) + 6, lean: .02, head: { turn: -.15, tilt: .12 * tr + .05, face: { open: .65, blink: piscar(t, 101), gx: -.3, gy: .5, browL: .5, browR: .5, browAng: .9, boca: 'triste' } },
      armR: { alvo: P(-60, 60), mao: 'aberta', cotovelo: 1 }, armL: { alvo: P(-20, 250), mao: 'segura', prop: `<g transform="translate(10 -10) rotate(-20)">${ln(0, 0, 0, -120, '#3a8a3a', 8)}<circle cx="0" cy="-130" r="22" fill="#fff4a8" stroke="${OL}" stroke-width="5"/><circle cx="-26" cy="-110" r="18" fill="#fff" stroke="${OL}" stroke-width="5"/><circle cx="24" cy="-112" r="18" fill="#fff" stroke="${OL}" stroke-width="5"/></g>` } });
    s += atorMundo(cam, PROTAGONISTA, pz, 0, -2);           // posição fixa no mundo
    // memorial: flores e vela acesa no chão, fixos no mundo ao lado do protagonista
    { const fl = Math.sin(t * 17) * .5 + Math.sin(t * 23) * .5;
      s += camada(cam, -2.3, D.flores(.75 * M, 1.6 * M, 125, 6, ['#ffffff', '#fff4a8', '#ffd0e0']) + rc(1.75 * M, -120, 50, 120, '#f4efe4', { ow: 5 }) +
        `<path d="M${1.75 * M + 25} -122Q${f(1.75 * M + 10 + fl * 4)} -160 ${1.75 * M + 25} -190Q${f(1.75 * M + 40 + fl * 4)} -160 ${1.75 * M + 25} -122Z" fill="#ffc94a" stroke="${OL}" stroke-width="3"/>` +
        `<circle cx="${1.75 * M + 25}" cy="-150" r="${f(70 + fl * 6)}" fill="url(#luzQuente)" opacity=".6"/>`); }
    return s;
  },
};

// ======================================================================================================
// C13 — norte de Minas: seca, solo rachado, caminhada pela água, caminhão-pipa e cisterna
// ======================================================================================================
const C13 = {
  id: 'c13', ini: tw('no', 4), fim: tw('uma', 4),
  medidas: [{ nome: 'casa de taipa (parede)', altura: 3.0, d: 10, ref: [3.0, 4.0] }],
  estatico: () => ({ c13_fundo: B.casaTerrea(-1500, 5, { cor: '#d9b48a', corS: '#b8905e', telhado: '#a8683f', porta: '#6a4a30', parede: 3.0, janelas: 1, seed: 13 }) + rc(2200, -2.4 * M, 2.4 * M, 2.4 * M, '#cfc6b6', { ow: 8, rx: 40 }) + `<text x="${2200 + 1.2 * M}" y="${-1.1 * M}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="100" fill="#3a7ec2">cisterna</text>` + B.arvoreSeca(-4200, 7 * M, 4) + B.arvoreSeca(5200, 6 * M, 8) }),
  quadro(t) {
    setLuz(-12, -10);
    const t0 = this.ini, tSeca = tw('seca'), tAgua = tw('agua.');
    const anda = this._anda ||= caminhada({ x0: 1500, t0: t0 + .1, n: 10, frente: -1, periodo: .6, comprimento: 220 });
    const stM = anda.estado(t);
    const cam = { x: kf(t, [[t0, -300], [this.fim + .4, -800]]), y: kf(t, [[t0, -700], [this.fim + .4, -420]]), z: kf(t, [[t0, .8], [tSeca, 1.0], [this.fim + .4, 1.2]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuSeco)"/><circle cx="820" cy="420" r="170" fill="#fff6cf"/><circle cx="820" cy="420" r="${f(520 + osc(t, 1.4, 30))}" fill="url(#solG)"/>`;
    s += camada(cam, 300, A.serra(-1e5, 1e5, 0, 12000, 17, ['#c9a46a', '#a8834a', '#d9b98a']));
    s += chao(cam, 300, 10, '#d8b47a') + camada(cam, 10, use('c13_fundo'));
    s += chao(cam, 10, -11.5, 'url(#rachado)') + D.manchas(cam, -20000, 20000, 9.5, -5, 131, 80, ['#b8905e', '#c9a46a', '#9a7a4a'], 90, .4);
    s += camada(cam, 6, mandacaru(-3600, 3.2 * M) + mandacaru(4300, 2.4 * M) + D.capim(-9000, 9000, 132, 24, 130, ['#b8a05a', '#9a8a4a', '#c9b06a']) + D.pedra(2200, 700, 260, '#a8835a', 16));
    s += D.particulas(t, 133, 30, { x0: 0, x1: 1080, y0: 1100, y1: 1800, cor: '#d9b98a', r: 7, vy: -6, vx: 50, op: .5 });
    // ondas de calor
    for (let i = 0; i < 5; i++) s += `<path d="M0 ${f(1100 + i * 60)}q135 ${f(osc(t + i, .8, 14))} 270 0t270 0t270 0t270 0" stroke="#fff" stroke-width="5" fill="none" opacity=".18"/>`;
    // mulher carregando a lata d'água na cabeça (caminhada com pés travados)
    const lata = `<g transform="translate(0 0)">${rc(-70, -120, 140, 130, '#c9cfd6', { ow: 7, rx: 8 })}${rr(-70, -120, 140, 22, '#9aa2ac')}</g>`;
    const mu = poseBase({ ...stM, head: { turn: -.45, face: { open: .8, blink: piscar(t, 111), gx: -.5, browAng: .4, boca: 'fechada' } },
      armL: { alvo: P(-20, -300), mao: 'aberta', cotovelo: -1 }, armR: { alvo: P(30, 250), mao: 'relax' } });
    s += atorMundo(cam, MULHER, mu, 0, 1.5);
    const qL = (() => { const k = K_RIG * MUNDO.p(1.5) * cam.z * .95, q = tela(cam, 0, 0, 1.5); return P(q.x + stM.hipX * k, q.y + (-1130 + stM.hipDy) * k); })();
    s += `<g transform="translate(${f(qL.x)} ${f(qL.y)}) scale(${fs(cam.z * .5)})">${lata}</g>`;
    // caminhão-pipa chega no fim ("acesso à água")
    const xP = kf(t, [[t0, -24 * M], [tAgua - 1.6, -24 * M], [tAgua + .3, -6 * M, 'power2.out']]);
    s += camada(cam, 5, B.caminhaoPipa(xP));
    // protagonista enxugando o suor
    const pz = poseBase({ hipDy: osc(t, 2.6, 4), head: { turn: .25, tilt: osc(t, 2, .04), face: { open: .7, blink: piscar(t, 112), gx: .4, gy: -.3, browL: .4, browR: .4, browAng: .7, boca: 'triste' } },
      armR: { alvo: kfP(t, [[t0, P(30, 270)], [t0 + .6, P(60, -230)], [t0 + 1.1, P(-30, -240)], [t0 + 1.6, P(60, -230)], [t0 + 2.2, P(30, 270)]]), mao: 'aberta', cotovelo: 1 }, armL: { alvo: P(-30, 270), mao: 'relax' } });
    s += atorMundo(cam, PROTAGONISTA, pz, -2.2, -.6);
    // gotas de suor
    if (t > t0 + .3) { const q = tela(cam, -2.2 * M + 140, -1.7 * M, -.6); for (let i = 0; i < 2; i++) { const u = ((t + i * .5) % 1); s += `<path transform="translate(${f(q.x + i * 50)} ${f(q.y + u * 90)}) scale(${fs(cam.z)})" d="M0 -16Q12 0 0 10Q-12 0 0 -16Z" fill="#8fd3f0" stroke="${OL}" stroke-width="4" opacity="${f(1 - u)}"/>`; } }
    s += rot(t, tSeca - .2, this.fim + .3, 'seca', '#ffe2a6', 300) ;
    if (t > tAgua - .3) s += `<g transform="translate(540 520) scale(${fs(pop(t, tAgua - .3))})"><path d="M0 -110Q80 0 70 40A70 70 0 0 1 -70 40Q-80 0 0 -110Z" fill="#8fd3f0" stroke="${OL}" stroke-width="10"/><path d="M-20 0Q-40 40 0 60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
    return s;
  },
};

// ======================================================================================================
// C14 — curiosidade: 853 municípios (mapa com pontos surgindo + comparação com outros estados)
// ======================================================================================================
const PONTOS = (() => { const R = rng(853), out = []; const poly = A.MG; const dentro = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  while (out.length < 853) { const x = 90 + R() * 640, y = 50 + R() * 500; if (dentro(x, y)) out.push([x, y, R()]); } return out.sort((a, b) => a[2] - b[2]); })();
const C14 = {
  id: 'c14', ini: tw('uma', 4), fim: tw('mesmo') - .06,
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tN = tw('853'), tMun = tw('municipios,'), tMais = tw('mais', 2), tBra = tw('brasileiro.');
    let s = `<rect width="${W}" height="${H}" fill="#203668"/><circle cx="540" cy="620" r="900" fill="url(#luzQuente)" opacity=".22"/>` + D.papelParede(0, 0, W, H, '#9fb6ff', .06, 120);
    s += D.particulas(t, 141, 30, { cor: '#ffe9a8', r: 4, vy: -14, vx: 3, op: .5 });
    for (let i = 0; i < 40; i++) { const R = rng(i + 5); s += `<circle cx="${f(R() * W)}" cy="${f(R() * H)}" r="${f(2 + R() * 3)}" fill="#fff" opacity="${f(.2 + .3 * Math.abs(Math.sin(t + i)))}"/>`; }
    const comp = prog(t, tMais - .2, tMais + .3);
    const mz = lerp(1.2, .78, ease('power2.inOut')(comp)), my = lerp(330, 150, ease('power2.inOut')(comp));
    let m = `<path d="${A.polyD(A.MG)}" fill="#3fae6a" stroke="${OL}" stroke-width="10"/><path d="${A.polyD(A.MG)}" fill="#2f8a52" opacity=".5" transform="translate(10 12)"/>`;
    const n = Math.round(853 * ease('power1.out')(prog(t, tN - .6, tMun + .1)));
    for (let i = 0; i < n; i++) { const [x, y] = PONTOS[i], age = (i === n - 1) ? 1.6 : 1; m += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(4.2 * age)}" fill="#ffd23f" stroke="${OL}" stroke-width="1.5"/>`; }
    s += `<g transform="translate(${f(540 - 410 * mz)} ${f(my)}) scale(${fs(mz)})">${m}</g>`;
    // contador
    const kc = pop(t, tN - .6);
    s += `<g transform="translate(540 ${f(lerp(1020, 690, ease('power2.inOut')(comp)))}) scale(${fs(kc * lerp(1, .8, comp))})"><text x="0" y="0" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="190" fill="#ffd23f" stroke="${OL}" stroke-width="14" paint-order="stroke">${n}</text><text x="0" y="80" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="64" fill="#fff" stroke="${OL}" stroke-width="10" paint-order="stroke">municípios</text></g>`;
    // barras comparativas
    if (comp > 0) {
      const dados = [['MG', 853, '#ffd23f'], ['SP', 645, '#8fc6e8'], ['RS', 497, '#8fc6e8'], ['BA', 417, '#8fc6e8']];
      dados.forEach(([uf, v, c], i) => { const k = ease('power3.out')(prog(t, tMais + i * .15, tMais + .6 + i * .15)), y = 840 + i * 105, w = 520 * v / 853 * k;
        s += `<g opacity="${f(clamp(k * 2))}"><text x="150" y="${y + 52}" text-anchor="end" font-family="Fredoka" font-weight="700" font-size="56" fill="#fff">${uf}</text><rect x="175" y="${y}" width="${f(Math.max(10, w))}" height="72" rx="20" fill="${c}" stroke="${OL}" stroke-width="7"/><text x="${f(190 + w)}" y="${y + 54}" font-family="Fredoka" font-weight="700" font-size="50" fill="#fff" stroke="${OL}" stroke-width="7" paint-order="stroke">${Math.round(v * k)}</text></g>`; });
    }
    // brilho que percorre a barra de MG depois de montada (evita trecho congelado)
    if (comp >= 1) { const u = ((t - tMais - 1.1) / 1.3) % 1; if (u > 0) s += `<rect x="${f(175 + u * 560)}" y="845" width="60" height="62" rx="14" fill="#fff" opacity="${f(.55 * Math.sin(u * Math.PI))}"/>`; }
    // protagonista impressionado (plano médio, canto inferior direito, abaixo da faixa das barras)
    const sp = prog(t, tN - .3, tN + .2);
    const pz = poseBase({ hipDy: osc(t, 2, 4), head: { turn: -.3, tilt: osc(t, 1.8, .04), face: { open: 1 + sp * .3, blink: piscar(t, 121), gx: -.6, gy: -.6, browL: .2 + sp * .7, browR: .2 + sp * .7, boca: sp > .5 && t < tMun + .8 ? 'susto' : 'sorriso' } },
      armL: { alvo: kfP(t, [[t0, P(-30, 270)], [tN - .3, P(-30, 270)], [tN, P(-120, -230), 'back.out'], [tMais - .2, P(-120, -230)], [tMais + .4, P(-210, 40), 'power2.inOut'], [tBra, P(-210, 40)], [tBra + .3, P(-200, 10), 'back.out']]), mao: 'aponta' },
      armR: { alvo: kfP(t, [[t0, P(30, 270)], [tN, P(30, 270)], [tN + .3, P(90, 20), 'back.out'], [tMais, P(90, 20)], [tMais + .4, P(40, 260), 'power2.inOut'], [tBra + .2, P(40, 260)], [tBra + .6, P(70, 80), 'back.out']]), mao: t > tBra + .3 ? 'joia' : 'aberta', cotovelo: 1 } });
    if (comp > 0) { pz.head.turn = lerp(-.3, -.45, comp); pz.head.face.gy = lerp(-.6, .1, comp); pz.head.face.boca = t > tBra + .3 ? 'sorriso' : pz.head.face.boca; }
    const ec = ease('power2.inOut')(comp);
    s += ator(PROTAGONISTA, pz, 905, 1560, lerp(.6, .5, ec));
    return s;
  },
};

// ======================================================================================================
// C15 — sem litoral: cachoeiras, rios e represas (píer na represa, mergulho)
// ======================================================================================================
const C15 = {
  id: 'c15', ini: tw('mesmo') - .06, fim: tw('alem'),
  medidas: [{ nome: 'píer (altura sobre a água)', altura: 0.6, d: 0, ref: [0.4, 1.0] }],
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tLit = tw('litoral,'), tMin = tw('mineiros'), tRep = tw('represas,');
    const tPulo = tw('rios') - .2;
    const cam = { x: kf(t, [[t0, -60], [this.fim + .4, 120]]), y: kf(t, [[t0, -420], [tPulo, -370], [this.fim + .4, -340]]), z: kf(t, [[t0, .82], [this.fim + .4, .95]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/><circle cx="880" cy="300" r="360" fill="url(#solG)"/>`;
    s += camada(cam, 400, A.serra(-2e5, 2e5, 0, 50000, 33, ['#5f9a62', '#447a4b', '#82b56f']));
    s += camada(cam, 80, B.cachoeira(t, 9000, 3 * M, 14 * M) + A.arvore(-6000, 8 * M, 81) + A.arvore(-2000, 7 * M, 82) + A.arvore(3500, 9 * M, 83));
    s += chao(cam, 80, -11.5, 'url(#agua)');
    // represa (barragem com vertedouro) ao fundo à direita
    s += camada(cam, 120, rc(1800, -9 * M, 9000, 9 * M, '#b9b4a8', { ow: 10 }) + Array.from({ length: 5 }, (_, i) => rc(2300 + i * 1700, -8.4 * M, 800, 7.6 * M, '#cfcabe', { ow: 6 })).join('') + rc(1800, -9.6 * M, 9000, .6 * M, '#8a8f96', { ow: 8 }) +
      `<path d="M3400 ${-1.2 * M}Q3800 ${-.4 * M} 4400 0L5200 0Q4700 ${-.6 * M} 4600 ${-1.2 * M}Z" fill="#e6f8ff" opacity=".85"/>`);
    for (let i = 0; i < 8; i++) s += linhaChao(cam, 2 + i * 6, '#d9f4ff', 18, -6000 + osc(t + i, 2.5, 500), 6000 + osc(t + i, 2.5, 500), .55, '160 260');
    s += D.aguaViva(cam, t, 70, -4, 151, 70) + D.passaros(t - t0, -150, 520, 4, .8, 55, 15);
    // reflexo do sol na água
    for (let i = 0; i < 6; i++) { const q = tela(cam, 6000 + osc(t + i, 3, 200), 0, 60 - i * 9); s += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f((120 + i * 40) * (0.8 + .2 * Math.sin(t * 2 + i)))}" ry="${f(6 + i * 2)}" fill="#fffbe0" opacity=".55"/>`; }
    // margem com juncos e pedras
    s += camada(cam, 30, D.capim(-2600, -900, 152, 18, 380, ['#5a8a3c', '#3f7a2e', '#7aa84f']) + D.pedra(-1900, 900, 420, '#8d8a84', 17));
    // barco com pescador ao fundo
    const xb = 300 + (t - t0) * 110, yb = osc(t, 1.6, 14);
    s += camada(cam, 14, `<g transform="translate(${f(xb)} ${f(yb)})">${sh('M-700 -150L700 -150L520 80L-520 80Z', '#c4623a')}${rr(-700, -150, 1400, 40, '#fff', .5)}</g>`);
    s += atorMundo(cam, FAZENDEIRO, poseBase({ hipDy: 170, head: { turn: .2, face: { open: .8, blink: piscar(t, 131), boca: 'sorriso' } }, armR: { alvo: P(120, -60), mao: 'segura', cotovelo: 1, prop: `<path d="M0 0L260 -360" stroke="#5e3a22" stroke-width="10"/><path d="M260 -360Q300 -100 280 140" stroke="#fff" stroke-width="3" fill="none"/>` } }), xb / M, 14);
    s += camada(cam, 13.9, `<g transform="translate(${f(xb)} ${f(yb)})">${sh('M-700 -60L700 -60L520 80L-520 80Z', '#c4623a')}${rr(-700, -60, 1400, 30, '#fff', .5)}</g>`);   // casco na frente das pernas do pescador
    // píer
    s += camada(cam, .4, rc(-3000, -.6 * M, 3600, .25 * M, 'url(#madeira)', { ow: 8 }) + Array.from({ length: 6 }, (_, i) => rc(-2900 + i * 680, -.4 * M, 80, 1.6 * M, '#6e3f20', { ow: 5 })).join(''));
    // protagonista: corre e pula na represa (antecipação → salto em arco → mergulho com respingo)
    const tS = tPulo, ant = prog(t, tS - .35, tS), voo = prog(t, tS, tS + .75);
    let px = kf(t, [[t0, -1.0], [tS, -1.0], [tS + .75, 1.0, 'none']]), py = 0;     // sem deslize: antecipa parado no píer e salta
    if (t >= tS) py = -Math.sin(voo * Math.PI) * 1.4 * M + voo * voo * .6 * M;
    const noAr = t >= tS && t < tS + .75, naAgua = t >= tS + .75;
    const pz = poseBase({ hipDy: ant * 60 + (noAr ? 0 : 0), lean: noAr ? lerp(-.2, .5, voo) : ant * .2, squash: 1 - ant * .06,
      head: { turn: .4, tilt: noAr ? -.1 : 0, face: { open: 1.2, blink: 0, gx: .6, gy: noAr ? .3 : 0, browL: .6, browR: .6, boca: noAr ? 'A' : 'sorriso' } },
      armL: { alvo: noAr ? P(-120, -260) : (ant > 0 ? P(-60, 200 - ant * 60) : kfP(t, [[t0, P(-30, 270)], [tLit, P(-30, 270)], [tLit + .4, P(-150, 60), 'back.out'], [tMin, P(-150, 60)], [tMin + .4, P(-30, 270)]])), mao: 'aberta' },
      armR: { alvo: noAr ? P(140, -260) : (ant > 0 ? P(60, 200 - ant * 60) : P(30, 270)), mao: 'aberta', cotovelo: 1 }, legs: { modo: 'parado', abre: noAr ? 30 : ant * 14 } });
    if (!naAgua) { const q = tela(cam, px * M, py - .6 * M, .4); s += ator(PROTAGONISTA, pz, q.x, q.y, K_RIG * cam.z * MUNDO.p(.4), { sombra: !noAr }); }
    else {
      const k = prog(t, tS + .75, tS + 1.6), q = tela(cam, 1.0 * M, 0, .4);
      for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + .5) / 9; s += `<circle cx="${f(q.x + Math.cos(a) * 160 * k * cam.z)}" cy="${f(q.y + Math.sin(a) * 240 * k * cam.z - 60 * k)}" r="${f(26 * (1 - k) * cam.z + 4)}" fill="#e6f8ff" stroke="${OL}" stroke-width="4" opacity="${f(1 - k)}"/>`; }
      s += D.aneis(cam, t, 1.0 * M, .4, tS + .75, 3);
      s += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(220 * cam.z * (.4 + k))}" ry="${f(40 * cam.z * (.4 + k))}" fill="none" stroke="#fff" stroke-width="8" opacity="${f(1 - k)}"/>`;
      // cabeça aparece boiando, sorridente
      if (k > .5) { const pz2 = poseBase({ head: { turn: 0, face: { open: 1, blink: piscar(t, 132), boca: 'sorriso', browL: .5, browR: .5 } }, armL: { alvo: P(-200, -200), mao: 'aberta' }, armR: { alvo: P(200, -220), mao: 'joia', cotovelo: 1 } });
        s += `<clipPath id="agua15"><rect x="0" y="0" width="${W}" height="${f(q.y)}"/></clipPath><g clip-path="url(#agua15)">${ator(PROTAGONISTA, pz2, q.x, q.y + 1052 * K_RIG * cam.z * MUNDO.p(.4) * lerp(1.1, .74, ease('back.out(1.6)')(prog(t, tS + 1.1, tS + 1.6))) - 12 * cam.z * osc(t, 1, 1), K_RIG * cam.z * MUNDO.p(.4), { sombra: false })}</g>`; }
    }
    // praia riscada ("sem litoral")
    const kL = pop(t, tLit - .1) * (1 - prog(t, tMin - .1, tMin + .2));
    if (kL > 0) s += `<g transform="translate(540 430) scale(${fs(kL)})"><circle r="150" fill="#fff" stroke="${OL}" stroke-width="10"/><path d="M-110 70Q0 20 110 70L110 100L-110 100Z" fill="#f2d16b"/><path d="M-120 40Q-80 20 -40 40Q0 60 40 40Q80 20 120 40L120 70L-120 70Z" fill="#3fa7e0"/><path d="M-20 70L10 -60" stroke="#6b4a30" stroke-width="10"/><path d="M-80 -40Q10 -130 90 -50Z" fill="#e8403a" stroke="#1c1420" stroke-width="6"/><circle cx="70" cy="-80" r="22" fill="#ffd23f"/><path d="M-106 -106L106 106" stroke="#e8403a" stroke-width="26" stroke-linecap="round"/></g>`;
    s += rot(t, tMin, tRep + .3, 'cachoeiras • rios', '#cfeeff', 300) + rot(t, tRep, this.fim + .3, 'represas', '#cfeeff', 300);
    return s;
  },
};

// ======================================================================================================
// C16 — culinária mineira: mesa farta
// ======================================================================================================
const C16 = {
  id: 'c16', ini: tw('alem'), fim: tw('ai') - .14,
  quadro(t) {
    setLuz(10, -9);
    const t0 = this.ini, tCul = tw('culinarias'), tTrad = tw('tradicionais');
    const cam = { x: 0, y: kf(t, [[t0, -330], [this.fim + .4, -310]]), z: kf(t, [[t0, 2.2], [this.fim + .4, 2.45]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="#f1dfb8"/>` + camada(cam, 3, use('c3_fundo'));
    s += `<ellipse cx="540" cy="600" rx="800" ry="600" fill="url(#luzQuente)" opacity=".6"/>`;
    const dl = prog(t, tCul, tCul + .5);
    const pz = poseBase({ hipDy: 170 + osc(t, 2.5, 3), head: { turn: osc(t, 3, .15), tilt: osc(t, 1.5, .04), face: { open: lerp(1.1, .3, dl), blink: piscar(t, 141), gy: .6 - dl * .6, browL: .5, browR: .5, boca: dl > .5 ? (Math.floor(t * 6) % 2 ? 'mastiga' : 'sorriso') : 'sorriso' } },
      armL: { alvo: P(-150, 120), mao: 'segura', prop: `<g transform="rotate(-80)">${rc(-6, -10, 12, 150, '#c9cfd6', { ow: 4 })}<path d="M-14 140l0 50M0 140l0 50M14 140l0 50" stroke="${OL}" stroke-width="6"/></g>` },
      armR: { alvo: kfP(t, [[t0, P(150, 120)], [tTrad - .2, P(150, 120)], [tTrad + .2, P(120, -100), 'back.out']]), mao: t > tTrad ? 'joia' : 'segura', cotovelo: 1 } });
    s += atorMundo(cam, PROTAGONISTA, pz, 0, .4);
    let m = `<rect x="-2600" y="-780" width="5200" height="900" fill="#f4f1e8" stroke="${OL}" stroke-width="8"/>`;
    for (let x = -2600; x < 2600; x += 120) m += `<rect x="${x}" y="-780" width="60" height="900" fill="#2f8a52" opacity=".3"/>`;
    for (let y = -780; y < 120; y += 120) m += `<rect x="-2600" y="${y}" width="5200" height="60" fill="#2f8a52" opacity=".3"/>`;
    const pratos = [[-640, -700, 'tropeiro'], [0, -720, 'frango'], [640, -700, 'tutu'], [-330, -450, 'queijo'], [330, -450, 'doce']];
    pratos.forEach(([x, y, tp], i) => { const k = pop(t, t0 + .15 + i * .22); if (k > 0) m += `<g transform="translate(${x} ${y}) scale(${fs(k)})">${B.prato(0, 0, 250, tp, i + 1)}</g>`; });
    s += camada(cam, -.2, `<g transform="translate(0 50) scale(.3)">${m}</g>`);
    for (let i = 0; i < 3; i++) { const q = tela(cam, (-640 + i * 640) * .3, -760 * .3, -.2); const u = ((t * .6 + i / 3) % 1); s += `<ellipse cx="${f(q.x + osc(t + i, 1.4, 10))}" cy="${f(q.y - u * 180)}" rx="${f(26 + u * 30)}" ry="${f(34 + u * 30)}" fill="url(#vapor)" opacity="${f((1 - u) * .8)}"/>`; }
    const nomes = [['feijão tropeiro', 180], ['frango c/ quiabo', 300], ['tutu', 420]];
    s += rot(t, tCul - .1, this.fim + .3, 'culinária mineira', '#ffd23f', 300);
    return s;
  },
};

// ======================================================================================================
// C17 — chamada final: "E aí, você trocaria seu estado por Minas Gerais? Comente... siga... próximo!"
// ======================================================================================================
const C17 = {
  id: 'c17', ini: tw('ai') - .14, fim: 100.9,
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tCom = tw('comente'), tSiga = tw('siga'), tProx = tw('porque');
    const cam = { x: 10, y: kf(t, [[t0, -380], [tCom, -360], [100.9, -350]]), z: kf(t, [[t0, 2.0], [tCom, 2.25], [100.9, 2.35]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="#203668"/>` + camada(cam, 2.6, use('c1_parede')) + quarto(cam, t);
    // mapa do Brasil com "?" no estado do espectador
    let mapa = `<path d="${A.polyD(A.BRASIL)}" fill="#3fae6a" stroke="${OL}" stroke-width="10"/>` + `<path d="${A.polyD(A.MG, .2, .2, 596 - 80, 590 - 60)}" fill="#ffd23f" stroke="${OL}" stroke-width="8"/>`;
    const kq = pop(t, tProx);
    if (kq > 0) for (const [x, y, i] of [[300, 300, 0], [760, 300, 1], [420, 760, 2]]) mapa += `<g transform="translate(${x} ${y}) scale(${fs(pop(t, tProx + i * .15) * (1 + .06 * Math.sin(t * 6 + i)))})"><circle r="56" fill="#fff" stroke="${OL}" stroke-width="8"/><text y="26" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="76" fill="#e8403a">?</text></g>`;
    s += camada(cam, 2.6, `<g transform="translate(-250 -800) scale(.5)">${mapa}</g>`);
    s += `<ellipse cx="200" cy="700" rx="700" ry="600" fill="url(#luzQuente)" opacity=".35"/>`;
    const fala = bocaFalando(t, PAL, { base: 'sorriso' });
    const pz = poseBase({ hipDy: osc(t, 2.8, 3), lean: osc(t, 3.5, .01),
      head: { turn: kf(t, [[t0, 0], [tCom, .05], [tProx, .25], [tProx + 1, .1]]), tilt: osc(t, 2.1, .04), dx: osc(t, 1.1, 3), dy: osc(t, 1.3, 2),
        face: { open: 1.05, blink: piscar(t, 151), gx: kf(t, [[t0, 0], [tProx, .5]]), gy: 0, browL: .3 + .3 * Math.abs(Math.sin(t * 2)), browR: .4, browAng: 0, boca: fala } },
      armR: { alvo: kfP(t, [[t0, P(30, 272)], [t0 + .3, P(150, 0), 'back.out'], [tCom - .3, P(150, 0)], [tCom, P(60, 220), 'power2.inOut'], [tSiga - .3, P(60, 220)], [tSiga, P(200, -60), 'back.out(1.8)'], [tSiga + .35, P(230, -40)], [tProx, P(30, 272)]]),
        mao: t < tCom - .2 ? 'aberta' : (t < tSiga - .2 ? 'relax' : (t < tProx ? 'aponta' : 'relax')), cotovelo: 1 },
      armL: { alvo: kfP(t, [[t0, P(-30, 272)], [tCom - .3, P(-30, 272)], [tCom, P(-170, -40), 'back.out'], [tSiga - .3, P(-170, -40)], [tSiga, P(-30, 272)], [tProx, P(-30, 272)], [tProx + .3, P(-190, -120), 'back.out']]), mao: 'aberta' } });
    s += atorMundo(cam, PROTAGONISTA, pz, -.3, 0);
    const kc = pop(t, tCom) * (1 - prog(t, tSiga - .2, tSiga + .1) * .0);
    if (kc > 0) s += `<g transform="translate(250 ${f(330 + osc(t, 1.2, 8))})">${B.iconeComentario(kc * 1.1)}</g>`;
    const ks = pop(t, tSiga), ok = t > tSiga + .45;
    if (ks > 0) s += `<g transform="translate(790 ${f(360 + osc(t, 1.3, 8))}) rotate(-4)">${B.botaoSeguir(ks * (ok ? 1 + .08 * Math.max(0, 1 - (t - tSiga - .45) * 4) : 1), ok)}</g>`;
    return s;
  },
};

export const CENAS = [C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17];
