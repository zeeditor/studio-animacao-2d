// Cenas 1–4: gancho com mapa, cozinha mineira (uai/trem/sô), pão de queijo com café, Belo Horizonte.
import { P, f, lerp, clamp, rng, closedPath, openPath, fs } from './util.js';
import { MUNDO, PXM, K_RIG, W, H, kf, kfP, ease, prog, osc, tw, PAL, bocaFalando, piscar, ator, caminhada, poseBase } from './nucleo.js';
import { PROTAGONISTA, estilo, setLuz, MAOS } from './personagem.js';
import * as A from './arte.js';
import * as D from './detalhes.js';
const { sh, rc, rr, ln, pl, OL } = A;

export const camada = (cam, d, html) => `<g transform="${MUNDO.camada(cam, MUNDO.p(d))}">${html}</g>`;
export const use = id => `<use href="#${id}"/>`;
/** chão em perspectiva entre profundidades d0..d1 (faixa horizontal x0..x1 em px de mundo) */
export function chao(cam, d0, d1, fill, x0 = -20000, x1 = 20000, extra = '') {
  const a = MUNDO.paraTela({ x: x0, y: 0 }, cam, MUNDO.p(d0)), b = MUNDO.paraTela({ x: x1, y: 0 }, cam, MUNDO.p(d0));
  const c = MUNDO.paraTela({ x: x1, y: 0 }, cam, MUNDO.p(d1)), d = MUNDO.paraTela({ x: x0, y: 0 }, cam, MUNDO.p(d1));
  return `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}L${f(c.x)} ${f(c.y)}L${f(d.x)} ${f(d.y)}Z" fill="${fill}" ${extra}/>`;
}
/** linha no chão ao longo de x (profundidade d) */
export function linhaChao(cam, d, col, w, x0 = -20000, x1 = 20000, op = 1, dash = '') {
  const a = MUNDO.paraTela({ x: x0, y: 0 }, cam, MUNDO.p(d)), b = MUNDO.paraTela({ x: x1, y: 0 }, cam, MUNDO.p(d));
  return `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}" stroke="${col}" stroke-width="${f(w * cam.z * MUNDO.p(d))}" opacity="${op}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}
/** juntas transversais convergindo (calçada/rua) entre d0 e d1, a cada `passo` m */
export function juntas(cam, d0, d1, passo, col, w, op = .5) {
  let s = ''; const p0 = MUNDO.p(d0), p1 = MUNDO.p(d1);
  const xc = cam.x, ini = Math.floor((xc - 5000 / cam.z) / (passo * PXM)) * passo * PXM;
  for (let x = ini; x < xc + 5000 / cam.z; x += passo * PXM) {
    const a = MUNDO.paraTela({ x, y: 0 }, cam, p0), b = MUNDO.paraTela({ x, y: 0 }, cam, p1);
    s += `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}" stroke="${col}" stroke-width="${f(w * cam.z)}" opacity="${op}"/>`;
  }
  return s;
}
/** posição de tela de um ponto de mundo */
export const tela = (cam, x, y, d = 0) => MUNDO.paraTela({ x, y }, cam, MUNDO.p(d));
/** ator no mundo: pés em (x m) na profundidade d */
export function atorMundo(cam, e, pz, xm, d = 0, op = {}) {
  const p = MUNDO.p(d), q = tela(cam, xm * PXM, 0, d);
  return ator(e, pz, q.x, q.y, K_RIG * p * cam.z * (e.altura || 1), op);
}
/** balão de fala cartoon */
export function balao(x, y, texto, k = 1, cor = '#fff', tam = 86, cauda = -1) {
  if (k <= 0.01) return '';
  const w = texto.length * tam * 0.58 + 80, h = tam + 60;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${fs(k)}) rotate(${f((1 - k) * -10)})">` +
    `<path d="M${-w / 2} ${-h / 2}Q0 ${-h / 2 - 16} ${w / 2} ${-h / 2}Q${w / 2 + 16} 0 ${w / 2} ${h / 2}L${cauda < 0 ? -w * .1 : w * .25} ${h / 2}L${cauda < 0 ? -w * .3 : w * .4} ${h / 2 + 50}L${cauda < 0 ? -w * .28 : w * .05} ${h / 2}L${-w / 2} ${h / 2}Q${-w / 2 - 16} 0 ${-w / 2} ${-h / 2}Z" fill="${cor}" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/>` +
    `<text x="0" y="${f(tam * 0.36)}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${tam}" fill="${OL}">${texto}</text></g>`;
}
export const pop = (t, t0, d = 0.35) => (t < t0 ? 0 : ease('back.out(2.2)')(prog(t, t0, t0 + d)));
export const ceu = (grad = 'ceuDia') => `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#${grad})"/>`;
const vapor = (x, y, t, k = 1, n = 3, seed = 1) => { let s = ''; for (let i = 0; i < n; i++) { const u = ((t * 0.5 + i / n) % 1); s += `<ellipse cx="${f(x + osc(t + i, 1.6, 14 * k) + i * 6)}" cy="${f(y - u * 160 * k)}" rx="${f((18 + u * 30) * k)}" ry="${f((26 + u * 30) * k)}" fill="url(#vapor)" opacity="${f((1 - u) * .8)}"/>`; } return s; };

// ======================================================================================================
// CENA 1 — "E se você, em vez de nascer no seu estado, tivesse nascido em Minas Gerais?"  (0 – 4,98)
// Quarto à noite (azul, telas — referência do retrato aprovado), mapa do Brasil iluminado na parede.
// ======================================================================================================
const MGBOX = { ox: 596, oy: 590, s: 0.2 };          // MG dentro do mapa 1000×1000 do Brasil (sudeste)
function mapaBrasil(destaque, pinNo, tPin, pulso) {
  let s = `<path d="${A.polyD(A.BRASIL)}" fill="#3fae6a" stroke="${OL}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<path d="${A.polyD(A.BRASIL)}" fill="#2f8a52" opacity=".5" transform="translate(14 16)"/>`;
  // divisas estaduais estilizadas
  const linhas = [[[330, 70], [380, 300], [300, 600]], [[380, 300], [700, 380], [880, 260]], [[700, 380], [640, 600], [770, 640]], [[380, 300], [470, 520], [640, 600]], [[470, 520], [400, 700], [520, 880]], [[150, 500], [330, 480], [470, 520]], [[700, 380], [880, 330]]];
  for (const l of linhas) s += `<path d="${openPath(l.map(([x, y]) => P(x, y)))}" fill="none" stroke="#1e6b3c" stroke-width="5" stroke-dasharray="14 10" opacity=".8"/>`;
  const mg = A.polyD(A.MG, MGBOX.s, MGBOX.s, MGBOX.ox - 400 * MGBOX.s, MGBOX.oy - 300 * MGBOX.s);
  s += `<path d="${mg}" fill="${destaque > 0 ? '#ffd23f' : '#4cbf78'}" stroke="${OL}" stroke-width="${f(6 + destaque * 4)}" opacity="${f(0.6 + destaque * .4)}"/>`;
  if (destaque > 0) s += `<path d="${mg}" fill="none" stroke="#fff3b0" stroke-width="${f(18 * pulso)}" opacity="${f(.6 * pulso)}"/>`;
  // alfinete
  const q = pinNo;
  s += `<g transform="translate(${f(q.x)} ${f(q.y - Math.abs(Math.sin(tPin * 6)) * 20)})"><path d="M0 0C-30 -40 -44 -60 -44 -84A44 44 0 0 1 44 -84C44 -60 30 -40 0 0Z" fill="#e8403a" stroke="${OL}" stroke-width="8"/><circle cx="0" cy="-86" r="16" fill="#fff"/></g>`;
  return s;
}
/** piso de madeira, tapete e luz de janela do quarto (C1 e C17) */
export function quarto(cam, t) {
  let s = chao(cam, 2.6, -11.5, '#6b4630') + D.ladrilhos(cam, 2.6, -11.5, 2.2, .22, '#4e3222', 3, .55);
  s += D.manchas(cam, -6000, 6000, 2.5, -3, 17, 40, ['#8a5c3e', '#5a3a26'], 60, .35);
  s += D.elipseChao(cam, -.2 * PXM, .3, 1.5 * PXM, 1.0, '#c9483e', `stroke="${OL}" stroke-width="${f(6 * cam.z)}"`) + D.elipseChao(cam, -.2 * PXM, .3, 1.25 * PXM, .8, 'none', `stroke="#f2d16b" stroke-width="${f(8 * cam.z)}" opacity=".8"`);
  s += D.raios(t, 1150, -80, 38, 5, 2100, '#fff3d0', .09) + D.particulas(t, 5, 26, { x0: 500, x1: 1080, y0: 100, y1: 1500, cor: '#fff6dc', r: 4, vy: -8, vx: -4, op: .45 });
  return s;
}
export const C1 = {
  id: 'c1', ini: 0, fim: tw('desde'),
  estatico: () => {
    // parede do quarto com prateleira, telas e pôster (camada d = 2,6 m)
    let parede = rc(-3000, -3000, 6000, 3000, '#27407e', { ow: 0 }) + rr(-3000, -900, 6000, 30, '#1d3366');
    for (let i = 0; i < 9; i++) parede += rr(-3000 + i * 700, -3000, 6, 3000, '#22397a', .8);
    parede += D.papelParede(-3000, -2950, 3000, -940, '#9fb6ff', .16, 150) + rc(-3000, -260, 6000, 260, '#1a2c5e', { ow: 8 }) + rr(-3000, -250, 6000, 18, '#fff', .12);
    parede += rc(-1350, -1500, 380, 260, '#1b2b55', { ow: 8, rx: 16 }) + rc(-1320, -1470, 320, 190, '#3aa6f0', { ow: 5, rx: 8 }) + `<circle cx="-1290" cy="-1310" r="10" fill="#3bd16f"/><circle cx="-1260" cy="-1310" r="10" fill="#e8403a"/>`;
    parede += rc(980, -1300, 320, 420, '#1b2b55', { ow: 8, rx: 14 }) + rc(1010, -1270, 260, 300, '#14204a', { ow: 4 });
    for (let i = 0; i < 14; i++) parede += `<circle cx="${1030 + (i * 37) % 230}" cy="${-1250 + (i * 53) % 270}" r="3" fill="#fff" opacity=".8"/>`;
    // estante com livros e planta
    parede += rc(-1400, -640, 520, 26, '#7b4a2a', { ow: 6 });
    ['#e8403a', '#ffd23f', '#3aa6f0', '#3fae6a', '#a65fd1'].forEach((c, i) => { parede += rc(-1380 + i * 46, -790 + (i % 2) * 14, 40, 150 - (i % 2) * 14, c, { ow: 5 }); });
    parede += rc(-1110, -770, 110, 130, '#d9734a', { ow: 6 }) + A.arbusto(-1055, 200, 160, 4, '#3fae6a').replace(/<path/g, '<path transform="translate(0 -770)"');
    // quadro (moldura do mapa)
    parede = `<g transform="translate(0 120) scale(.32)">${parede}</g>` + rc(-275, -820, 550, 520, '#152450', { ow: 8, rx: 16 }) + rc(-262, -808, 524, 494, '#1f3b7a', { ow: 0, rx: 12 });
    return { c1_parede: parede };
  },
  quadro(t) {
    setLuz(-12, -9);
    const tMG = tw('minas', 1), tSeu = tw('estado', 1), tVoce = tw('voce', 1);
    const cam = { x: kf(t, [[0, 10], [4.9, 0]]), y: kf(t, [[0, -350], [4.9, -372]]), z: kf(t, [[0, 2.15, 'none'], [4.9, 2.3, 'power1.inOut']]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="#203668"/>`;
    s += camada(cam, 2.6, use('c1_parede')) + quarto(cam, t);
    // mapa dentro do quadro (camada da parede)
    const pinA = P(560, 760), pinB = P(MGBOX.ox + 10, MGBOX.oy + 10);
    const voo = ease('power3.inOut')(prog(t, tMG - 0.55, tMG + 0.15));
    const pin = P(lerp(pinA.x, pinB.x, voo), lerp(pinA.y, pinB.y, voo) - Math.sin(voo * Math.PI) * 260);
    const destaque = prog(t, tMG, tMG + 0.25), pulso = 0.5 + 0.5 * Math.sin(t * 9);
    const pinShow = pop(t, tSeu - 0.3);
    let mapa = mapaBrasil(destaque, pin, t, pulso);
    if (pinShow < 1) mapa = mapa.replace(/<g transform="translate\(([^ ]+) ([^)]+)\)"><path d="M0 0C/, (m, x, y) => `<g transform="translate(${x} ${y}) scale(${fs(pinShow)})"><path d="M0 0C`);
    const mz = 1 + destaque * 0.04;
    s += camada(cam, 2.6, `<g transform="translate(-250 -800) scale(${fs(0.5 * mz)})">${mapa}</g>` +
      (destaque > 0 ? `<g transform="translate(${f(-250 + 0.5 * (MGBOX.ox + 150))} ${f(-800 + 0.5 * (MGBOX.oy - 90))}) scale(${fs(pop(t, tMG + 0.1) * 0.5)})"><rect x="-150" y="-52" width="300" height="80" rx="24" fill="#ffd23f" stroke="${OL}" stroke-width="7"/><text x="0" y="8" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="46" fill="${OL}">MG</text></g>` : ''));
    // luz da tela (brilho frio) e da luminária (quente)
    s += `<ellipse cx="${f(200)}" cy="${f(700)}" rx="700" ry="600" fill="url(#luzQuente)" opacity=".35"/>`;
    // protagonista falando com o espectador (narração em primeira pessoa → lip-sync)
    const fala = bocaFalando(t, PAL, { base: 'fechada' });
    const olhaMapa = kf(t, [[0, 0], [tMG - 0.6, 0], [tMG - 0.3, 1, 'power2.out'], [4.9, 1]]);
    const susto = prog(t, tMG - 0.1, tMG + 0.2);
    const pz = poseBase({
      hipDy: osc(t, 3.2, 3), lean: osc(t, 4, 0.01),
      head: { turn: lerp(0, 0.38, olhaMapa), tilt: lerp(osc(t, 2.7, 0.03), -0.08, olhaMapa), dx: osc(t, 1.3, 2), dy: osc(t, 1.1, 2),
        face: { open: 1 + susto * 0.22, blink: piscar(t, 3), gx: lerp(0.15, 0.75, olhaMapa), gy: lerp(0, -0.7, olhaMapa), browL: 0.25 + susto * .5, browR: 0.1 + susto * .6, browAng: 0.1, boca: fala, pupila: 1 - susto * .2 } },
      // gesto: aponta para o espectador em "você", depois para o mapa
      armR: { alvo: kfP(t, [[0, P(30, 272)], [tVoce - 0.25, P(30, 272)], [tVoce + 0.15, P(60, 40), 'back.out(1.6)'], [1.6, P(60, 40)], [2.0, P(40, 250)], [tMG - 0.5, P(40, 250)], [tMG, P(200, -180), 'back.out(1.4)']]),
        mao: t < 2.0 ? 'aponta' : (t < tMG - 0.4 ? 'relax' : 'aponta'), cotovelo: 1, maoRot: t < 2 ? -60 : 0 },
      armL: { alvo: kfP(t, [[0, P(-30, 272)], [1.3, P(-30, 272)], [1.7, P(-110, 120), 'power2.out'], [2.7, P(-110, 120)], [3.1, P(-30, 272)]]), mao: t > 1.4 && t < 2.9 ? 'aberta' : 'relax' },
    });
    s += atorMundo(cam, PROTAGONISTA, pz, -0.3, 0);
    // vinheta
    s += `<rect width="${W}" height="${H}" fill="url(#vinhetaAzul)"/>`;
    return s;
  },
};

// ======================================================================================================
// CENA 2 — "Desde pequeno... ‘uai’, ‘trem’ e ‘sô’."  (4,98 – 12,16)  Cozinha mineira com fogão a lenha.
// ======================================================================================================
// pedestres (secundários originais) para dar vida às ruas
export const PED1 = estilo(PROTAGONISTA, { nome: 'ped1', pele: '#8d5a3a', peleS: '#6a4128', blush: '#c9725a', altura: .97, cabelo: { tipo: 'cacheado', cor: '#1d1410', corS: '#0d0806', corL: '#3a2a20' },
  olhos: { iris: '#4a3020', irisS: '#2a1a10', irisL: '#6a4a30', grande: .8, palpebra: .4 }, roupa: { tipo: 'vestido', cor: '#c94f7c', corS: '#9a3a5e', corL: '#c94f7c', estampa: '#f7c6d8' }, sapato: 'simples', tenis: { cor: '#3a2414', corS: '#2a1a10', sola: '#1a0e08' } });
export const PED2 = estilo(PROTAGONISTA, { nome: 'ped2', pele: '#f0c39a', peleS: '#cf9c72', altura: 1.02, cabelo: { tipo: 'curto', cor: '#5a4636', corS: '#3a2c22', corL: '#7a6452' },
  olhos: { iris: '#3a6a8a', irisS: '#244a66', irisL: '#6a9aba', grande: .78, palpebra: .48 }, roupa: { tipo: 'camisa', cor: '#f2f2ee', corS: '#cfcfc8', corL: '#ffffff' }, calca: { cor: '#3b3f4a', corS: '#262830' }, sapato: 'simples', tenis: { cor: '#2b1a12', corS: '#1a0e08', sola: '#0d0806' } });
export const CRIANCA = estilo(PROTAGONISTA, { nome: 'crianca', altura: 0.72, cabeca: 1.3 });
export const VO = estilo(PROTAGONISTA, { nome: 'vo', pele: '#e9b48a', peleS: '#c98d63', blush: '#ef8f80', altura: 0.92,
  cabelo: { tipo: 'coque', cor: '#e3e3e8', corS: '#a9a9b6', corL: '#ffffff' }, olhos: { iris: '#7a5230', irisS: '#4a3020', irisL: '#b98a5e', grande: 0.8, palpebra: 0.42 },
  roupa: { tipo: 'vestido', cor: '#3f78c4', corS: '#2c5a99', corL: '#3f78c4', estampa: '#cfe2ff' }, avental: null, oculos: '#7a3b2a', sapato: 'simples', tenis: { cor: '#6b3a2a', corS: '#4a2618', sola: '#2b1a12' } });
export const C2 = {
  id: 'c2', ini: tw('desde'), fim: tw('e', 3) - 0.05,       // até "E o famoso"
  estatico: () => {
    // parede (d=3): reboco creme, barra de azulejo, janela com morros, prateleira de panelas, réstia de alho e pimentas
    let p = rc(-4000, -3400, 8000, 3400, '#f1dfb8', { ow: 0 });
    p += `<rect x="-4000" y="-3400" width="8000" height="3400" fill="url(#pedra)" opacity=".06"/>`;
    p += rc(-4000, -1050, 8000, 1050, '#e9f0f2', { ow: 0 });
    for (let x = -4000; x < 4000; x += 150) for (let y = -1050; y < 0; y += 150) p += `<rect x="${x + 6}" y="${y + 6}" width="138" height="138" fill="${(x / 150 + y / 150) % 2 ? '#cfe3ea' : '#e9f0f2'}"/><circle cx="${x + 75}" cy="${y + 75}" r="26" fill="#4d86c6" opacity=".55"/>`;
    p += rc(-4000, -1080, 8000, 40, '#4d86c6', { ow: 5 });
    // janela
    p += rc(-640, -2700, 1280, 1050, '#7b4a2a', { ow: 10 });
    p += `<clipPath id="jan2"><rect x="-580" y="-2640" width="1160" height="930"/></clipPath><g clip-path="url(#jan2)"><rect x="-600" y="-2700" width="1200" height="1000" fill="url(#ceuDia)"/>` +
      A.nuvem(-200, -2420, 300) + A.serra(-900, 900, -1700, 600, 21) + `<path d="M-700 -1700Q0 -1900 700 -1760L700 -1600L-700 -1600Z" fill="#7cbf55" stroke="${OL}" stroke-width="6"/>` + A.arvore(300, 480, 4).replace(/<path d="M/g, '<path transform="translate(0 -1720)" d="M').replace(/<circle /g, '<circle transform="translate(0 -1720)" ') + `</g>`;
    p += ln(0, -2640, 0, -1710, '#7b4a2a', 26) + ln(-580, -2180, 580, -2180, '#7b4a2a', 22) + rc(-700, -1720, 1400, 60, '#8c5a32', { ow: 8 });
    // vaso de planta na janela
    p += rc(330, -1830, 140, 120, '#c45a32', { ow: 6 }) + A.arbusto(400, 220, 200, 9, '#4c9440').replace(/<path/g, '<path transform="translate(0 -1830)"');
    // prateleira de panelas (pedra-sabão e alumínio)
    p += rc(-2600, -2050, 1300, 40, '#7b4a2a', { ow: 6 });
    p += sh('M-2540 -2050L-2520 -2240Q-2390 -2280 -2260 -2240L-2240 -2050Z', '#6f6e6a') + sh('M-2180 -2050L-2160 -2190Q-2060 -2220 -1960 -2190L-1940 -2050Z', '#c9cfd6') + sh('M-1880 -2050L-1870 -2160Q-1740 -2190 -1610 -2160L-1600 -2050Z', '#5e5d59');
    for (const x of [-2450, -2120, -1800]) p += ln(x, -2300, x + 60, -2300, OL, 9);
    // réstia de alho e pimentas penduradas
    p += pl([P(1500, -2600), P(1520, -1900)], '#c9a35a', 8);
    for (let i = 0; i < 8; i++) p += `<ellipse cx="${1500 + (i % 2 ? 26 : -22)}" cy="${-2520 + i * 80}" rx="38" ry="34" fill="#f4efe0" stroke="${OL}" stroke-width="5"/>`;
    p += pl([P(1800, -2600), P(1810, -2000)], '#6b8a3a', 6);
    for (let i = 0; i < 7; i++) p += `<path d="M${1810 + (i % 2 ? 18 : -18)} ${-2540 + i * 80}q${i % 2 ? 30 : -30} 30 ${i % 2 ? 10 : -10} 80" stroke="${OL}" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M${1810 + (i % 2 ? 18 : -18)} ${-2540 + i * 80}q${i % 2 ? 30 : -30} 30 ${i % 2 ? 10 : -10} 80" stroke="#d6352b" stroke-width="18" stroke-linecap="round" fill="none"/>`;
    // relógio de parede
    p += `<circle cx="1000" cy="-2500" r="120" fill="#fff8e8" stroke="${OL}" stroke-width="10"/><circle cx="1000" cy="-2500" r="96" fill="none" stroke="#e0c9a0" stroke-width="6"/>`;
    // fogão a lenha (d=2,2) à esquerda: alvenaria com azulejo, chapa, panelas, chaminé
    let fg = rc(-2650, -830, 1500, 830, '#d9b48a', { ow: 9 }) + `<rect x="-2650" y="-830" width="1500" height="830" fill="url(#tijolo)" opacity=".25"/>`;
    fg += rc(-2690, -880, 1580, 70, '#3b3b40', { ow: 8 }) + rc(-2520, -560, 360, 300, '#2b2420', { ow: 8, rx: 14 }) + `<rect x="-2490" y="-430" width="300" height="140" fill="#f08a2a"/><path d="M-2470 -300Q-2420 -470 -2380 -330Q-2340 -500 -2290 -320Q-2250 -440 -2210 -300Z" fill="#ffd23f"/>`;
    fg += rc(-2060, -560, 300, 220, '#2b2420', { ow: 8, rx: 10 });
    fg += rc(-1450, -2500, 220, 1620, '#e9e2d4', { ow: 9 }) + rc(-1480, -2560, 280, 80, '#bdb3a2', { ow: 7 });
    fg += sh('M-2560 -880L-2580 -1120Q-2400 -1180 -2220 -1120L-2240 -880Z', '#4a4a50') + ln(-2580, -1110, -2220, -1110, '#2a2a30', 12) + rc(-2440, -1190, 80, 50, '#2a2a30', { ow: 6, rx: 10 });
    fg += sh('M-2060 -880L-2040 -1060Q-1960 -1120 -1880 -1100L-1860 -1000L-1740 -1040L-1760 -960L-1860 -930L-1860 -880Z', '#c9cfd6');
    return { c2_parede: `<g transform="translate(0 200) scale(.32)">${p}</g>`, c2_fogao: `<g transform="translate(130 0) scale(.32)">${fg}</g>` };
  },
  quadro(t) {
    setLuz(10, -9);              // luz da janela/fogo vinda da esquerda-alto → sombra à direita
    const t0 = this.ini, tUai = tw('“uai”,'), tTrem = tw('“trem”'), tSo = tw('“sô”.');
    const cam = { x: kf(t, [[t0, -60], [t0 + 2.4, -20, 'power2.inOut'], [12.2, -10]]), y: kf(t, [[t0, -330], [t0 + 2.4, -290], [12.2, -280]]), z: kf(t, [[t0, 1.75], [t0 + 2.4, 2.05], [12.2, 2.15]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="#f1dfb8"/>` + camada(cam, 3, use('c2_parede'));
    s += chao(cam, 3, -11.5, 'url(#ladrilho)') + chao(cam, 3, -11.5, '#000', undefined, undefined, 'opacity=".08"');
    // detalhes da parede no enquadramento: relógio de parede (ponteiro anda), prateleira com potes e réstia de alho
    { const ang = (t - this.ini) * 30;
      s += camada(cam, 3, `<g transform="translate(245 -770)"><circle r="56" fill="#fff8e6" stroke="${OL}" stroke-width="8"/><circle r="50" fill="none" stroke="#c9a46a" stroke-width="4"/>` +
        Array.from({ length: 12 }, (_, i) => `<path d="M0 -44L0 -36" stroke="${OL}" stroke-width="4" transform="rotate(${i * 30})"/>`).join('') +
        `<path d="M0 0L0 -34" stroke="${OL}" stroke-width="6" stroke-linecap="round" transform="rotate(${f(ang)})"/><path d="M0 0L22 0" stroke="${OL}" stroke-width="7" stroke-linecap="round" transform="rotate(${f(ang / 12 - 60)})"/><circle r="6" fill="${OL}"/></g>` +
        rc(150, -560, 190, 16, '#7b4a2a', { ow: 5 }) + [['#e8c23a', 170], ['#d9734a', 215], ['#3f78c4', 262], ['#f4efe4', 305]].map(([c, x], i) => rc(x - 18, -560 - 56 + (i % 2) * 10, 36, 56 - (i % 2) * 10, c, { ow: 4, rx: 6 }) + rr(x - 18, -560 - 56 + (i % 2) * 10, 36, 12, '#7b4a2a', .9)).join('') +
        `<g data-anim="vento" data-px="372" data-py="-900" data-a="1.2" data-ph="3"><path d="M372 -900L372 -760" stroke="#c9a46a" stroke-width="4"/>` + Array.from({ length: 5 }, (_, i) => `<ellipse cx="${372 + (i % 2 ? 10 : -10)}" cy="${-880 + i * 26}" rx="14" ry="16" fill="#f4efe4" stroke="${OL}" stroke-width="3"/>`).join('') + '</g>');
    }
    s += juntas(cam, 3, -4, 0.4, '#8f4426', 3, .35);
    s += camada(cam, 2.2, use('c2_fogao'));
    // fumaça da chaminé e vapor das panelas
    const qF = tela(cam, 130 - 2400 * .32, -1200 * .32, 2.2), qC = tela(cam, 130 - 1950 * .32, -1120 * .32, 2.2);
    s += vapor(qF.x, qF.y, t, cam.z * 1.1, 4, 2) + vapor(qC.x, qC.y, t + .7, cam.z * .8, 3, 5);
    // brilho do fogo
    const qFogo = tela(cam, 130 - 2340 * .32, -400 * .32, 2.2);
    s += `<ellipse cx="${f(qFogo.x)}" cy="${f(qFogo.y)}" rx="${f(420 * cam.z)}" ry="${f(300 * cam.z)}" fill="url(#luzQuente)" opacity="${f(0.55 + osc(t, .23, .1) + osc(t, .37, .08))}"/>`;
    s += camada(cam, 1.4, `<g transform="translate(720 0) scale(.3)">${mesaFrente()}</g>`);
    // personagens: vó (esquerda, perto do fogão) e o protagonista criança
    const falaVo = bocaFalando(t, PAL.filter(w => w.inicio >= tUai - 0.05 && w.inicio <= tSo + 0.1), { base: 'sorriso', ganho: 1.15 });
    const fala = t >= tUai - 0.05 && t < tSo + 0.6;
    const vo = poseBase({
      hipDy: osc(t, 3, 3), lean: fala ? osc(t, 0.9, 0.02) : 0,
      head: { turn: 0.32, tilt: kf(t, [[tUai - 0.2, 0], [tUai, 0.1, 'back.out'], [tTrem - .2, 0.02], [tTrem, -0.08, 'back.out'], [tSo - .2, 0], [tSo, 0.12, 'back.out'], [tSo + .8, 0.03]]), dx: osc(t, 1.4, 3),
        face: { open: 0.95, blink: piscar(t, 11), gx: 0.6, gy: 0.3, browL: fala ? 0.5 : 0.2, browR: fala ? 0.6 : 0.2, boca: falaVo } },
      armR: { alvo: kfP(t, [[t0, P(40, 260)], [tUai - .3, P(40, 260)], [tUai, P(150, -60), 'back.out(1.7)'], [tTrem - .2, P(150, -40)], [tTrem + .1, P(170, 20), 'back.out'], [tSo - .15, P(140, 30)], [tSo + .1, P(180, -110), 'back.out(2)'], [12.2, P(170, -90)]]),
        mao: t > tUai - 0.2 ? 'aberta' : 'relax', cotovelo: 1 },
      armL: { alvo: P(-150, 120), mao: 'segura', prop: `<g transform="translate(-6 30)">${sh('M-40 -10L40 -10L46 60Q0 76 -46 60Z', '#c9cfd6')}<path d="M40 0q40 10 10 40" stroke="${OL}" stroke-width="10" fill="none"/></g>`, cotovelo: -1 },
    });
    s += atorMundo(cam, VO, vo, -0.5, 0.4);
    // criança: chega correndo? Fica ouvindo, reage a cada palavra com um pulinho e sorriso
    const reage = w => Math.max(0, 1 - Math.abs(t - w - 0.18) / 0.25);
    const pulo = Math.max(reage(tUai), reage(tTrem), reage(tSo));
    const cr = poseBase({
      hipDy: -pulo * 30 + osc(t, 2.6, 3), squash: 1 + pulo * 0.03,
      head: { turn: -0.35, tilt: osc(t, 2.2, 0.04) - pulo * 0.06, dx: osc(t, 1.2, 3), dy: -pulo * 8,
        face: { open: 1.05 + pulo * .2, blink: piscar(t, 5), gx: -0.7, gy: -0.45, browL: 0.3 + pulo * .5, browR: 0.3 + pulo * .5, boca: pulo > 0.3 ? 'sorriso' : mixBocaSafe(t) } },
      armL: { alvo: P(-60, 250), mao: 'relax' }, armR: { alvo: kfP(t, [[t0, P(40, 260)], [tSo + 0.1, P(40, 260)], [tSo + .4, P(70, 120), 'back.out']]), mao: t > tSo + .2 ? 'joia' : 'relax', cotovelo: 1 },
    });
    s += atorMundo(cam, CRIANCA, cr, 0.42, 0);
    // mesa em primeiro plano (d = −1,2) com toalha xadrez, bule e queijo
    // balões das falas
    const qB = tela(cam, -110, -600, 0.4);
    s += balao(qB.x - 40, qB.y - 40, 'Uai!', pop(t, tUai) * (t < tTrem - 0.05 ? 1 : 0), '#fff') +
      balao(qB.x + 40, qB.y - 70, 'Trem!', pop(t, tTrem) * (t < tSo - 0.05 ? 1 : 0), '#fff4c2') + balao(qB.x, qB.y - 60, 'Sô!', pop(t, tSo), '#d8f5ff');
    return s;
  },
};
function mixBocaSafe(t) { return 'fechada'; }
let _mesa = null;
function mesaFrente() {
  if (_mesa) return _mesa;
  let s = sh('M-2200 -760L2200 -760L2300 -600L-2300 -600Z', '#f4f1e8');
  s += `<clipPath id="toalha"><path d="M-2200 -760L2200 -760L2300 -600L2300 0L-2300 0L-2300 -600Z"/></clipPath><g clip-path="url(#toalha)">`;
  for (let x = -2400; x < 2400; x += 120) s += `<rect x="${x}" y="-780" width="60" height="800" fill="#d6352b" opacity=".45"/>`;
  for (let y = -760; y < 0; y += 120) s += `<rect x="-2400" y="${y}" width="4800" height="60" fill="#d6352b" opacity=".45"/>`;
  s += `</g>` + sh('M-2300 -600L2300 -600L2300 40L-2300 40Z', 'none', { ow: 8 });
  // queijo minas e rapadura
  s += sh('M-1500 -760L-1490 -880Q-1300 -930 -1110 -880L-1100 -760Q-1300 -720 -1500 -760Z', '#fbf3d6') + `<ellipse cx="-1300" cy="-882" rx="190" ry="40" fill="#fffbea" stroke="${OL}" stroke-width="6"/>`;
  s += sh('M900 -760L940 -900L1220 -900L1260 -760Z', '#a0602d') + ln(950, -860, 1230, -860, '#7a4520', 5, .7);
  _mesa = s; return s;
}

// ======================================================================================================
// CENA 3 — "E o famoso pão de queijo acompanhado de um café faria parte da sua rotina." (12,16 – 17,1)
// ======================================================================================================
function paoDeQueijo(x, y, r, seed) {
  const R = rng(seed);
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pts.push(P(x + Math.cos(a) * r * (1 + (R() - .5) * .12), y + Math.sin(a) * r * .82 * (1 + (R() - .5) * .12))); }
  let s = sh(closedPath(pts, 1), '#f0b44c', { ow: 6 });
  s += `<ellipse cx="${f(x - r * .2)}" cy="${f(y - r * .3)}" rx="${f(r * .55)}" ry="${f(r * .35)}" fill="#ffd98a" opacity=".85"/>`;
  s += `<ellipse cx="${f(x + r * .3)}" cy="${f(y + r * .35)}" rx="${f(r * .55)}" ry="${f(r * .3)}" fill="#c98a2e" opacity=".5"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${f(x + (R() - .5) * r * 1.2)}" cy="${f(y + (R() - .5) * r)}" r="${f(r * .06)}" fill="#a86a1e" opacity=".6"/>`;
  return s;
}
export const C3 = {
  id: 'c3', ini: tw('e', 3) - 0.05, fim: tw('se', 2),
  estatico: () => {
    let s = rc(-3000, -3000, 6000, 3000, '#f1dfb8', { ow: 0 }) + rc(-3000, -1050, 6000, 1050, '#e9f0f2', { ow: 0 });
    for (let x = -3000; x < 3000; x += 150) for (let y = -1050; y < 0; y += 150) s += `<rect x="${x + 6}" y="${y + 6}" width="138" height="138" fill="${(x / 150 + y / 150) % 2 ? '#cfe3ea' : '#e9f0f2'}"/><circle cx="${x + 75}" cy="${y + 75}" r="26" fill="#4d86c6" opacity=".55"/>`;
    s += rc(-3000, -1080, 6000, 40, '#4d86c6', { ow: 5 });
    s += rc(700, -2700, 1280, 1050, '#7b4a2a', { ow: 10 }) + `<rect x="760" y="-2640" width="1160" height="930" fill="#ffe1a0"/>` + A.nuvem(1200, -2400, 300, .8);
    return { c3_fundo: `<g transform="translate(0 60) scale(.32)">${s}</g>` };
  },
  quadro(t) {
    setLuz(10, -9);
    const t0 = this.ini, tPao = tw('pao'), tCafe = tw('cafe'), tRot = tw('rotina.');
    const cam = { x: kf(t, [[t0, -20], [tCafe, 40], [17.2, 20]]), y: kf(t, [[t0, -300], [17.2, -292]]), z: kf(t, [[t0, 2.7], [tCafe - 0.3, 2.75], [tCafe + 0.4, 2.95], [17.2, 2.9]]), rot: 0 };
    let s = `<rect width="${W}" height="${H}" fill="#f1dfb8"/>` + camada(cam, 3, use('c3_fundo'));
    s += `<ellipse cx="${f(tela(cam, 430, -640, 3).x)}" cy="${f(tela(cam, 430, -640, 3).y)}" rx="900" ry="700" fill="url(#luzQuente)" opacity=".6"/>`;
    // protagonista sentado atrás da mesa: pega um pão de queijo, morde e se delicia
    const pega = ease('power2.inOut')(prog(t, tPao - 0.15, tPao + 0.45));
    const morde = prog(t, tCafe + 0.35, tCafe + 0.6), mastiga = t > tCafe + 0.6 && t < tRot + 0.6;
    const delicia = prog(t, tCafe + 0.6, tCafe + 1.0);
    const naMao = t > tPao + 0.2;
    const mordido = t > tCafe + 0.55;
    const paoProp = naMao ? `<g transform="translate(18 -18)">${paoDeQueijo(0, 0, 38, 7)}${mordido ? `<circle cx="-30" cy="-22" r="20" fill="#fbe2a6" stroke="${OL}" stroke-width="5"/>` : ''}</g>` : '';
    const boca = morde > 0 && morde < 1 ? 'A' : (mastiga ? (Math.floor(t * 7) % 2 ? 'mastiga' : 'M') : (t > tPao - .2 ? 'sorriso' : 'fechada'));
    const pz = poseBase({
      hipDy: 170 + osc(t, 3, 3), lean: -0.02 + delicia * 0.05 * osc(t, 1.2, 1),
      head: { turn: kf(t, [[t0, 0.1], [tPao, 0.15], [tCafe, -0.05], [tRot, 0.05]]), tilt: delicia * 0.08 + osc(t, 1.6, .02), dx: osc(t, 1.4, 2),
        face: { open: mastiga ? lerp(1, 0.15, delicia) : 1.05, blink: piscar(t, 9), gx: lerp(0.3, -0.1, pega), gy: lerp(0.8, 0.2, pega), browL: 0.3 + delicia * .4, browR: 0.3 + delicia * .4, boca } },
      armR: { alvo: kfP(t, [[t0, P(80, 200)], [tPao - .15, P(120, 300)], [tPao + .25, P(160, 330), 'power2.out'], [tPao + .5, P(60, 120), 'power2.inOut'], [tCafe + .2, P(60, 100)], [tCafe + .45, P(-20, -140), 'power2.out'], [tCafe + .65, P(30, -60)], [tRot, P(60, 60)]]),
        mao: naMao ? 'segura' : 'aberta', cotovelo: 1, prop: paoProp },
      armL: { alvo: kfP(t, [[t0, P(-90, 220)], [tRot - .4, P(-90, 220)], [tRot, P(-130, 30), 'back.out']]), mao: t > tRot - 0.3 ? 'joia' : 'relax', cotovelo: -1 },
    });
    s += atorMundo(cam, PROTAGONISTA, pz, -0.05, 0.4);
    // mesa (d = −0,2) com cesta de pães de queijo e café coado
    let m = sh('M-2400 -780L2400 -780L2500 -620L-2500 -620Z', '#a8683a') + `<rect x="-2500" y="-620" width="5000" height="700" fill="url(#madeira)" stroke="${OL}" stroke-width="8"/>`;
    // cesta
    m += `<g transform="translate(320 0)">` + sh('M-1150 -840Q-760 -700 -370 -840L-430 -640Q-760 -560 -1090 -640Z', '#c98a4a') + `<path d="M-1110 -760Q-760 -660 -400 -760M-1090 -700Q-760 -610 -420 -700" stroke="#8a5a2a" stroke-width="6" fill="none"/></g>`;
    const paes = [[-1000, -880], [-850, -900], [-700, -890], [-560, -880], [-920, -960], [-770, -975], [-620, -960]].map(([x, y]) => [x + 320, y]);
    paes.forEach(([x, y], i) => { if (i === 4 && naMao) return; m += paoDeQueijo(x, y, 70, i + 2); });
    // bule esmaltado + xícara (café sendo servido entre "acompanhado" e "café")
    const serve = prog(t, tw('acompanhado') - 0.2, tCafe + 0.4);
    const ang = kf(t, [[t0, 0], [tw('acompanhado') - .2, 0], [tw('acompanhado') + .2, -38, 'power2.out'], [tCafe + .3, -38], [tCafe + .6, 0, 'power2.inOut']]);
    m += `<g transform="translate(560 -980) rotate(${f(ang)} 0 0)">` + sh('M-150 120Q-170 -60 -90 -110L90 -110Q170 -60 150 120Z', '#f5f2ea') + `<path d="M-120 0Q0 30 120 0" stroke="#3f78c4" stroke-width="18" fill="none"/>` +
      sh('M140 -20Q260 -60 280 -150L300 -150Q290 -30 150 40Z', '#f5f2ea', { ow: 6 }) + `<path d="M-150 -20Q-260 0 -230 80Q-210 120 -150 90" stroke="${OL}" stroke-width="26" fill="none"/><path d="M-150 -20Q-260 0 -230 80Q-210 120 -150 90" stroke="#f5f2ea" stroke-width="12" fill="none"/>` +
      rc(-100, -150, 200, 50, '#3f78c4', { ow: 6, rx: 14 }) + `</g>`;
    const xic = P(1020, -800), nivel = serve;
    if (ang < -20) { const bico = P(700 + 290 * Math.cos(ang * Math.PI / 180) + 150 * Math.sin(-ang * Math.PI / 180), -980 - 150 + 290 * Math.sin(ang * Math.PI / 180) * -0.2);
      m += `<path d="M${f(870)} ${f(-1180)}Q${f(980)} ${f(-1110)} ${f(1010)} ${f(-850)}" stroke="#4a2510" stroke-width="20" fill="none" stroke-linecap="round" opacity=".95"/>`; }
    m += sh(`M${xic.x - 120} ${xic.y - 130}L${xic.x + 120} ${xic.y - 130}Q${xic.x + 110} ${xic.y} ${xic.x} ${xic.y + 10}Q${xic.x - 110} ${xic.y} ${xic.x - 120} ${xic.y - 130}Z`, '#fffdf6');
    m += `<ellipse cx="${xic.x}" cy="${xic.y - 130}" rx="120" ry="24" fill="#4a2510" opacity="${f(0.25 + nivel * .75)}" stroke="${OL}" stroke-width="5"/>`;
    m += `<path d="M${xic.x + 115} ${xic.y - 100}q60 0 40 50q-20 30 -50 25" stroke="${OL}" stroke-width="22" fill="none"/><path d="M${xic.x + 115} ${xic.y - 100}q60 0 40 50q-20 30 -50 25" stroke="#fffdf6" stroke-width="10" fill="none"/>`;
    m += `<ellipse cx="${xic.x}" cy="${xic.y + 20}" rx="190" ry="30" fill="#fffdf6" stroke="${OL}" stroke-width="6"/>`;
    s += camada(cam, -0.2, `<g transform="translate(0 70) scale(.3)">${m}</g>`);
    // vapor do café e dos pães
    const qx = tela(cam, xic.x * .3, (xic.y - 160) * .3 + 70, -0.2), qp = tela(cam, -440 * .3, -1000 * .3 + 70, -0.2);
    if (nivel > 0.3) s += vapor(qx.x, qx.y, t, 1.1, 4, 3);
    s += vapor(qp.x, qp.y, t + .3, 1.2, 4, 8);
    // corações/estrelinhas de deleite
    if (delicia > 0) for (let i = 0; i < 3; i++) { const u = ((t - tCafe - .6) * 0.8 + i / 3) % 1, q = tela(cam, -40 + i * 50, -480 - u * 90, 0.4);
      s += `<path transform="translate(${f(q.x)} ${f(q.y)}) scale(${fs(1.2 * (1 - u) * delicia)})" d="M0 12C-30 -10 -18 -34 0 -18C18 -34 30 -10 0 12Z" fill="#ff6b6b" stroke="${OL}" stroke-width="4"/>`; }
    // rótulo "PÃO DE QUEIJO + CAFÉ"
    const k = pop(t, tPao) * (1 - prog(t, tRot + 0.3, tRot + .6));
    if (k > 0) s += `<g transform="translate(540 330) scale(${fs(k)})"><rect x="-380" y="-70" width="760" height="130" rx="40" fill="#ffd23f" stroke="${OL}" stroke-width="9"/><text x="0" y="22" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="66" fill="${OL}">pão de queijo + café</text></g>`;
    return s;
  },
};

// ======================================================================================================
// CENA 4 — Belo Horizonte: montanhas, prédios, trânsito, ônibus lotado (17,1 – 26,28)
// ======================================================================================================
const PAL_PREDIOS = [
  { cor: '#f1e6d2', corS: '#c9b89a', topo: '#8a7a64', vidro: '#4f86bd', terreo: '#5a4a3c', caixa: 1 }, { cor: '#c96a3c', corS: '#9a4d29', topo: '#6b3a22', vidro: '#5a90c6' },
  { cor: '#e9eef2', corS: '#b8c2cc', topo: '#6a7480', vidro: '#3f74ad', caixa: 1 }, { cor: '#f2c46a', corS: '#c99a44', topo: '#8a6a2c', vidro: '#4f86bd' },
  { cor: '#8fb3c9', corS: '#6a8ea6', topo: '#3f5a6c', vidro: '#2f5f8f', caixa: 1 }, { cor: '#ded3c3', corS: '#b0a491', topo: '#6f6455', vidro: '#4f86bd' },
];
export const C4 = {
  id: 'c4', ini: tw('se', 2), fim: tw('apesar'),
  estatico: () => {
    const o = {};
    // Serra do Curral (d = 3000): relevo real ~500 m acima da cidade → altura coerente pela perspectiva
    o.c4_serra = A.serra(-6e5, 6e5, 0, 270000, 31, ['#6a9a68', '#4b7a4f', '#8cbc74']);
    // bairros distantes (d = 400)
    let dist = ''; const R = rng(5);
    for (let x = -60000; x < 60000; x += 2600 + R() * 2400) { const w = 2400 + R() * 3000, h = (8 + R() * 20) * 900; dist += rc(x, -h, w, h, ['#b9c7d6', '#a9b9cb', '#c7d1dc'][Math.floor(R() * 3)], { ow: 18 }); for (let j = 0; j < h / 1200; j++) dist += rr(x + 300, -h + 400 + j * 1200, w - 600, 260, '#8fa3ba', .6); }
    o.c4_dist = dist;
    // prédios altos (d = 34), térreo comercial — 10 a 22 andares
    let pr = ''; let x = -16000; let i = 0;
    x = -30000; while (x < 30000) { const w = (12 + R() * 8) * PXM, n = (i % 3 === 1 ? 7 : 12) + Math.floor(R() * 12); pr += A.predio(x, w, n, PAL_PREDIOS[i % PAL_PREDIOS.length], 40 + i, { luzes: .15 }); x += w + (2 + R() * 4) * PXM; i++; }
    o.c4_predios = pr;
    // árvores da calçada de trás (d = 10)
    let arv = ''; for (let k = -12; k < 12; k++) arv += A.arvore(k * 9 * PXM + 400, (5 + (k % 3)) * PXM, 60 + k);
    o.c4_arv = arv;
    // postes (d = −0,8, primeiro plano) a cada 30 m
    let po = ''; for (let k = -6; k < 6; k++) { const px = k * 30 * PXM + 1400; po += rc(px - 30, -10 * PXM, 60, 10 * PXM, '#8a8f96', { ow: 6 }) + `<path d="M${px} ${-9.6 * PXM}q 300 -120 520 -40" stroke="${OL}" stroke-width="40" fill="none"/><path d="M${px} ${-9.6 * PXM}q 300 -120 520 -40" stroke="#8a8f96" stroke-width="26" fill="none"/>` + rc(px + 470, -9.55 * PXM, 160, 60, '#ffe7a3', { ow: 6, rx: 20 }); }
    o.c4_postes = po;
    // mobiliário da calçada de trás (d = 13): vasos, lixeiras, hidrante, ponto de ônibus, postes de rede com fiação
    let mob = ''; const xsP = [];
    for (let k = -8; k < 8; k++) { const bx = k * 14 * PXM; xsP.push(bx + 2 * PXM); mob += D.posteRede(bx + 2 * PXM); if (k % 2) mob += D.vaso(bx + 6 * PXM, 170, '#b8643a', '#4f9a3c', 30 + k); else mob += D.lixeira(bx + 7 * PXM); if (k % 3 === 0) mob += D.hidrante(bx + 10 * PXM); }
    mob += D.fios(xsP);
    o.c4_mob = mob;
    let fr = D.canteiro(-2600, 600, 81) + D.canteiro(180, 600, 83) + D.banco(-9000) + D.banco(7000);
    o.c4_frente = fr;
    return o;
  },
  quadro(t) {
    setLuz(-12, -9);
    const t0 = this.ini, tMont = tw('montanhas,'), tPred = tw('predios'), tTran = tw('transito'), tOni = tw('onibus');
    // câmera: abre nas montanhas, desce pelos prédios e pousa na rua acompanhando o protagonista (tilt + zoom)
    const anda = this._anda ||= caminhada({ x0: -2600, t0: tTran - 1.6, n: 12, frente: 1, periodo: 0.5, comprimento: 250 });
    const st = anda.estado(t), xAtor = st.hipX * K_RIG;
    const segue = ease('power2.inOut')(prog(t, tPred, tTran + .2));
    const cam = {
      x: lerp(kf(t, [[t0, -1600], [tPred, -900]]), xAtor + 120, segue),
      y: kf(t, [[t0, -1500], [tMont + .4, -1700, 'power1.inOut'], [tPred + .3, -1600, 'power2.inOut'], [tTran + .2, -360, 'power2.inOut'], [26.4, -350]]),
      z: kf(t, [[t0, 0.42], [tMont + .4, 0.46], [tPred + .3, 0.5, 'power2.inOut'], [tTran + .2, 1.25, 'power2.inOut'], [26.4, 1.32]]), rot: 0,
    };
    let s = A.OL && `<rect width="${W}" height="${H}" fill="url(#ceuDia)"/>`;
    s += `<circle cx="${f(200)}" cy="${f(300)}" r="380" fill="url(#solG)"/>`;
    for (let i = 0; i < 4; i++) { const q = tela(cam, -60000 + i * 40000 + t * 900, -110000 - i * 15000, 900); s += A.nuvem(q.x, q.y, 520 * Math.max(.5, cam.z)); }
    s += camada(cam, 1500, use('c4_serra'));
    s += chao(cam, 1500, 110, '#8fb87a');
    s += camada(cam, 400, use('c4_dist'));
    s += chao(cam, 400, 110, '#9aa7b0', undefined, undefined, 'opacity=".85"');
    // névoa atmosférica sobre o fundo
    s += D.passaros(t - t0, -100, 560, 5, .9, 60, 3);
    s += `<rect width="${W}" height="${H}" fill="#cfe6f5" opacity=".18"/>`;
    s += camada(cam, 110, use('c4_predios'));
    // calçada de trás, rua, faixa, calçada da frente
    s += chao(cam, 110, 14, '#b8b3a6') + chao(cam, 14, 12, '#cfc6b6') + juntas(cam, 14, 12, 2, '#a89f8f', 3, .5);
    s += chao(cam, 12, 2.4, '#4a4d55') + linhaChao(cam, 7.2, '#f2c94c', 26, -20000, 20000, .9, `${f(60 * cam.z)} ${f(50 * cam.z)}`);
    s += linhaChao(cam, 12, '#e9e2d4', 60) + linhaChao(cam, 2.4, '#e9e2d4', 60);
    s += camada(cam, 13, use('c4_mob'));
    // pedestres na calçada de trás (pés travados, módulo de locomoção)
    const pa = this._pedA ||= caminhada({ x0: -9000, t0: t0, n: 28, frente: 1, periodo: .55, comprimento: 240 });
    const pb = this._pedB ||= caminhada({ x0: 9000, t0: t0 + .4, n: 28, frente: -1, periodo: .5, comprimento: 230 });
    for (const [pe, e, sem] of [[pa, PED1, 71], [pb, PED2, 72]]) { const sp = pe.estado(t);
      s += atorMundo(cam, e, poseBase({ ...sp, head: { turn: sp.turn * .8, tilt: osc(t, 1.1, .02), face: { open: 1, blink: piscar(t, sem), gx: pe.frente * .4, boca: 'fechada' } } }), 0, 12.8); }
    s += camada(cam, 10.5, use('c4_arv'));
    // trânsito: carros nas duas mãos + ônibus lotado
    const R = rng(9); const faixa = { 9.2: '', 5.2: '' };
    for (let i = 0; i < 14; i++) {
      const mao = i % 2, d = mao ? 9.2 : 5.2, v = (mao ? -1 : 1) * (8 + R() * 4) * PXM, x = (-20 + i * 6) * PXM + v * (t - t0) * 0.35;
      faixa[d] += A.carro(x, PXM, ['#d94b3c', '#3f78c4', '#f2f2f2', '#2b2b30', '#f2b632', '#5aa65e'][i % 6], mao ? -1 : 1);
    }
    s += camada(cam, 9.2, faixa[9.2]);
    const xOni = xAtor + kf(t, [[t0, -30 * PXM], [tOni - 1.2, -12 * PXM, 'none'], [tOni + .4, 0, 'power1.out'], [26.4, 7 * PXM, 'power1.in']]);
    s += camada(cam, 5.2, faixa[5.2] + A.onibus(xOni, PXM, '#f2b632', 12, 4));
    // buzinas
    if (t > tTran && t < tTran + 1.4) { const q = tela(cam, 400 + 3 * PXM, -2.4 * PXM, 5.2); s += balao(q.x, q.y, 'Bi-bi!', pop(t, tTran + .2) * (t < tTran + 1.2 ? 1 : 0), '#fff', 52, 1); }
    // protagonista caminhando pela calçada (pés travados) — chega na cena junto com o trânsito
    const olhaOni = prog(t, tOni - 0.4, tOni + .2);
    const pz = poseBase({ ...st, head: { turn: lerp(0.45, -0.2, olhaOni), tilt: osc(t, 1, .02), dx: -st.hipDy * .1, dy: st.hipDy * .2,
      face: { open: 1 + olhaOni * .2, blink: piscar(t, 13), gx: lerp(.5, -.3, olhaOni), gy: lerp(0, -.3, olhaOni), browL: olhaOni * .6, browR: olhaOni * .6, boca: olhaOni > .5 ? 'susto' : 'fechada' } } });
    s += chao(cam, 2.4, -11.5, '#d6cfc2') + juntas(cam, 2.4, -6, 1.5, '#b2aa9b', 3, .6) + linhaChao(cam, 2.4, OL, 10, -20000, 20000, .5);
    s += D.quadChao(cam, -20000, 20000, 2.4, 2.0, '#bdb5a6') + D.pisoTatil(cam, 1.25) + D.manchas(cam, -20000, 20000, 2.2, -3, 41, 90, ['#a39a8a', '#8f8676', '#c9c1b2'], 50, .35);
    for (const bx of [-12, 6, 24]) s += D.bueiro(cam, bx * PXM, 2.15);
    s += D.ladrilhos(cam, 2.0, -11, 1.2, .8, '#a99f8f', 3, .55);
    s += D.manchas(cam, -20000, 20000, 1.8, -2, 42, 60, ['#7a9a3c', '#a8862f', '#6a7f2a'], 16, .8);   // folhas caídas
    s += atorMundo(cam, PROTAGONISTA, pz, 0, 0);
    s += camada(cam, -0.8, use('c4_postes'));
    s += camada(cam, -2.6, use('c4_frente'));
    // títulos contextuais
    const kBH = pop(t, t0 + 0.6) * (1 - prog(t, tMont + 0.4, tMont + 0.8));
    if (kBH > 0) s += `<g transform="translate(540 420) scale(${fs(kBH)})"><rect x="-370" y="-86" width="740" height="150" rx="44" fill="#fff" stroke="${OL}" stroke-width="10"/><text x="0" y="22" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="80" fill="#1f5fa8">Belo Horizonte</text></g>`;
    return s;
  },
};
