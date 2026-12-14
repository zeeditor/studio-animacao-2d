// Decupagem animada: cada cena = { ini, fim, entrada, draw(t) } com t GLOBAL (segundos da narração).
import { P, f, lerp, clamp, prog, kf, step, E, wob, piscar, rad, OL, g, tr, circ, elip, forma, tubo, rng, poli, suave, uid } from './util.js';
import * as B from './boneco.js';
import * as C from './cenarios.js';
import * as A from './ambiente.js';
import { criarMundo } from '/lib/web/escala.js';
import { passosRegulares, criarPassos } from '/lib/web/locomocao.js';

export const MUNDO = criarMundo({ pxPorMetro: 100, alturaOlho: 1.5, distancia: 12, largura: 1080, altura: 1920 });
const W = 1080, H = 1920;
const cam0 = (x, chaoTela, z, mao = 1) => { const m = A.mao(mao * 4 / z); return { x: x + m.x, y: -(chaoTela - 960) / z + m.y, z }; };   // câmera (com leve deriva de câmera na mão)
const L = (cam, d, s) => `<g transform="${MUNDO.camada(cam, MUNDO.p(d))}">${s}</g>`;
const tela = (cam, d, pt) => MUNDO.paraTela(pt, cam, MUNDO.p(d));
function chao(cam, cores) {                                         // plano do chão (tela), do horizonte para baixo
  const hy = tela(cam, 500, P(0, 0)).y;
  return C.gradV(cores, -50, hy, W + 100, H - hy + 50);
}
const ceu = (cores) => C.gradV(cores, 0, 0, W, H);

// ------------------------------------------------------------ protagonista: etiqueta diegética acima da cabeça
function etq(texto, top, k = 1, cor = '#1C1A2A') {
  if (k <= 0) return '';
  return g(`translate(0 ${f(top - 14)}) scale(${f(E.back(clamp(k)))})`, C.etiqueta(0, 0, texto, { tam: 10, cor, icone: C.iconePin }));
}
/** Coloca um personagem (de frente) no mundo. */
function pessoa(D, pose, x, { s = 1, sombra = true, tag = null, tagK = 1, tagCor, luz = null } = {}) {
  const r = B.boneco(D, pose);
  let o = (sombra ? B.sombraChao(0, D.prop.quadril * 1.15, 0.3) + B.sombraChao(0, D.prop.quadril * 0.7, 0.18) : '') + (luz ? `<g filter="url(#${luz})">${r.svg}</g>` : r.svg);
  if (tag) o += etq(tag, r.juntas.topo - (pose.pulo || 0), tagK, tagCor);
  return g(tr(x, 0, s), o);
}
const idle = (t, seed = 1, base = {}) => ({ blink: piscar(t, seed), respira: (Math.sin(t * 2.2 + seed) + 1) / 2, headRot: wob(t, seed, 1.6), ...base });

// ------------------------------------------------------------ HUD (canto superior direito, como nas referências)
export function hud(texto, k = 1, valorCor = '#FFD23F') {
  if (k <= 0) return '';
  const x = 1012, y = 300, w = 330, h = 104;
  let s = `<rect x="${x - w}" y="${y - h / 2}" width="${w}" height="${h}" rx="22" fill="#15131F" stroke="#05040A" stroke-width="5" opacity=".94"/>`;
  s += C.txt(x - w + 30, y - 12, 'NASCEU EM', 26, '#A7AEC4', { anchor: 'start', ls: 1 });
  s += g(tr(x - 46, y - 18, 1.4), C.iconePin);
  s += C.txt(x - w + 30, y + 34, texto, 46, valorCor, { anchor: 'start' });
  return g(`translate(${f((1 - E.out(clamp(k))) * 380)} 0)`, s);
}

// ============================================================ CAMINHADAS (pés travados, validadas)
function criarCaminhada(D, { x0, t0, periodo, passoFr = 0.65, frente = 1, n = 12, primeiro = 'N' }) {
  const Lp = D.prop.perna, comp = Lp * passoFr, bal = periodo * 0.8;
  const passos = passosRegulares({ inicio: x0, comprimento: comp, periodo, t0, de: -2, ate: n, pes: primeiro === 'N' ? ['N', 'F'] : ['F', 'N'], frente, angContato: -0.28 });
  const pe = criarPassos(passos, B.PE_GEO, { balanco: bal, saida: periodo * 0.32, angSaida: 0.42, elevacao: Lp * 0.13, frente, contato: periodo * 0.2 });
  const v = comp / periodo;
  const quadril = t => {
    const fase = (t - t0) / periodo;
    const x = x0 + frente * (fase - 0.5) * comp;
    const y = -(5 + Lp * (0.925 + 0.03 * (1 - Math.cos(2 * Math.PI * fase)) / 2));
    return P(x, y);
  };
  return { pe, quadril, v, comp, D, frente, t0, periodo };
}
function desenhaCaminhada(cw, t, rostoP = {}) {
  const q = cw.quadril(t), eN = cw.pe('N', t), eF = cw.pe('F', t);
  const braco = clamp((eN.tornozelo.x - q.x) / (cw.comp * 0.6), -1, 1) * cw.frente * -1;
  const r = B.bonecoPerfil(cw.D, { quadril: q, tornN: eN.tornozelo, tornF: eF.tornozelo, angN: eN.ang, angF: eF.ang, frente: cw.frente, braco: braco * 0.9, p: rostoP });
  return { svg: B.sombraChao(q.x, 26, 0.22) + r.svg, juntas: r.juntas, q, eN, eF };
}
export const CAMINHADAS = {};

// ============================================================ CENAS
const S = [];
const cena = (ini, fim, entrada, draw) => S.push({ ini, fim, entrada, draw });

// ---------------- sala (abertura e fechamento): parede texturizada, janela, estante, luminária, piso de tábuas
function sala(t, { mapa = true, pin = 0 } = {}) {
  let par = `<rect x="-900" y="-900" width="1800" height="900" fill="#F3E6CF"/><rect x="-900" y="-900" width="1800" height="900" fill="url(#textura)"/>`;
  for (let i = -8; i < 9; i++) par += `<path d="M${i * 60} -900V-110" stroke="#EADBC0" stroke-width="4"/>`;
  par += `<rect x="-900" y="-110" width="1800" height="110" fill="#D9C4A0"/><rect x="-900" y="-110" width="1800" height="110" fill="url(#txMadeira)"/>` + `<path d="M-900 -110H900M-900 -96H900" stroke="${OL}" stroke-width="3"/>`;
  // janela à direita (luz da manhã): céu, nuvens que passam, coqueiro balançando, cortina
  const ceuJ = `<rect x="-80" y="-170" width="160" height="230" fill="#9FD7F0"/><rect x="-80" y="-10" width="160" height="70" fill="#7CC46A"/>`;
  par += g(tr(205, -300), `<clipPath id="cjan"><rect x="-80" y="-170" width="160" height="230"/></clipPath><g clip-path="url(#cjan)">${ceuJ}${C.nuvem(-120 + (t * 14) % 260, -120, 0.42)}<g transform="translate(10 40) scale(.38)">${C.palmeira(0, 520, t, { seed: 4 })}</g></g>` +
    `<path d="M-80 -170H80V60H-80Z" fill="none" stroke="${OL}" stroke-width="6"/><path d="M0 -170V60M-80 -55H80" stroke="#F3EDE0" stroke-width="8"/>` +
    forma(`M-96 60H96V76H-96Z`, '#F3EDE0', 3) + A.cortina(-100, -190, 60, 250, t, '#E07A5F', 1) + forma(`M-110 -196H110V-184H-110Z`, '#8C5A35', 2));
  // estante à esquerda com livros e potes
  par += A.prateleira(-190, -235, 150, t, [A.livro('#2D7FD0'), A.livro('#E2463C', 48, 12), A.livro('#F4C430', 58), A.livro('#2F7D4F', 44, 12, -12), A.potinho('#7A4FA0')]);
  par += A.prateleira(-190, -150, 150, t, [A.potinho('#2F7D4F'), A.livro('#8E5A7A', 50), A.livro('#33507C', 56), A.panela('#C9573F')]);
  // mapa do Brasil emoldurado
  if (mapa) {
    par += forma(`M-124 -399H124V-211H-124Z`, '#1c1720', 0, 'opacity=".18" transform="translate(8 10)"') + forma(`M-120 -395H120V-215H-120Z`, '#C69C6D', 4) + forma(`M-110 -385H110V-225H-110Z`, '#F1E3C4', 2);
    for (let i = 1; i < 6; i++) par += `<path d="M${-110 + i * 36.7} -385V-225M-110 ${-385 + i * 26.7}H110" stroke="#D9C9A6" stroke-width="1.2"/>`;
    par += g(tr(0, -305, 1), C.mapaBrasil(3.7, { outros: 0.8, destaque: 0 }));
    par += g(tr(88, -248), `<circle r="16" fill="none" stroke="#8C5A35" stroke-width="2"/><path d="M0 -14L4 0L0 14L-4 0Z" fill="#C9573F"/>`);
    if (pin > 0) par += g(tr(C.geo(-49, -20, 3.7).x, -305 + C.geo(-49, -20, 3.7).y - (1 - E.bounce(pin)) * 50, 0.4), C.pin(0, 0, 1, '#2D7FD0') + C.txt(0, -40, '?', 28, '#2D7FD0'));
  }
  // luminária pendente (acesa, oscila)
  const la = Math.sin(t * 1.1) * 2;
  par += g(`translate(-60 -490) rotate(${f(la)})`, `<path d="M0 0V60" stroke="#2A2A33" stroke-width="3"/>` + forma(`M-28 90L-16 60H16L28 90Z`, '#2F7D4F', 2.4) + C.brilhoRadial(0, 100, 90, '#FFE7A0', 0.6) + elip(0, 92, 12, 4, '#FFF6D0', 0));
  return par;
}
function pisoSala(cam) {
  let s = chao(cam, [[0, '#C79B6B'], [1, '#A97F52']]);
  let tab = '';
  for (let j = 0; j < 8; j++) { const y = 8 + j * j * 6 + j * 8; tab += `<path d="M-900 ${y}H900" stroke="#8E6A44" stroke-width="${f(1.5 + j * 0.4)}" opacity=".6"/>`;
    for (let i = -12; i < 12; i++) tab += `<path d="M${i * 90 + (j % 2) * 45} ${y}v${f(6 + j * 4)}" stroke="#8E6A44" stroke-width="1.5" opacity=".45"/>`; }
  return s + L(cam, 0, tab + `<rect x="-900" y="0" width="1800" height="500" fill="url(#txMadeira)" opacity=".5"/>`);
}

// ---------------- S1 · 0,00–2,80 · gancho: "E se você, em vez de nascer no seu estado,"
cena(0, 2.8, 'corte', t => {
  const cam = cam0(kf(t, [[0, 8], [2.8, 0, 'io']]), 1750, kf(t, [[0, 3.5], [2.8, 4.1, 'out']]));
  let s = ceu([[0, '#BFE3F2'], [1, '#EAF6FA']]);
  s += L(cam, 1.5, sala(t, { pin: prog(t, 1.9, 2.3) }));
  s += pisoSala(cam);
  s += L(cam, 1.5, `<rect x="-900" y="0" width="1800" height="16" fill="#9C7650"/>`);
  s += L(cam, 0.3, g(tr(0, -28), A.tapete(0, 150)));
  s += A.raios(1080, 520, t, { ang: 150, abre: 30, n: 6, op: 0.14, seed: 2 });
  // protagonista: aponta para o espectador ("você") e depois para o mapa ("seu estado")
  const aponta = kf(t, [[0.15, 0], [0.45, 1, 'back'], [1.5, 1], [1.8, 0]]), mapa = kf(t, [[1.7, 0], [2.0, 1, 'back']]);
  const pose = idle(t, 3, {
    brow: t < 1.7 ? 'feliz' : 'pensando', boca: t < 1.7 ? 'sorriso' : 'leve', abre: 0.6,
    bD: { o: lerp(12, 55, aponta), c: lerp(-8, 25, aponta) }, maoD: aponta > 0.5 ? 'aponta' : 'relax',
    bE: { o: lerp(12, 150, mapa), c: lerp(-8, 10, mapa) }, maoE: mapa > 0.5 ? 'aponta' : 'relax',
    look: { x: mapa * -0.6, y: mapa * -0.8 }, headRot: -mapa * 8 + wob(t, 2, 1.5), virar: -mapa * 0.3, lean: aponta * 3 - mapa * 2,
  });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'SEU ESTADO', tagK: prog(t, 0.4, 0.8) }));
  // primeiro plano desfocado: planta e braço do sofá
  s += `<g filter="url(#dof3)">` + L(cam, -1.4, A.vaso(-150, 1.6, t, { seed: 5, cor: '#C9573F' }) + forma(`M120 0V-80Q120 -110 160 -110H260V0Z`, '#33507C', 3)) + `</g>`;
  s += A.particulas(t, { seed: 4, n: 26, x0: 300, x1: 1080, y0: 300, y1: 1300, cor: '#FFF6D8', vel: 12, op: 0.55 });
  s += A.gradacao({ chave: [900, 420], cor: '#FFE7B0', op: 0.25, opBase: 0.22 });
  return s;
});

// ---------------- S2 · 2,80–4,85 · "tivesse nascido no Maranhão?"
function confete(t, t0, { seed = 9, n = 70 } = {}) {
  const r = rng(seed), lt = t - t0; let s = '';
  if (lt < 0) return '';
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1, x0 = lado > 0 ? 1100 : -20, vx = -lado * (250 + r() * 650), vy = -(300 + r() * 700), c = ['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0', '#F08BB0', '#FFFFFF'][i % 6];
    const x = x0 + vx * lt + Math.sin(lt * 5 + i) * 18, y = 980 + vy * lt + 900 * lt * lt;
    s += `<rect x="${f(x)}" y="${f(y)}" width="${f(10 + r() * 8)}" height="${f(16 + r() * 10)}" fill="${c}" stroke="${OL}" stroke-width="1.5" transform="rotate(${f(lt * 500 * (r() - 0.5) + i * 30)} ${f(x)} ${f(y)})"/>`;
  }
  return s;
}
cena(2.8, 4.85, 'corte', t => {
  if (t < 4.05) {
    // close no mapa: quadro de cortiça, papel envelhecido; o pin viaja até o Maranhão, que acende
    const k = prog(t, 2.8, 3.9), z = lerp(1.0, 1.9, E.io(k));
    const ma = C.geo(-45.3, -5.0, 14), cx = lerp(0, ma.x, E.io(k)), cy = lerp(0, ma.y, E.io(k));
    let s = `<rect width="${W}" height="${H}" fill="#B98A5A"/>`;
    let m = `<rect x="-1400" y="-1500" width="2800" height="3000" fill="#C49763"/><rect x="-1400" y="-1500" width="2800" height="3000" fill="url(#txAreia)"/><rect x="-1400" y="-1500" width="2800" height="3000" fill="url(#textura)"/>`;
    m += `<rect x="-610" y="-690" width="1240" height="1300" fill="#1c1720" opacity=".22" transform="translate(14 18)"/>` + forma(`M-610 -690H630V610H-610Z`, '#F1E3C4', 4) + `<rect x="-610" y="-690" width="1240" height="1300" fill="url(#papel)" opacity=".55"/>`;
    for (let i = 1; i < 12; i++) m += `<path d="M${-610 + i * 103} -690V610M-610 ${-690 + i * 108}H630" stroke="#D9C9A6" stroke-width="2"/>`;
    for (const [x, y] of [[-590, -670], [610, -670], [-590, 590], [610, 590]]) m += circ(x, y, 13, '#E2463C', 2.5) + circ(x - 4, y - 4, 4, '#FFB3A8', 0);
    m += g(tr(470, 450, 1.6), `<circle r="60" fill="#F7EDD6" stroke="#8C5A35" stroke-width="3"/><path d="M0 -54L10 0L0 54L-10 0Z" fill="#C9573F" stroke="${OL}" stroke-width="2"/><path d="M-54 0L0 -8L54 0L0 8Z" fill="#8C5A35"/>` + C.txt(0, -64, 'N', 22, '#8C5A35'));
    const acende = prog(t, 3.55, 3.9);
    m += C.mapaBrasil(14, { outros: 0.8, destaque: acende });
    // rota tracejada do pin
    const pp = E.io(prog(t, 2.95, 3.6)), a0 = C.geo(-49, -20, 14);
    let rota = '';
    for (let i = 0; i <= 24; i++) { const kk = i / 24 * pp; const x = lerp(a0.x, ma.x, kk), y = lerp(a0.y, ma.y, kk) - Math.sin(Math.PI * kk) * 120; rota += (i ? 'L' : 'M') + f(x) + ' ' + f(y); }
    if (pp > 0) m += `<path d="${rota}" fill="none" stroke="#2D7FD0" stroke-width="7" stroke-dasharray="16 12" stroke-linecap="round" opacity=".85"/>`;
    if (acende > 0) m += `<g opacity="${f(acende * (0.5 + 0.5 * Math.sin(t * 14)))}">${C.brilhoRadial(ma.x, ma.y, 160, '#FFE36A', 0.8)}</g>`;
    for (let i = 0; i < 3 && acende > 0; i++) { const kk = ((t - 3.55) * 1.4 + i / 3) % 1; m += `<circle cx="${f(ma.x)}" cy="${f(ma.y)}" r="${f(30 + kk * 150)}" fill="none" stroke="#E2463C" stroke-width="5" opacity="${f((1 - kk) * acende)}"/>`; }
    const pinPos = P(lerp(a0.x, ma.x, pp), lerp(a0.y, ma.y, pp) - Math.sin(Math.PI * pp) * 120);
    m += elip(pinPos.x + 8, lerp(a0.y, ma.y, pp) + 6, 16, 5, OL, 0, 'opacity=".25"');
    m += g(tr(pinPos.x, pinPos.y, 1.3), C.pin(0, 0, 1, acende > 0.5 ? '#E2463C' : '#2D7FD0'));
    if (acende > 0) m += g(tr(ma.x + 10, ma.y + 130, E.back(acende) * 1.2), C.etiqueta(0, 0, 'MARANHÃO', { tam: 34, cor: '#E2463C', borda: '#FFD9D0' }));
    const dr = A.mao(1.2);
    s += g(`translate(${f(540 + dr.x)} ${f(840 + dr.y)}) scale(${f(z)}) translate(${f(-cx)} ${f(-cy)})`, m);
    s += A.gradacao({ chave: [540, 700], cor: '#FFE7B0', op: 0.3, opBase: 0.35 });
    return s + hud('???', prog(t, 3.0, 3.4), '#A7AEC4');
  }
  // reação: susto/alegria com salto, etiqueta troca para MARANHÃO
  const cam = cam0(0, 1760, 4.4);
  let s = C.gradV([[0, '#FFE08A'], [1, '#F6B84B']], 0, 0, W, H);
  for (let i = 0; i < 16; i++) { const a = rad(i * 22.5 + t * 20); s += `<path d="M540 760L${f(540 + Math.cos(a) * 1400)} ${f(760 + Math.sin(a) * 1400)}L${f(540 + Math.cos(a + 0.12) * 1400)} ${f(760 + Math.sin(a + 0.12) * 1400)}Z" fill="#FFF1B8" opacity=".55"/>`; }
  // retícula (meio-tom) de HQ
  let ret = ''; for (let j = 0; j < 22; j++) for (let i = 0; i < 13; i++) { const x = i * 90 + (j % 2) * 45, y = j * 90, d = Math.hypot(x - 540, y - 760) / 1100; ret += `<circle cx="${x}" cy="${y}" r="${f(clamp(d) * 14)}" fill="#E8A33C"/>`; }
  s += `<g opacity=".35">${ret}</g>`;
  s += C.brilhoRadial(540, 760, 520, '#FFFFFF', 0.55);
  const lt = t - 4.05, pul = kf(lt, [[0, 0], [0.12, 0], [0.32, 30, 'out'], [0.55, 0, 'in'], [0.62, 0]]);
  const sq = kf(lt, [[0, 1], [0.12, 0.86, 'out'], [0.3, 1.08], [0.55, 1.0], [0.6, 0.9], [0.75, 1, 'out']]);
  // linhas de impacto
  if (lt > 0.1) for (let i = 0; i < 12; i++) { const a = rad(i * 30 + 15), k2 = prog(lt, 0.1, 0.4); s += `<path d="M${f(540 + Math.cos(a) * (250 + k2 * 120))} ${f(820 + Math.sin(a) * (250 + k2 * 120))}l${f(Math.cos(a) * 70)} ${f(Math.sin(a) * 70)}" stroke="${OL}" stroke-width="9" stroke-linecap="round" opacity="${f(1 - k2)}"/>`; }
  const pose = idle(t, 3, { brow: 'surpreso', boca: lt < 0.12 ? 'o' : 'sorriso', abre: 1, pupila: 0.85, pulo: pul, squash: sq, rubor: 0.5,
    bE: { o: lerp(12, 150, E.back(prog(lt, 0.1, 0.35))), c: 20 }, bD: { o: lerp(12, 150, E.back(prog(lt, 0.1, 0.35))), c: 20 }, maoE: 'aberta', maoD: 'aberta' });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: lt < 0.2 ? 'SEU ESTADO' : 'MARANHÃO', tagK: lt < 0.2 ? 1 : prog(lt, 0.2, 0.45), tagCor: lt < 0.2 ? '#1C1A2A' : '#E2463C' }));
  s += confete(t, 4.15);
  s += A.gradacao({ chave: [540, 760], cor: '#FFF3C4', op: 0.2, opBase: 0.2 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S3 · 4,85–8,90 · "Desde pequeno, provavelmente estaria acostumado com o calor intenso,"
cena(4.85, 8.9, 'puff', t => {
  const lt = t - 4.85;
  const cam = cam0(kf(t, [[4.85, -15], [8.9, 15, 'lin']]), 1760, kf(t, [[4.85, 3.6], [8.9, 4.15, 'sine']]));
  let s = ceu([[0, '#FFB648'], [0.5, '#FFD77A'], [1, '#FFF0C2']]);
  s += C.sol(860, 470, 110, t);
  s += C.calor(540, 1200, 900, 400, t, '#FF9A3C', 0.35);
  // fundo distante (desfocado): casario e morro
  let longe = C.duna(0, 5000, 420, '#D9A867', '#C99456') + [...Array(9)].map((_, i) => C.casaSimples(-1900 + i * 470, 380, { cor: ['#F2A65A', '#E9C27A', '#6FC2B8', '#E07A5F', '#F4D35E'][i % 5], telhado: '#A8483A', h: 280 })).join('');
  s += `<g filter="url(#dof2)">` + L(cam, 14, longe + A.arvore(-900, 640, t, { seed: 3, larg: 1.2 }) + A.arvore(700, 600, t, { seed: 4 })) + `</g>`;
  s += A.nevoa(1120, 260, '#FFE2A8', 0.45);
  let fundo = C.casaSimples(-420, 520, { cor: '#F2A65A', telhado: '#B5533C' }) + C.casaSimples(260, 560, { cor: '#6FC2B8', telhado: '#A8483A', porta: true }) + C.palmeira(-80, 720, t, { seed: 2 });
  fundo += `<rect x="-680" y="-300" width="1100" height="300" fill="url(#textura)"/>`;
  fundo += A.varal(-300, 40, -280, t) + A.fios(-1000, 1000, -520, t, { passarinhos: 3, flecha: 40 }) + A.lampiao(-40, -250, t, 0);
  fundo += A.sombraProj(-680, -160, 90, -70, 0.12) + A.sombraProj(-20, 540, 90, -70, 0.12);
  s += L(cam, 3.5, fundo);
  // termômetro de rua (sem número): mercúrio sobe e fica vermelho
  const temp = kf(t, [[5.6, 0.35], [7.9, 0.95, 'io']]);
  let mid = C.palmeira(330, 650, t, { seed: 5 }) + g(tr(110, 0, 0.62), tubo([P(-300, 0), P(-300, -260)], 8, '#6B7079', 2.2));
  mid += g(tr(110, 0, 0.62), forma(`M-330 -470H-270V-250H-330Z`, '#F4F1EA', 2.2) + `<rect x="-306" y="${f(-460 + (1 - temp) * 180)}" width="12" height="${f(temp * 180 + 10)}" rx="6" fill="${temp > 0.8 ? '#E2463C' : '#F08A3C'}"/>` + circ(-300, -262, 16, temp > 0.8 ? '#E2463C' : '#F08A3C', 2.2));
  mid += g(tr(110, 0, 0.62), C.txt(-300, -480, temp > 0.8 ? 'CALOR' : '', 34, '#E2463C', { stroke: OL, sw: 6 }));
  s += chao(cam, [[0, '#E7B07A'], [1, '#CF8F57']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#txAreia)"/>` + A.pedrinhas(-500, 500, { seed: 3, n: 26, cor: '#B98A5A' }));
  s += L(cam, 1.9, `<ellipse cx="-245" cy="8" rx="190" ry="22" fill="#1c1720" opacity=".18"/>` + A.arvore(-235, 540, t, { seed: 8, frutas: '#F4A23C', larg: 0.8 }) + A.vaso(-120, 1, t, { seed: 6, flores: '#E2463C' }) + `<ellipse cx="200" cy="4" rx="70" ry="10" fill="#1c1720" opacity=".2"/>` + A.cachorro(200, t, 0.95) + A.vaso(320, 0.9, t, { seed: 7, cor: '#2D7FD0' }));
  s += L(cam, 1.0, `<path d="M-1200 0H1200V14H-1200Z" fill="#C9B79A" stroke="${OL}" stroke-width="2"/>` + mid);
  s += A.raios(860, 470, t, { ang: 125, abre: 50, n: 8, op: 0.12, seed: 3 });
  // puff: adulto vira criança
  const puff = prog(lt, 0, 0.45);
  const abana = Math.sin(t * 15) * 0.5 + 0.5, quente = prog(t, 6.6, 7.4);
  const pose = idle(t, 4, {
    brow: quente > 0.5 ? 'preocupado' : 'feliz', boca: quente > 0.5 ? 'aberta' : 'sorriso', abre: quente > 0.5 ? 0.35 : 0.6,
    suor: quente, rubor: 0.35 + quente * 0.4, look: { x: quente * 0.5, y: -quente * 0.7 },
    bD: quente > 0 ? { o: lerp(12, 125, quente), c: lerp(-8, -95 - abana * 40, quente) } : { o: 12, c: -8 }, maoD: quente > 0.5 ? 'aberta' : 'relax',
    bE: { o: 18, c: -14 }, itemE: (x, y) => g(`translate(${f(x)} ${f(y)}) scale(.6) translate(${f(-x)} ${f(-y)})`, picole(x, y, t, quente)),
  });
  if (puff < 1) s += L(cam, 0, g(`translate(0 0) scale(${f(1 - puff)})`, pessoa(B.VOCE, idle(t, 3, { brow: 'surpreso', boca: 'o' }), 0)));
  if (puff > 0.3) s += L(cam, 0, g(`scale(${f(E.back(prog(lt, 0.25, 0.6)))})`, pessoa(B.VOCE_CRIANCA, pose, 25, { tag: 'MARANHÃO', tagK: prog(lt, 0.5, 0.8), tagCor: '#E2463C' })));
  if (puff > 0 && puff < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; s += L(cam, 0, circ(Math.cos(a) * 60 * (0.5 + puff), -90 + Math.sin(a) * 60 * (0.5 + puff), 30 * (1 - puff) + 8, '#FFFFFF', 2)); }
  s += `<g filter="url(#dof2)">` + L(cam, -1.3, A.capim(-150, -70, t, { seed: 4, n: 5, h: [50, 90], cor: '#6FA556' }) + A.capim(80, 150, t, { seed: 5, n: 4, h: [40, 80], cor: '#6FA556' })) + `</g>`;
  s += C.calor(540, 1700, 1100, 500, t * 1.2, '#FFFFFF', 0.25);
  s += A.particulas(t, { seed: 8, n: 22, cor: '#FFF2C8', vel: 10, op: 0.5 });
  s += A.gradacao({ chave: [860, 470], cor: '#FFD27A', op: 0.3, opBase: 0.2, tom: '#FFB45A', opTom: 0.06 });
  return s + hud('MARANHÃO', 1);
});
function picole(x, y, t, derrete) {
  let s = tubo([P(x, y), P(x + 2, y - 16)], 3, '#E8C98F', 1.4);
  s += forma(`M${f(x - 8)} ${f(y - 14)}V${f(y - 40)}Q${f(x + 2)} ${f(y - 50)} ${f(x + 12)} ${f(y - 40)}V${f(y - 14)}Z`, '#F0679A', 1.8);
  const k = (t * 1.3) % 1;
  if (derrete > 0.3) s += `<path d="M${f(x + 9)} ${f(y - 14 + k * 30)}q3 4 0 7q-3 -3 0 -7Z" fill="#F0679A" stroke="${OL}" stroke-width="1" opacity="${f(1 - k)}"/>`;
  return s;
}

// ---------------- S4 · 8,90–10,90 · "as festas de Bumba-meu-boi"
cena(8.9, 10.9, 'fade', t => {
  const cam = cam0(kf(t, [[8.9, -5], [10.9, 20, 'lin']]), 1760, kf(t, [[8.9, 3.3], [10.9, 3.55, 'sine']]));
  let s = ceu([[0, '#0F1033'], [0.55, '#33255A'], [1, '#7A3F5E']]);
  s += A.estrelas(t, { seed: 4, n: 70, y1: 820 }) + A.lua(830, 360, 52, t);
  s += A.fogos(t, 260, 420, 8.95, { cor: '#F4C430', r: 130 }) + A.fogos(t, 700, 300, 9.6, { cor: '#E2463C', r: 110, dur: 1.4 }) + A.fogos(t, 480, 520, 10.1, { cor: '#2FA35A', r: 90, dur: 1.7 });
  let fundo = C.casaSimples(-560, 520, { cor: '#C7795A', telhado: '#7E3528' }) + C.casaSimples(40, 520, { cor: '#4E8F9A', telhado: '#7E3528' }) + C.casaSimples(600, 520, { cor: '#C9A447', telhado: '#7E3528' });
  fundo += `<rect x="-820" y="-300" width="1680" height="300" fill="url(#textura)"/>`;
  // janelas acesas
  for (const x of [-430, 170, 730]) fundo += `<rect x="${x - 50}" y="-215" width="100" height="110" fill="#FFC861" opacity="${f(0.75 + 0.15 * Math.sin(t * 3 + x))}"/>` + C.brilhoRadial(x, -160, 120, '#FFB347', 0.35);
  fundo += C.bandeirinhas(-800, 0, -520, t) + C.bandeirinhas(0, 800, -540, t + 1);
  // balões de papel iluminados no varal
  for (let i = 0; i < 6; i++) { const x = -700 + i * 280, y = -470 + Math.sin(i) * 20 + Math.sin(t * 2 + i) * 4, c = ['#E2463C', '#F4C430', '#2FA35A'][i % 3];
    fundo += C.brilhoRadial(x, y + 22, 70, c, 0.5) + forma(`M${x - 16} ${y}Q${x - 24} ${y + 22} ${x - 12} ${y + 44}H${x + 12}Q${x + 24} ${y + 22} ${x + 16} ${y}Z`, c, 2) + `<path d="M${x - 18} ${y + 22}H${x + 18}" stroke="${OL}" stroke-width="1.5" opacity=".5"/>`; }
  s += L(cam, 4, fundo);
  s += `<rect width="${W}" height="${H}" fill="#1A1030" opacity=".22"/>`;
  s += chao(cam, [[0, '#7A4E36'], [1, '#4E3022']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#txAreia)" opacity=".7"/>`);
  // multidão dançando nas laterais, recortada contra a luz da festa
  s += L(cam, 3, A.multidao(-360, -150, t, { seed: 5, n: 5, cor: '#22122C', ritmo: 7, braco: 0.6 }) + A.multidao(170, 380, t, { seed: 6, n: 5, cor: '#22122C', ritmo: 7, braco: 0.6 }));
  // fogueira junina (luz quente motivada) com brasas
  let fog = '';
  for (let i = 0; i < 4; i++) fog += tubo([P(-50 + i * 12, 0), P(50 - i * 30, -30)], 10, '#6B4428', 2);
  const fl = 1 + Math.sin(t * 17) * 0.08, fl2 = 1 + Math.sin(t * 23 + 1) * 0.1;
  fog += C.brilhoRadial(0, -60, 300, '#FFB347', 0.55) + g(`translate(0 -20) scale(${f(1 + Math.sin(t * 11) * 0.04)} ${f(fl)})`, forma(`M-40 0Q-50 -60 -10 -110Q0 -60 20 -90Q50 -50 40 0Z`, '#FF8A2A', 2) + g(`scale(1 ${f(fl2)})`, forma(`M-20 0Q-24 -40 0 -70Q20 -40 20 0Z`, '#FFD84D', 0)));
  for (let i = 0; i < 14; i++) { const k = (t * 0.7 + i / 14) % 1, x = Math.sin(i * 7.3 + t * 2) * 30 * (1 + k), y = -60 - k * 380; fog += circ(x + k * 40 * Math.sin(i), y, 3.2 * (1 - k) + 1, i % 2 ? '#FFD84D' : '#FF8A2A', 0, `opacity="${f(1 - k)}"`); }
  s += L(cam, 2.4, g(tr(-15, 0, 0.8), fog));
  s += L(cam, 0.6, C.brilhoRadial(-15, 0, 200, '#FF9A3C', 0.25));
  s += L(cam, 0, g(tr(95, 0, 0.5), B.sombraChao(0, 120, 0.3) + `<g filter="url(#luzFogo)">${C.boi(t)}</g>`));
  const palma = Math.abs(Math.sin(t * 7));
  const pose = idle(t, 4, { brow: 'feliz', boca: 'sorriso', abre: 0.9, pulo: Math.max(0, Math.sin(t * 7)) * 4, rubor: 0.6,
    bE: { o: 40 + palma * 10, c: -120 + palma * 30 }, bD: { o: 40 + palma * 10, c: -120 + palma * 30 }, maoE: 'aberta', maoD: 'aberta', look: { x: 0.8, y: 0 }, virar: 0.25 });
  s += L(cam, 0, pessoa(B.VOCE_CRIANCA, pose, -95, { tag: 'MARANHÃO', tagCor: '#E2463C', luz: 'luzFogo' }));
  s += A.particulas(t, { seed: 12, n: 18, y0: 600, y1: 1500, cor: '#FFC861', vel: 40, sobe: 1, op: 0.7, brilho: true, tam: [1.5, 3] });
  s += A.gradacao({ chave: [540, 1300], cor: '#FF9A3C', op: 0.18, base: '#0A0618', opBase: 0.35 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S5 · 10,90–14,50 · "e comidas típicas como arroz de cuxá e peixe frito."
cena(10.9, 14.5, 'corte', t => {
  const cam = cam0(0, 1440, kf(t, [[10.9, 5.2], [14.5, 5.5, 'sine']]));
  let s = ceu([[0, '#F5D9A8'], [1, '#EBC48A']]);
  const az = C.azulejos('#1F7A8C', '#F4F1EA', 18);
  let par = az.def + `<rect x="-600" y="-600" width="1200" height="600" fill="#F1D7A6"/><rect x="-600" y="-600" width="1200" height="600" fill="url(#textura)"/>`;
  par += `<rect x="-600" y="-135" width="1200" height="135" fill="url(#${az.id})"/><path d="M-600 -135H600" stroke="${OL}" stroke-width="3"/>`;
  // janela com coqueiro e céu
  par += g(tr(92, -212), `<clipPath id="cjk"><rect x="-38" y="-58" width="76" height="100"/></clipPath><g clip-path="url(#cjk)"><rect x="-38" y="-58" width="76" height="100" fill="#9FD7F0"/>${C.nuvem(-50 + (t * 10) % 120, -34, 0.25)}<g transform="translate(14 46) scale(.22)">${C.palmeira(0, 420, t, { seed: 6 })}</g></g>` +
    `<path d="M-38 -58H38V42H-38Z" fill="none" stroke="${OL}" stroke-width="4"/><path d="M0 -58V42M-38 -8H38" stroke="#F3EDE0" stroke-width="5"/>` + forma(`M-46 42H46V50H-46Z`, '#F3EDE0', 2) + A.vaso(-20, 0.32, t, { seed: 3, flores: '#E2463C' }).replace('translate(-20 0)', 'translate(-20 42)'));
  // prateleira com panelas de barro e potes
  par += A.prateleira(-62, -198, 104, t, [A.panela('#A0522D'), A.potinho('#E2463C'), A.potinho('#F4C430')]).replace(/<g transform="translate\(/g, '<g transform="scale(1) translate(');
  // quadro (boi) e ventilador
  par += A.quadroParede(-92, -250, 34, 26, g(tr(0, 12, 0.11), C.boi(t)), '#2F7D4F');
  par += A.ventilador(40, -262, t, 0.3);
  s += L(cam, 1.0, par);
  s += A.raios(1000, 380, t, { ang: 140, abre: 26, n: 5, op: 0.13, seed: 5 });
  // criança atrás da mesa (cintura para cima)
  const k1 = prog(t, 12.0, 12.4), k2 = prog(t, 13.2, 13.6), mord = kf(t, [[13.7, 0], [13.95, 1, 'out'], [14.3, 0.6]]);
  const pose = idle(t, 4, { brow: 'feliz', boca: mord > 0.5 ? 'leve' : 'sorriso', abre: 0.8, rubor: 0.6, look: { x: k2 > 0 ? 0.6 : -0.5, y: 0.8 },
    bD: { o: lerp(20, 40, mord), c: lerp(-60, -150, mord) }, maoD: 'punho', itemD: (x, y) => tubo([P(x, y), P(x - 6, y - 26)], 2.5, '#B8BEC6', 1.2) + (mord > 0.4 ? C.peixeFrito(x - 6, y - 30, 0.12) : ''),
    bE: { o: 25, c: -40 }, headRot: wob(t, 5, 2) + mord * 4 });
  s += L(cam, 0.35, g(tr(0, 2), pessoa(B.VOCE_CRIANCA, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C', sombra: false })));
  // mesa com toalha xadrez
  let mesa = forma(`M-700 -58H700V140H-700Z`, '#C94F45', 3);
  for (let i = -14; i < 14; i++) mesa += `<rect x="${i * 50}" y="-58" width="25" height="198" fill="#FFFFFF" opacity=".25"/>`;
  mesa += `<rect x="-700" y="-58" width="1400" height="10" fill="#FFFFFF" opacity=".3"/>`;
  mesa += C.prato(-55, -36, 0.42) + C.arrozCuxa(-55, -38, 0.44) + C.prato(55, -36, 0.42) + C.peixeFrito(55, -44, 0.36 * (1 - mord * 0.1), -6);
  mesa += C.vapor(-55, -58, t) + C.vapor(55, -58, t + 0.5);
  if (k1 > 0) mesa += g(tr(-66, -168, E.back(k1) * 0.24), C.etiqueta(0, 0, 'ARROZ DE CUXÁ', { tam: 26, cor: '#2F7D4F' }) + `<path d="M0 8V180" stroke="#2F7D4F" stroke-width="6" stroke-dasharray="10 8"/>`);
  if (k2 > 0) mesa += g(tr(66, -168, E.back(k2) * 0.24), C.etiqueta(0, 0, 'PEIXE FRITO', { tam: 26, cor: '#C77A22' }) + `<path d="M0 8V180" stroke="#C77A22" stroke-width="6" stroke-dasharray="10 8"/>`);
  s += L(cam, -0.3, mesa);
  s += `<g filter="url(#dof2)">` + L(cam, -0.9, g(tr(-118, -40), forma(`M-16 0V-70Q-16 -80 -6 -82H10Q20 -80 20 -70V0Z`, '#F4A23C', 2.4, 'opacity=".9"') + `<path d="M-12 -60H16" stroke="#fff" stroke-width="3" opacity=".6"/>`) + g(tr(118, -30), elip(0, 0, 34, 10, '#E8E3D8', 2) + circ(-8, -10, 9, '#E2463C', 2) + circ(10, -12, 9, '#F4C430', 2) + circ(0, -20, 9, '#2FA35A', 2))) + `</g>`;
  s += A.particulas(t, { seed: 14, n: 18, x0: 400, x1: 1080, y0: 250, y1: 1100, cor: '#FFF6D8', vel: 10, op: 0.5 });
  s += A.gradacao({ chave: [900, 400], cor: '#FFDFA0', op: 0.28, opBase: 0.22 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S6 · 14,50–19,80 · São Luís: casarões; criança cresce atrás da coluna
const CW_CRI = criarCaminhada(B.VOCE_CRIANCA, { x0: -260, t0: 14.62, periodo: 0.36, n: 10 });
const T_TROCA = 16.55;
const CW_ADU = criarCaminhada(B.VOCE, { x0: CW_CRI.quadril(T_TROCA).x + 18, t0: T_TROCA + 0.05, periodo: 0.5, n: 8 });
CAMINHADAS.crianca = { cw: CW_CRI, de: 14.6, ate: T_TROCA };
CAMINHADAS.adulto = { cw: CW_ADU, de: T_TROCA + 0.1, ate: 19.8 };
const camS6 = t => { const qx = t < T_TROCA ? CW_CRI.quadril(t).x : CW_ADU.quadril(t).x; return cam0(qx + 30, 1760, 3.8); };
const xColuna = (() => { const c = camS6(T_TROCA), x = CW_CRI.quadril(T_TROCA).x; return (x - c.x) / MUNDO.p(-1.5) + c.x; })();
cena(14.5, 19.8, 'whip', t => {
  const cam = camS6(t);
  let s = ceu([[0, '#7EC8EE'], [1, '#D8F0FA']]) + C.nuvem(220 - t * 4, 360, 1.1) + C.nuvem(820 - t * 6, 470, 0.8);
  // fundo distante: igreja e telhados
  let longe = forma(`M-200 -900V-1300L-120 -1420L-40 -1300V-900Z`, '#F3EDE0', 3) + forma(`M-120 -1420L-150 -1480H-90Z`, '#B5533C', 3);
  s += `<g filter="url(#dof1)">` + L(cam, 30, g(tr(0, 0), longe + C.casaSimples(-700, 700, { cor: '#E9C27A', h: 600 }) + C.casaSimples(500, 800, { cor: '#D98B6A', h: 700 }) + A.arvore(-1300, 900, t, { seed: 9, larg: 1.3 }) + A.arvore(1200, 820, t, { seed: 10 }))) + `</g>`;
  s += A.passaros(t, { seed: 3, n: 5, x0: -200, y0: 300, vx: 70, esp: 50, cor: '#3A4A5A', s: 1 });
  // casarões (sobrados 680 cm) com azulejos
  const cs = [[-1500, 520, { azul: true, corAz: '#2D5DA8' }], [-960, 500, { azul: false, cor: '#F2C14E' }], [-420, 520, { azul: true, corAz: '#1F7A8C', corPorta: '#7A2E2E' }], [130, 520, { azul: false, cor: '#E07A5F', corPorta: '#2F6E8E' }], [690, 540, { azul: true, corAz: '#2D5DA8', corPorta: '#2F7D4F' }], [1260, 520, { azul: false, cor: '#81B29A' }], [1820, 540, { azul: true, corAz: '#7A4FA0' }]];
  let fach = cs.map(([x, w, o]) => C.casarao(x, w, o)).join('');
  for (const [x, w] of cs) { const x0 = x - w / 2;
    fach += `<rect x="${f(x0)}" y="-680" width="${w}" height="170" fill="#1c1720" opacity=".14"/>`;
    for (let i = 0; i < 3; i++) { const xx = x0 + (i + 0.5) * w / 3; fach += A.floreira(xx, -352, 70, t, Math.round(x + i)); if (i < 2) fach += A.lampiao(x0 + (i + 1) * w / 3 + 14, -262, t, 0.6); } }
  s += L(cam, 3.2, fach + C.placa(-250, -342, 'SÃO LUÍS', { w: 230, h: 64, tam: 36, haste: false }));
  s += A.raios(-60, 120, t, { ang: 55, abre: 40, n: 7, op: 0.11, seed: 6 });
  s += chao(cam, [[0, '#B9A58A'], [1, '#8E7A62']]);
  // calçamento de pedra (paralelepípedos) em perspectiva
  let pedras = '';
  for (let j = 0; j < 7; j++) { const y = 20 + j * j * 14; for (let i = -40; i < 40; i++) pedras += `<rect x="${i * 60 + (j % 2) * 30}" y="${y}" width="52" height="${8 + j * 3}" rx="4" fill="#A8947A" opacity=".55"/>`; }
  s += L(cam, 0, pedras + `<rect x="-2400" y="0" width="5000" height="400" fill="url(#txAreia)" opacity=".6"/>`);
  s += L(cam, 1.2, A.pombo(-120, t, 1, 1) + A.pombo(-60, t, 0.9, 2) + A.pombo(330, t, 1, 3) + A.pombo(620, t, 0.95, 4) + A.pombo(900, t, 1, 5) + A.vaso(80, 0.9, t, { seed: 21, cor: '#B5533C', flores: '#F08BB0' }) + A.vaso(760, 1, t, { seed: 22, cor: '#2D5DA8' }));
  // personagem caminhando
  let pers;
  if (t < T_TROCA) { const r = desenhaCaminhada(CW_CRI, t, { boca: 'sorriso', brow: 'feliz' }); pers = r.svg + etq('MARANHÃO', CW_CRI.quadril(t).y - B.VOCE_CRIANCA.prop.torso - 2 * B.VOCE_CRIANCA.prop.cabecaR - 30, 1, '#E2463C').replace('<g transform="', `<g transform="translate(${f(CW_CRI.quadril(t).x)} 0) `); }
  else { const r = desenhaCaminhada(CW_ADU, t, { boca: 'sorriso', brow: 'feliz', blink: piscar(t, 6) }); pers = r.svg + etq('MARANHÃO', CW_ADU.quadril(t).y - B.VOCE.prop.torso - 2 * B.VOCE.prop.cabecaR - 30, 1, '#E2463C').replace('<g transform="', `<g transform="translate(${f(CW_ADU.quadril(t).x)} 0) `); }
  s += L(cam, 0, pers);
  // primeiro plano: coluna/poste colonial que esconde a troca criança → adulto
  let fg = forma(`M${f(xColuna - 40)} 200V-700H${f(xColuna + 40)}V200Z`, '#3B3A44', 3) + `<rect x="${f(xColuna - 28)}" y="-700" width="12" height="900" fill="#5A5966"/>`;
  fg += g(tr(xColuna, -700), forma(`M-30 0L-46 -60H46L30 0Z`, '#2B2A33', 3) + C.brilhoRadial(0, -30, 60, '#FFE9A8', 0.5));
  s += L(cam, -1.5, fg);
  s += A.particulas(t, { seed: 16, n: 22, cor: '#FFF6D8', vel: 10, op: 0.45 });
  s += A.gradacao({ chave: [200, 300], cor: '#FFE9B8', op: 0.25, opBase: 0.22 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S7 · 19,80–20,85 · "pelas praias"
cena(19.8, 20.85, 'whip', t => {
  const cam = cam0(kf(t, [[19.8, -200], [20.85, 0, 'out']]), 1760, 4.0);
  let s = ceu([[0, '#3FA9E6'], [0.7, '#9AD8F4'], [1, '#D8F2FB']]) + C.sol(880, 380, 70, t, { raios: false }) + C.nuvem(240 - t * 6, 420, 0.9) + C.nuvem(700 - t * 4, 300, 0.6);
  const hy = tela(cam, 500, P(0, 0)).y;
  s += C.mar(0, W, hy - 4, 260, t);
  // brilho do sol na água
  for (let i = 0; i < 16; i++) { const x = 700 + Math.sin(i * 2.7) * 260, y = hy + 20 + (i * 37) % 200, k = Math.abs(Math.sin(t * 3 + i)); s += `<path d="M${f(x - 14 * k)} ${f(y)}h${f(28 * k)}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="${f(0.8 * k)}"/>`; }
  s += A.veleiro(260, hy + 8, t, 0.7) + A.gaivota(380, 560, t, 0.8, 1) + A.gaivota(520, 620, t, 0.6, 2) + A.gaivota(760, 520, t, 0.5, 3);
  s += L(cam, 6, C.palmeira(-280, 820, t, { seed: 3 }) + C.palmeira(-150, 700, t, { seed: 4 }) + C.palmeira(330, 760, t, { seed: 5 }));
  // areia: faixa molhada (reflexo) + areia seca texturizada
  s += `<rect x="0" y="${f(hy + 240)}" width="${W}" height="${H}" fill="#F2DDA7"/><rect x="0" y="${f(hy + 240)}" width="${W}" height="${H}" fill="url(#txAreia)"/>`;
  const esp = Math.sin(t * 1.5) * 10;
  s += `<path d="M0 ${f(hy + 240)}H${W}V${f(hy + 300 + esp)}Q${W * 0.5} ${f(hy + 330 + esp)} 0 ${f(hy + 300 + esp)}Z" fill="#D9C28E" opacity=".85"/>` + `<path d="M0 ${f(hy + 298 + esp)}Q${W * 0.5} ${f(hy + 328 + esp)} ${W} ${f(hy + 298 + esp)}" stroke="#FFFFFF" stroke-width="5" fill="none" opacity=".7"/>`;
  let praia = C.brilhoRadial(170, 0, 0, '#000', 0);
  praia += g(tr(170, 0), tubo([P(0, 0), P(0, -240)], 6, '#E8E3D8', 2) + forma(`M-140 -230Q0 -330 140 -230Z`, '#E2463C', 3) + `<path d="M-140 -230Q-70 -250 0 -230Q70 -250 140 -230" fill="#F4C430" stroke="${OL}" stroke-width="2"/>` + `<path d="M-46 -250Q0 -320 46 -250" fill="none" stroke="#FFFFFF" stroke-width="10" opacity=".5"/>`);
  praia += `<ellipse cx="120" cy="14" rx="180" ry="26" fill="#1c1720" opacity=".14"/>`;
  praia += g(tr(240, 0), forma(`M-40 0L-20 -70H34L20 0Z`, '#2D7FD0', 2.4) + `<path d="M-30 -30H28M-25 -50H31" stroke="#FFFFFF" stroke-width="5"/>` + tubo([P(-40, 0), P(-30, -40)], 3, '#E8E3D8', 1.4) + tubo([P(20, 0), P(34, -40)], 3, '#E8E3D8', 1.4));
  praia += g(tr(110, 0), forma(`M-30 0V-40H30V0Z`, '#F4F1EA', 2.4) + forma(`M-34 -40H34V-52H-34Z`, '#2FA35A', 2.4));
  s += L(cam, 1.8, praia);
  s += L(cam, 0.4, g(tr(-120, 20), forma(`M0 0Q-8 -20 6 -22Q18 -18 14 0Z`, '#F7C8B4', 1.6) + `<path d="M4 -18L6 -2M10 -16L9 -2" stroke="#E79E83" stroke-width="1.5"/>`) + g(tr(-80, 34), elip(0, 0, 9, 6, '#F4F1EA', 1.4)) + A.pedrinhas(-300, 300, { seed: 7, n: 10, cor: '#D9C28E', r0: 2, r1: 5 }));
  const pose = idle(t, 3, { oculos: true, brow: 'feliz', boca: 'sorriso', abre: 0.7, bD: { o: 60, c: 70 }, maoD: 'joinha', virar: kf(t, [[19.8, -0.4], [20.3, 0]]), headRot: 4, lean: 2 });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
  s += `<g filter="url(#dof2)">` + L(cam, -1.4, A.capim(-170, -80, t, { seed: 9, n: 5, h: [60, 110], cor: '#7BA84E' }) + A.capim(90, 170, t, { seed: 10, n: 4, h: [60, 100], cor: '#7BA84E' })) + `</g>`;
  s += A.raios(880, 380, t, { ang: 130, abre: 46, n: 8, op: 0.1, seed: 7 });
  s += A.gradacao({ chave: [880, 380], cor: '#FFF0C0', op: 0.25, opBase: 0.15 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S8 · 20,85–28,36 · reggae + "Mas nem tudo seriam maravilhas."
cena(20.85, 28.36, 'fade', t => {
  const apaga = prog(t, 26.45, 27.3);
  const cam = cam0(kf(t, [[20.85, -15], [26.4, 15, 'sine'], [28.36, -60, 'io']]), 1760, kf(t, [[20.85, 3.25], [26.4, 3.5, 'sine'], [28.36, 4.6, 'io']]));
  const bat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.25)), 6) * (1 - apaga);
  let s = ceu([[0, '#0E1230'], [1, '#2A2050']]);
  s += A.estrelas(t, { seed: 9, n: 55, y1: 820, op: 0.85 * (1 - apaga * 0.7) }) + A.lua(180, 360, 48, t) + C.nuvem(lerp(-200, 190, E.io(apaga)), 370, 1.2, '#4A4F66', '#3A3F55');
  // fundo: sobrados à noite com janelas acesas
  let fundo = C.casarao(-560, 500, { azul: true, corAz: '#24467F', corPorta: '#3A2540' }) + C.casarao(560, 500, { azul: false, cor: '#8E5A7A', corPorta: '#2A1E3A' }) + C.casarao(0, 520, { azul: false, cor: '#4A5E8A', corPorta: '#2A1E3A' });
  for (const x of [-727, -560, -393, -173, 0, 173, 393, 560, 727]) fundo += `<path d="M${x - 45} -350V-475A45 45 0 0 1 ${x + 45} -475V-350Z" fill="#FFC861" opacity="${f((0.55 + 0.2 * Math.sin(t * 2 + x)) * (1 - apaga * 0.6))}"/>` + C.brilhoRadial(x, -420, 110, '#FFB347', 0.25 * (1 - apaga));
  s += `<g filter="url(#dof1)">` + L(cam, 5, fundo + `<rect x="-900" y="-700" width="1800" height="700" fill="#0E1230" opacity=".35"/>`) + `</g>`;
  // fachos de luz do palco varrendo o céu
  for (let i = 0; i < 4; i++) { const a = 250 + Math.sin(t * 0.9 + i * 1.6) * 28, c = ['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0'][i];
    s += A.raios(180 + i * 240, 1250, t, { ang: a, abre: 6, n: 1, comp: 1600, cor: c, op: 0.22 * (1 - apaga), seed: 30 + i }); }
  // varal de lâmpadas
  let luzes = `<path d="M-900 -330Q0 -260 900 -330" stroke="#2B2B33" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 18; i++) { const x = -850 + i * 100, y = -330 + 70 * (1 - Math.pow((x / 900), 2)); const c = ['#E2463C', '#F4C430', '#2FA35A'][i % 3]; const on = (1 - apaga) * (0.6 + 0.4 * Math.sin(t * 6 + i));
    luzes += C.brilhoRadial(x, y + 12, 50, c, 0.5 * on) + circ(x, y + 12, 9, on > 0.2 ? c : '#4A4A55', 2); }
  // letreiro neon "JAMAICA BRASILEIRA"
  const neon = prog(t, 24.85, 25.1) * (1 - apaga) * (t > 25.1 || Math.sin(t * 80) > 0 ? 1 : 0.3);
  let letreiro = forma(`M-215 -430H215V-350H-215Z`, '#1A1A24', 4);
  letreiro += C.txt(0, -373, 'JAMAICA BRASILEIRA', 40, neon > 0.1 ? '#FFE66B' : '#4A4A55', { stroke: neon > 0.1 ? '#E2463C' : '#2A2A33', sw: 5, ls: 2 });
  if (neon > 0.1) letreiro = C.brilhoRadial(0, -390, 300, '#2FA35A', 0.35 * neon) + letreiro;
  s += L(cam, 2, letreiro + luzes);
  s += chao(cam, [[0, '#3B2F45'], [1, '#231B2C']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#txAreia)" opacity=".4"/>`);
  // plateia dançando (silhuetas no contraluz) — no tempo do reggae (78 bpm)
  s += L(cam, 2.6, A.multidao(-420, -120, t, { seed: 8, n: 6, cor: '#140E22', ritmo: Math.PI * 1.3 * (1 - apaga * 0.9), braco: 0.5 }) + A.multidao(320, 560, t, { seed: 9, n: 4, cor: '#140E22', ritmo: Math.PI * 1.3 * (1 - apaga * 0.9), braco: 0.5 }));
  s += A.nevoa(1300, 380, '#7A5FA0', 0.35 * (1 - apaga * 0.5));
  s += L(cam, 1.2, C.radiola(215, 200, 300, t, bat) + C.brilhoRadial(215, -150, 260, '#E2463C', 0.18 * bat));
  // casal dançando agarradinho + protagonista curtindo
  const sw = Math.sin(t * Math.PI * 1.25) * (1 - apaga);
  const casal = pessoa(B.DANCARINO, idle(t, 7, { brow: 'feliz', boca: 'sorriso', lean: sw * 5, bD: { o: 80, c: -60 }, bE: { o: 30, c: -20 }, look: { x: 0.8 }, virar: 0.5, blink: 0.8 * (1 - apaga) }), 5) +
    pessoa(B.DANCARINA, idle(t, 8, { brow: 'feliz', boca: 'sorriso', lean: sw * 5, bE: { o: 80, c: -60 }, bD: { o: 30, c: -20 }, look: { x: -0.8 }, virar: -0.5, blink: 0.8 * (1 - apaga) }), 75);
  s += L(cam, 0.6, g(`translate(${f(sw * 8)} 0) rotate(${f(sw * 3)} 0 0)`, casal));
  const sad = apaga;
  const pose = idle(t, 3, { brow: sad > 0.5 ? 'preocupado' : 'feliz', boca: sad > 0.5 ? 'triste' : 'sorriso', abre: 0.6,
    headRot: (1 - sad) * Math.sin(t * Math.PI * 2.5) * 6 + wob(t, 2, 1), lean: (1 - sad) * sw * 3, pulo: bat * 3,
    bE: { o: lerp(30, 12, sad), c: lerp(-70, -8, sad) }, bD: { o: lerp(30, 12, sad), c: lerp(-70, -8, sad) }, maoE: sad < 0.5 ? 'punho' : 'relax', maoD: sad < 0.5 ? 'punho' : 'relax',
    look: { x: sad > 0.5 ? 0 : 0.6, y: sad > 0.5 ? 0.3 : 0 } });
  s += L(cam, 0, pessoa(B.VOCE, pose, -95, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
  if (apaga < 1) for (let i = 0; i < 5; i++) { const k = (t * 0.45 + i / 5) % 1; s += L(cam, 1.0, g(`translate(${f(200 + Math.sin(i * 3 + t) * 60)} ${f(-300 - k * 110)}) rotate(${f(Math.sin(t * 2 + i) * 15)})`, `<g opacity="${f(Math.sin(Math.PI * k) * (1 - apaga))}">${C.notaMusical(0, 0, 1.2, ['#E2463C', '#F4C430', '#2FA35A'][i % 3])}</g>`)); }
  s += A.particulas(t, { seed: 19, n: 26, cor: '#FFE7A0', vel: 14, op: 0.5 * (1 - apaga), brilho: true, tam: [1.2, 2.6] });
  s += A.gradacao({ chave: [700, 1200], cor: '#C86AE0', op: 0.18 * (1 - apaga), base: '#06040E', opBase: 0.4 });
  // dessaturação ("nem tudo seriam maravilhas")
  if (apaga > 0) s = `<g filter="url(#dessat)">${s}</g><rect width="${W}" height="${H}" fill="#0A0C18" opacity="${f(apaga * 0.25)}"/>` + `<defs><filter id="dessat"><feColorMatrix type="saturate" values="${f(1 - apaga * 0.85)}"/></filter></defs>`;
  return s + hud('MARANHÃO', 1);
});

// ---------------- S9 · 28,36–35,30 · riquezas naturais x menores rendimentos
cena(28.36, 35.3, 'corte', t => {
  if (t < 30.7) {
    const cam = cam0(kf(t, [[28.36, -120], [30.7, 80, 'sine']]), 1760, 3.4);
    let s = ceu([[0, '#6EC6F0'], [1, '#D7F1FA']]) + C.sol(200, 420, 80, t) + C.nuvem(760, 400, 1.0);
    s += L(cam, 25, C.duna(-500, 1400, 260) + C.duna(700, 1600, 320));
    const hy = tela(cam, 500, P(0, 0)).y;
    s += L(cam, 8, `<rect x="-3000" y="-60" width="6000" height="200" fill="#3FA3D8"/>` + C.palmeira(-900, 900, t, { seed: 7 }) + C.palmeira(-640, 780, t, { seed: 8 }) + C.palmeira(900, 860, t, { seed: 9 }));
    s += chao(cam, [[0, '#7CC46A'], [1, '#4F9A48']]);
    s += A.passaros(t, { seed: 6, n: 6, x0: 100, y0: 330, vx: 60, esp: 46, cor: '#2E4A5A' });
    s += L(cam, 4, A.arvore(-300, 430, t, { seed: 12, frutas: '#F4A23C', larg: 0.9 }) + A.arvore(290, 380, t, { seed: 13, cor: '#4E9A48', larg: 0.8 }));
    s += L(cam, 2, C.arbusto(-500, 1.2) + C.arbusto(520, 1.4) + C.mar(-3000, 6000, -20, 60, t, { cor: '#2C8FC9', claro: '#5BB8E6' }) + A.capim(-600, 600, t, { seed: 13, n: 30, h: [30, 60], cor: '#5AA84E', y: -8 }));
    for (let i = 0; i < 3; i++) { const bx = 300 + i * 220 + Math.sin(t * 1.3 + i) * 60, by = 1150 + Math.cos(t * 1.7 + i * 2) * 50, ab = Math.abs(Math.sin(t * 14 + i));
      s += g(tr(bx, by), forma(`M0 0Q${f(-22 * ab)} -20 ${f(-20 * ab)} 4Z`, ['#F4C430', '#F08BB0', '#FFFFFF'][i], 1.6) + forma(`M0 0Q${f(22 * ab)} -20 ${f(20 * ab)} 4Z`, ['#F4C430', '#F08BB0', '#FFFFFF'][i], 1.6)); }
    // brilhos (riqueza)
    for (let i = 0; i < 10; i++) { const k = (t * 0.8 + i * 0.13) % 1, x = 100 + i * 95, y = 700 + Math.sin(i * 7) * 220; s += `<path d="M${x} ${f(y - 22 * Math.sin(Math.PI * k))}l5 15 15 5 -15 5 -5 15 -5 -15 -15 -5 15 -5z" fill="#FFF6B0" opacity="${f(Math.sin(Math.PI * k))}"/>`; }
    const pose = idle(t, 3, { brow: 'feliz', boca: 'sorriso', abre: 0.7, bE: { o: 115, c: 10 }, bD: { o: 115, c: 10 }, maoE: 'aberta', maoD: 'aberta' });
    s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
    s += `<g filter="url(#dof2)">` + L(cam, -1.3, A.capim(-160, -70, t, { seed: 14, n: 5, h: [60, 100] }) + A.capim(80, 170, t, { seed: 15, n: 5, h: [50, 90] }) + C.arbusto(-150, 0.6, '#3E8E4E')) + `</g>`;
    s += A.raios(200, 420, t, { ang: 60, abre: 50, n: 8, op: 0.12, seed: 9 }) + A.particulas(t, { seed: 21, n: 20, cor: '#FFFBE0', vel: 8, op: 0.5 });
    s += A.gradacao({ chave: [200, 420], cor: '#FFF0C0', op: 0.25, opBase: 0.15 });
    void hy;
    return s + hud('MARANHÃO', 1);
  }
  // quadro: renda por habitante (sem números), carteira quase vazia
  const cam = cam0(0, 1760, kf(t, [[30.7, 3.9], [35.3, 4.2, 'sine']]));
  let s = ceu([[0, '#DCE3EA'], [1, '#C4CDD7']]);
  let painel = forma(`M-260 -620H260V-250H-260Z`, '#24303F', 4) + C.txt(0, -568, 'RENDA POR HABITANTE', 46, '#FFFFFF', { ls: 1 });
  const hs = [210, 190, 175, 160, 150, 140, 128, 118, 108, 96, 86, 74, 64, 52], ma = 12;
  hs.forEach((h, i) => { const k = E.out(prog(t, 31.0 + i * 0.07, 31.6 + i * 0.07)), dest = i === ma ? prog(t, 32.5, 32.9) : 0;
    const x = -230 + i * 33, hh = h * k;
    painel += `<rect x="${x}" y="${f(-275 - hh)}" width="24" height="${f(hh)}" fill="${i === ma ? (dest > 0 ? '#E2463C' : '#8E9AAB') : '#8E9AAB'}" stroke="${OL}" stroke-width="2"/>`;
    if (i === ma && dest > 0) painel += g(tr(x + 12, -275 - hh - 16, E.back(dest)), C.etiqueta(0, 0, 'MA', { tam: 24, cor: '#E2463C' }) + `<path d="M0 6V24" stroke="#E2463C" stroke-width="5"/>`);
  });
  painel += `<path d="M-245 -275H245" stroke="#FFFFFF" stroke-width="3"/>`;
  let sal = `<rect x="-900" y="-900" width="1800" height="900" fill="#DDE4EA"/><rect x="-900" y="-900" width="1800" height="900" fill="url(#textura)"/>` + `<rect x="-900" y="-100" width="1800" height="100" fill="#B9C3CD"/><path d="M-900 -100H900" stroke="${OL}" stroke-width="3"/>`;
  // janela com persiana (luz fria entrando em faixas)
  sal += g(tr(-150, -300), forma(`M-60 -130H60V90H-60Z`, '#A9C9DE', 4) + [...Array(11)].map((_, i) => `<rect x="-58" y="${-126 + i * 20}" width="116" height="11" fill="#EEF2F5" stroke="#9AA6B2" stroke-width="1"/>`).join('') + forma(`M-70 90H70V102H-70Z`, '#EEF2F5', 2));
  sal += A.vaso(-150, 0.75, t, { seed: 31, cor: '#5A6B7A', folha: '#4E8A5A' }).replace('translate(-150 0)', 'translate(-150 -198)');
  // relógio de parede (ponteiros andando)
  sal += g(tr(150, -400), circ(0, 0, 34, '#FFFFFF', 3) + `<path d="M0 0L${f(Math.sin(t * 0.5) * 18)} ${f(-Math.cos(t * 0.5) * 18)}" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M0 0L${f(Math.sin(t * 6) * 26)} ${f(-Math.cos(t * 6) * 26)}" stroke="#E2463C" stroke-width="2.4" stroke-linecap="round"/>` + circ(0, 0, 3, OL, 0));
  sal += g('translate(-25 -90) scale(.42)', painel);
  sal += A.prateleira(155, -220, 90, t, [A.livro('#5A6B7A', 40), A.livro('#8E9AAB', 46), A.potinho('#B9C3CD')]);
  s += L(cam, 1.2, sal);
  s += A.raios(300, 620, t, { ang: 70, abre: 22, n: 6, op: 0.1, cor: '#E8F2FF', seed: 11 });
  s += chao(cam, [[0, '#A9B4BF'], [1, '#8C98A5']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#textura)"/>`);
  const abre = prog(t, 33.0, 33.5), mariposa = prog(t, 33.4, 35.2);
  const pose = idle(t, 3, { brow: abre > 0.5 ? 'triste' : 'preocupado', boca: abre > 0.5 ? 'triste' : 'reta', look: { x: 0.3, y: 0.9 },
    bE: { o: 30, c: -95 }, bD: { o: 30, c: -95 }, maoE: 'punho', maoD: 'punho' });
  const rr = B.boneco(B.VOCE, pose);
  let p = B.sombraChao(0, 20, 0.25) + rr.svg + etq('MARANHÃO', rr.juntas.topo, 1, '#E2463C');
  const mx = (rr.juntas.maoE.x + rr.juntas.maoD.x) / 2, my = rr.juntas.maoE.y - 8;
  p += C.carteira(mx, my, abre, 0.38);
  if (mariposa > 0) { const mx2 = mx + Math.sin(t * 9) * 14 + mariposa * 60, my2 = my - 20 - mariposa * 120; const fl = Math.abs(Math.sin(t * 30));
    p += g(tr(mx2, my2, 1), forma(`M0 0Q-14 ${f(-14 * fl - 4)} -18 0Q-12 8 0 0Z`, '#B9A98E', 1.3) + forma(`M0 0Q14 ${f(-14 * fl - 4)} 18 0Q12 8 0 0Z`, '#B9A98E', 1.3) + elip(0, 0, 3, 7, '#6B5B48', 1)); }
  s += L(cam, 0, g(tr(45, 0), p));
  s += A.particulas(t, { seed: 23, n: 14, cor: '#FFFFFF', vel: 6, op: 0.35 });
  s += A.gradacao({ chave: [300, 600], cor: '#D8E6F5', op: 0.15, base: '#141A28', opBase: 0.3, tom: '#6A7A90', opTom: 0.08 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S10 · 35,30–44,60 · desemprego, baixos salários, ruas sem pavimentação, saneamento
const CW_TERRA = criarCaminhada(B.VOCE, { x0: -150, t0: 40.0, periodo: 0.55, n: 5 });
CAMINHADAS.terra = { cw: CW_TERRA, de: 40.0, ate: 41.6 };
cena(35.3, 44.6, 'corte', t => {
  if (t < 38.75) {   // desemprego
    const cam = cam0(kf(t, [[35.3, 20], [38.75, 0, 'sine']]), 1760, kf(t, [[35.3, 3.7], [38.75, 4.1, 'sine']]));
    let s = ceu([[0, '#9FC3DA'], [1, '#D9E6EE']]);
    let loja = C.casaSimples(0, 700, { cor: '#D7C6A8', telhado: '#8E5A44', porta: false, janela: false });
    loja += forma(`M-110 0V-230H110V0Z`, '#5A6B7A', 3) + `<path d="M0 0V-230" stroke="${OL}" stroke-width="3"/>`;
    loja += forma(`M-320 -230H-150V-110H-320Z`, '#9FD2EA', 3) + forma(`M150 -230H320V-110H150Z`, '#9FD2EA', 3);
    const vira = prog(t, 37.6, 38.0);
    loja += g(`translate(0 -170) scale(1 ${f(Math.abs(Math.cos(vira * Math.PI)))})`, forma(`M-70 -26H70V26H-70Z`, vira > 0.5 ? '#E2463C' : '#2F7D4F', 3) + C.txt(0, 12, vira > 0.5 ? 'SEM VAGAS' : 'EMPREGOS', 30, '#FFF'));
    loja += C.txt(0, -300, 'LOJA', 44, '#5A4636');
    // toldo listrado (balança levemente) e vitrines com mercadorias
    const tw = Math.sin(t * 1.8) * 2;
    let toldo = forma(`M-340 -262H340L360 ${f(-205 + tw)}H-360Z`, '#E2463C', 2.4);
    for (let i = 0; i < 14; i++) toldo += `<path d="M${-340 + i * 52} -262h26l${f(3 + i * 0.1)} ${f(57 + tw)}h-28z" fill="#F4F1EA"/>`;
    toldo += `<path d="M-360 ${f(-205 + tw)}` + [...Array(18)].map((_, i) => `q20 18 40 0`).join('') + `" fill="#E2463C" stroke="${OL}" stroke-width="2"/>`;
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) loja += forma(`M${sx * 235 - 60 + i * 32} -114V${-140 - (i % 2) * 14}H${sx * 235 - 40 + i * 32}V-114Z`, ['#F4C430', '#2D7FD0', '#2FA35A', '#E2463C'][i], 1.6);
    loja += toldo + `<rect x="-350" y="-300" width="700" height="300" fill="url(#textura)"/>`;
    loja += A.fios(-700, 700, -560, t, { passarinhos: 2, flecha: 30 });
    s += chao(cam, [[0, '#B7AA97'], [1, '#9A8D7A']]) + L(cam, 1.6, g(tr(70, 0), loja)) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#textura)"/>` + A.pedrinhas(-300, 300, { seed: 31, n: 10, cor: '#8E8270', r0: 2, r1: 5 }));
    s += L(cam, 1.1, `<path d="M-900 0H900V12H-900Z" fill="#C9C1B2" stroke="${OL}" stroke-width="2"/>` + A.gato(150, t, 0.9) + A.vaso(-200, 0.9, t, { seed: 41, cor: '#8E5A44' }));
    const des = prog(t, 37.8, 38.4);
    const pose = idle(t, 3, { brow: des > 0.5 ? 'triste' : 'feliz', boca: des > 0.5 ? 'triste' : 'leve', lean: des * 4, headDy: des * 3, look: { x: 0, y: des * 0.8 - (1 - des) * 0.5 },
      bD: { o: lerp(30, 14, des), c: lerp(-80, -10, des) }, maoD: 'punho', itemD: (x, y) => C.papelCV(x - 4, y - 8 + des * 10, 0.26, lerp(-8, 20, des)), bE: { o: 14, c: -10 } });
    s += L(cam, 0, pessoa(B.VOCE, pose, -75, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
    s += A.gradacao({ chave: [700, 500], cor: '#E8EEF2', op: 0.15, opBase: 0.25, tom: '#8090A0', opTom: 0.06 + des * 0.06 });
    return s + hud('MARANHÃO', 1);
  }
  if (t < 40.0) {   // baixos salários: close na mão
    let s = C.gradV([[0, '#C9B694'], [1, '#9C8566']], 0, 0, W, H);
    // interior desfocado ao fundo (janela, prateleira) + bokeh de luz
    s += `<g filter="url(#dof3)"><rect x="620" y="180" width="380" height="520" fill="#E9F1F5" stroke="#5A4636" stroke-width="16"/><path d="M810 180V700M620 440H1000" stroke="#5A4636" stroke-width="12"/><rect x="40" y="520" width="360" height="22" fill="#7E5534"/><rect x="70" y="420" width="60" height="100" fill="#E2463C"/><rect x="150" y="450" width="50" height="70" fill="#2D7FD0"/><rect x="230" y="400" width="70" height="120" fill="#F4C430"/></g>`;
    s += A.bokeh(t, { seed: 33, n: 10, cores: ['#FFE7A0', '#FFFFFF', '#FFCF8A'], y0: 150, y1: 900, op: 0.18 });
    const cam = cam0(0, 1950, 6.6);
    const pose = idle(t, 3, { brow: 'triste', boca: 'triste', look: { x: 0.5, y: 0.7 }, bD: { o: 55, c: -140 }, maoD: 'aberta', headRot: 3 });
    const rr = B.boneco(B.VOCE, pose);
    let p = rr.svg;
    const m = rr.juntas.maoD;
    for (let i = 0; i < 3; i++) { const k = E.bounce(prog(t, 38.9 + i * 0.22, 39.3 + i * 0.22)); if (k > 0) p += C.moeda(m.x - 8 + i * 8, lerp(m.y - 120, m.y - 8 - i * 3, k), 5.5, t * 6 * (1 - k)); }
    s += L(cam, 0, g(tr(-25, 0), p));
    s += A.gradacao({ chave: [800, 400], cor: '#FFE7B0', op: 0.2, opBase: 0.3 });
    return s + hud('MARANHÃO', 1);
  }
  if (t < 41.6) {   // ruas sem pavimentação: caminha na terra
    const q = CW_TERRA.quadril(t), cam = cam0(q.x + 25, 1760, 4.0);
    let s = ceu([[0, '#A9CDE0'], [1, '#E3EEF2']]) + C.nuvem(300, 400, 1.0, '#F2F2F2');
    s += L(cam, 4, C.casaSimples(-500, 480, { cor: '#C98E5F', reboco: true, telhado: '#8E4A3A' }) + C.casaSimples(100, 460, { cor: '#9FB79A', reboco: true }) + C.casaSimples(650, 480, { cor: '#D9B77E', reboco: true }) + C.poste(380, 900));
    s += chao(cam, [[0, '#B9875A'], [1, '#9C6B42']]) + L(cam, 0, `<rect x="-1500" y="0" width="3000" height="400" fill="url(#txAreia)"/>`);
    s += L(cam, 2.2, A.fios(-1200, 1200, -700, t, { passarinhos: 3, flecha: 50 }) + A.arvore(-260, 560, t, { seed: 17, cor: '#5A9A48' }) + A.cerca(-1200, 1200, { h: 100, esp: 80 }) + A.capim(-1200, 1200, t, { seed: 29, n: 40, h: [20, 45], cor: '#7A9A48' }) + A.galinha(-60, t, 1, 1) + A.galinha(90, t, 0.9, 2) + A.galinha(260, t, 1, 3));
    let terra = A.poca(-160, 70, 90, t, '#A9C3CF') + A.poca(240, 40, 70, t, '#A9C3CF') + A.pedrinhas(-700, 700, { seed: 18, n: 30, cor: '#8A6440' });
    for (let i = 0; i < 6; i++) terra += `<path d="M${-900 + i * 320} ${20 + (i % 3) * 30}q60 -6 120 4t140 -2" stroke="#8A6440" stroke-width="4" fill="none" opacity=".5"/>`;
    for (const [x, y, w] of [[-260, 30, 120], [120, 60, 160], [420, 20, 110], [-60, 120, 200]]) terra += elip(x, y, w, w * 0.14, '#7E6B52', 0, 'opacity=".8"') + elip(x - 10, y - 3, w * 0.7, w * 0.06, '#A9C3CF', 0, 'opacity=".7"');
    for (let i = 0; i < 20; i++) terra += circ(-600 + i * 70, 10 + (i * 37) % 90, 4, '#8A6440', 0);
    s += L(cam, 0, terra);
    const r = desenhaCaminhada(CW_TERRA, t, { brow: 'preocupado', boca: 'reta', blink: piscar(t, 3) });
    s += L(cam, 0, r.svg + g(tr(q.x, 0), etq('MARANHÃO', q.y - B.VOCE.prop.torso - 2 * B.VOCE.prop.cabecaR - 30, 1, '#E2463C')));
    // poeira nos pés
    const pr = rng(2); for (let i = 0; i < 6; i++) { const k = (t * 2 + i / 6) % 1; s += L(cam, 0, circ(q.x - 40 - k * 60 + pr() * 20, -8 - k * 20, 6 + k * 10, '#C9A27A', 0, `opacity="${f(0.5 * (1 - k))}"`)); }
    s += `<g filter="url(#dof2)">` + L(cam, -1.2, A.capim(q.x - 170, q.x - 80, t, { seed: 19, n: 5, h: [50, 90], cor: '#7A9A48' })) + `</g>`;
    s += A.particulas(t, { seed: 25, n: 18, cor: '#E8C9A0', vel: 6, op: 0.5, vento: 20 });
    s += A.gradacao({ chave: [800, 400], cor: '#FFE2B0', op: 0.22, opBase: 0.22 });
    return s + hud('MARANHÃO', 1);
  }
  // saneamento: vala a céu aberto, nariz tampado
  const cam = cam0(kf(t, [[41.6, -20], [44.6, 20, 'sine']]), 1760, 4.0);
  let s = ceu([[0, '#A6BFCB'], [1, '#D8E2E6']]);
  s += L(cam, 3.5, C.casaSimples(-300, 520, { cor: '#BFA27E', reboco: true }) + C.casaSimples(320, 480, { cor: '#8FA6A0', reboco: true }) + A.fios(-900, 900, -560, t, { flecha: 40 }) + A.varal(-180, 120, -250, t, { cores: ['#B9C3CD', '#C9A06A', '#8E9AAB'], n: 4 }));
  s += chao(cam, [[0, '#A38766'], [1, '#86694B']]) + L(cam, 0, `<rect x="-1500" y="0" width="3000" height="400" fill="url(#txAreia)"/>`);
  // lixo acumulado e mato
  let lixo = '';
  for (const [x, c, sc] of [[-170, '#2B2B33', 1], [-125, '#3A4A3A', 0.8], [170, '#2B2B33', 0.9]]) lixo += g(tr(x, 0, sc), forma(`M-30 0Q-38 -40 -12 -54L0 -64L10 -54Q36 -40 30 0Z`, c, 2) + `<path d="M-8 -60l-6 -10M6 -60l8 -8" stroke="${OL}" stroke-width="3"/>` + `<path d="M-16 -34q8 -10 14 0" stroke="#5A5A66" stroke-width="2" fill="none"/>`);
  lixo += g(tr(130, -4, 1), tubo([P(-14, 0), P(14, -6)], 9, '#7FB5D0', 1.6)) + g(tr(-90, -2), forma(`M-14 0V-18H14V0Z`, '#C9573F', 1.6)) + A.capim(-260, 260, t, { seed: 27, n: 12, h: [30, 60], cor: '#6E8A3E' });
  s += L(cam, 1.0, lixo);
  let vala = forma(`M-900 40Q0 20 900 40V120Q0 100 -900 120Z`, '#5F6B3E', 3);
  for (let i = 0; i < 6; i++) { const k = (t * 0.4 + i / 6) % 1; vala += elip(-700 + i * 280 + k * 100, 80, 26, 6, '#7D8A4F', 0, `opacity="${f(1 - k)}"`); }
  for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1, x = -200 + i * 140; vala += `<path d="M${x} ${f(40 - k * 160)}q14 -16 0 -32t0 -32" stroke="#8DB04A" stroke-width="5" fill="none" stroke-linecap="round" opacity="${f(Math.sin(Math.PI * k) * 0.8)}"/>`; }
  s += L(cam, -0.6, vala + C.casaSimples(0, 0, { cor: '#000', porta: false, janela: false, h: 0 }).slice(0, 0));
  const tampa = prog(t, 42.2, 42.6);
  const pose = idle(t, 3, { brow: 'bravo', browK: 0.6, boca: 'careta', look: { x: 0.6, y: 0.5 }, virar: 0.3,
    bD: { o: lerp(12, 20, tampa), c: lerp(-8, -155, tampa) }, maoD: 'punho', bE: { o: 16, c: -12 } });
  s += L(cam, 0, pessoa(B.VOCE, pose, -50, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
  // moscas
  for (let i = 0; i < 6; i++) s += L(cam, -0.6, g(tr(Math.sin(t * 4 + i * 2) * 70 + 40, -60 + Math.cos(t * 5 + i) * 40), circ(0, 0, 3, OL, 0) + elip(-3, -3, 3, 2, '#DDE8F0', 0.8) + elip(3, -3, 3, 2, '#DDE8F0', 0.8)));
  s += A.nevoa(1500, 400, '#9DB06A', 0.18);
  s += A.gradacao({ chave: [600, 400], cor: '#D9E2C0', op: 0.12, opBase: 0.3, tom: '#7A8A5A', opTom: 0.1 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S11 · 44,60–52,95 · capital à noite: assaltos, tráfico, desigualdade
cena(44.6, 52.95, 'fade', t => {
  if (t < 47.05) {   // assalto: vulto se aproxima
    const cam = cam0(kf(t, [[44.6, 0], [47.05, -20, 'sine']]), 1760, kf(t, [[44.6, 3.7], [47.05, 4.5, 'in']]));
    let s = ceu([[0, '#0B0F22'], [1, '#1E2440']]) + A.estrelas(t, { seed: 11, n: 45, y1: 700, op: 0.7 }) + A.lua(820, 380, 40, t);
    let casas = C.casaSimples(-420, 520, { cor: '#4A4E66', telhado: '#2C2E40' }) + C.casaSimples(240, 560, { cor: '#3E4A5E', telhado: '#2C2E40' });
    for (const x of [-325, 400]) casas += `<rect x="${x - 50}" y="-215" width="100" height="110" fill="#FFC861" opacity=".8"/>` + C.brilhoRadial(x, -160, 150, '#FFB347', 0.3);
    casas += `<g transform="translate(-60 -150)">` + forma(`M-50 -40H50V40H-50Z`, '#E9E1D0', 2, 'opacity=".8"') + C.txt(0, 8, 'ALUGA-SE', 20, '#3A3340') + `</g>`;
    casas += A.fios(-900, 900, -600, t, { flecha: 40 });
    s += L(cam, 5, casas);
    s += chao(cam, [[0, '#2A2C3A'], [1, '#191A24']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="400" fill="url(#textura)"/>` + A.poca(-110, 60, 80, t, '#5A6E9A'));
    s += L(cam, 1, `<path d="M189 -886L60 0H330Z" fill="#FFE3A0" opacity=".08"/>` + `<ellipse cx="190" cy="6" rx="160" ry="24" fill="#FFE3A0" opacity=".18"/>` + C.poste(120, 900, true) + A.gato(280, t, 0.8, '#1E1A26'));
    s += A.nevoa(1250, 300, '#5A6A9A', 0.25);
    s += `<rect width="${W}" height="${H}" fill="#05060F" opacity=".25"/>`;
    const vk = prog(t, 45.4, 47.0), vx = lerp(-280, -110, E.io(vk));
    let vulto = `<g opacity=".96">` + elip(vx, -150, 30, 34, '#0A0A12', 0) + `<path d="M${vx - 40} 0V-110Q${vx - 40} -130 ${vx} -130Q${vx + 40} -130 ${vx + 40} -110V0Z" fill="#0A0A12"/>` +
      circ(vx - 9, -150, 3.5, '#FFE36A', 0, `opacity="${f(vk)}"`) + circ(vx + 9, -150, 3.5, '#FFE36A', 0, `opacity="${f(vk)}"`) + `</g>`;
    s += L(cam, 0.5, vulto);
    const olha = prog(t, 46.1, 46.4), esconde = prog(t, 46.5, 46.8);
    const pose = idle(t, 3, { brow: olha > 0.5 ? 'preocupado' : 'neutro', boca: olha > 0.5 ? 'o' : 'reta', abre: 0.4, look: { x: lerp(0.3, -1, olha), y: lerp(0.8, 0, olha) }, virar: -olha * 0.4, headRot: -olha * 6, pupila: 1 - olha * 0.2, suor: olha,
      bD: { o: lerp(30, 14, esconde), c: lerp(-110, -30, esconde) }, maoD: 'punho', itemD: esconde < 0.8 ? ((x, y) => forma(`M${f(x - 5)} ${f(y - 18)}H${f(x + 5)}V${f(y + 2)}H${f(x - 5)}Z`, '#1E2430', 1.4) + `<rect x="${f(x - 3.5)}" y="${f(y - 16)}" width="7" height="13" fill="#7FD1FF" opacity="${f(1 - olha * 0.5)}"/>`) : null });
    s += L(cam, 0, pessoa(B.VOCE, pose, 50, { tag: 'MARANHÃO', tagCor: '#E2463C', luz: 'luzNoite' }));
    s += C.brilhoRadial(700, 600, 500, '#FFD58A', 0.12);
    s += A.gradacao({ chave: [760, 700], cor: '#FFD58A', op: 0.18, base: '#04050C', opBase: 0.3 });
    return s + hud('MARANHÃO', 1);
  }
  if (t < 48.15) {   // tráfico: viela com luz de sirene
    const cam = cam0(0, 1760, 3.3);
    let s = ceu([[0, '#0B0F22'], [1, '#1A1E36']]);
    let viela = C.casaSimples(-520, 420, { cor: '#4D4A5E', reboco: true, telhado: '#2C2E40' }) + C.casaSimples(520, 420, { cor: '#4A5466', reboco: true, telhado: '#2C2E40' }) + C.casaSimples(0, 300, { cor: '#3A3E52', h: 420, telhado: '#2C2E40' });
    // pichações e cartazes rasgados
    viela += `<path d="M-130 -300q20 -30 40 0t40 0t40 0" stroke="#7FD1FF" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/>` + `<path d="M60 -330l20 40 20 -40 20 40" stroke="#F08BB0" stroke-width="7" fill="none" opacity=".5" stroke-linecap="round"/>`;
    viela += forma(`M-110 -240H-40V-150H-110Z`, '#C9B79A', 1.6, 'opacity=".6"') + forma(`M90 -250H150V-170L130 -160H90Z`, '#B9C3CD', 1.6, 'opacity=".5"');
    viela += A.fios(-700, 700, -470, t, { flecha: 30, n: 2 }) + A.varal(-200, 200, -420, t, { cores: ['#5A5A6E', '#7A6A5E', '#4A5A6E'], n: 4 });
    s += L(cam, 3, viela) + chao(cam, [[0, '#24263A'], [1, '#15161F']]);
    s += L(cam, 1.4, g(tr(-200, 0), forma(`M-30 0V-80H30V0Z`, '#3A4A3A', 2) + forma(`M-34 -80H34V-92H-34Z`, '#2E3A2E', 2)) + g(tr(210, 0), forma(`M-26 0V-70H26V0Z`, '#3A3A48', 2) + forma(`M-30 -70H30V-80H-30Z`, '#2B2B36', 2)) + A.poca(0, 40, 140, t, '#3A4A70'));
    for (const [x, h] of [[-60, 150], [40, 160]]) s += L(cam, 2, `<path d="M${x - 22} 0V${-h + 30}Q${x - 22} ${-h} ${x} ${-h}Q${x + 22} ${-h} ${x + 22} ${-h + 30}V0Z" fill="#06060C"/>` + circ(x, -h - 12, 18, '#06060C', 0));
    const sir = Math.sin(t * 14);
    s += `<rect width="${W}" height="${H}" fill="${sir > 0 ? '#E2463C' : '#2D7FD0'}" opacity="${f(0.22 + 0.12 * Math.abs(sir))}"/>`;
    s += C.brilhoRadial(sir > 0 ? 120 : 960, 1100, 700, sir > 0 ? '#FF4A3A' : '#3A8CFF', 0.5);
    s += `<ellipse cx="540" cy="1640" rx="300" ry="40" fill="${sir > 0 ? '#FF4A3A' : '#3A8CFF'}" opacity=".35" style="mix-blend-mode:screen"/>`;
    s += A.nevoa(1350, 420, '#5A6A9A', 0.3) + A.particulas(t, { seed: 41, n: 30, cor: '#9AB0D0', vel: 80, sobe: -1, op: 0.35, tam: [0.8, 1.6] });
    s += A.gradacao({ chave: [540, 900], cor: '#FFFFFF', op: 0.05, base: '#000', opBase: 0.5 });
    return s + hud('MARANHÃO', 1);
  }
  // desigualdade: arranha-céus x palafitas, protagonista no meio
  const cam = cam0(kf(t, [[48.15, 0], [52.95, 0]]), 1760, kf(t, [[48.15, 4.0], [52.95, 2.6, 'io']]));
  let s = ceu([[0, '#151A3A'], [0.7, '#3A3060'], [1, '#6A4A70']]);
  s += A.estrelas(t, { seed: 12, n: 40, y1: 650, op: 0.7 }) + A.lua(900, 330, 36, t);
  let ricos = C.predio(-1000, 240, 2000, t, { noite: true, cor: '#2E3D58', luz: 0.6, seed: 7 }) + C.predio(-760, 260, 2600, t, { noite: true, cor: '#3E5070', luz: 0.8, seed: 1 }) + C.predio(-460, 220, 3400, t, { noite: true, cor: '#33445F', luz: 0.85, seed: 2 }) + C.predio(-200, 200, 2200, t, { noite: true, cor: '#465A7C', luz: 0.8, seed: 3 });
  for (const [x, h] of [[-760, 2600], [-460, 3400], [-200, 2200]]) ricos += circ(x, -h - 30, 14, Math.sin(t * 4 + x) > 0 ? '#FF3A3A' : '#5A1A1A', 0) + `<path d="M${x} ${-h}V${-h - 30}" stroke="#2B2B36" stroke-width="5"/>`;
  ricos += C.brilhoRadial(-460, -1400, 1400, '#FFD97A', 0.12);
  s += L(cam, 14, ricos);
  const hy = tela(cam, 500, P(0, 0)).y;
  s += chao(cam, [[0, '#2A2A3E'], [1, '#1A1A26']]);
  // água e palafitas à direita
  let pal = `<rect x="80" y="-10" width="1400" height="400" fill="#1F3550"/>` + C.palafita(330, 260, 260, '#7A5C42', t) + C.palafita(680, 280, 240, '#6B5040', t) + C.palafita(1040, 260, 250, '#80634A', t);
  for (let i = 0; i < 8; i++) { const o = (t * 20 + i * 70) % 140; pal += `<path d="M${80 + i * 170 + o} ${30 + (i % 4) * 22}q30 -8 60 0t60 0" stroke="#6E8FB0" stroke-width="3" fill="none" opacity=".6"/>`; }
  for (const x of [370, 720, 1080]) pal += circ(x, -270, 10, '#FFC96A', 0, `opacity="${f(0.55 + 0.25 * Math.sin(t * 5 + x))}"`) + C.brilhoRadial(x, -270, 60, '#FFC96A', 0.4) + `<rect x="${x - 4}" y="20" width="8" height="${f(60 + Math.sin(t * 3 + x) * 10)}" fill="#FFC96A" opacity=".35"/>`;
  pal += g(tr(520, 40), C.canoa(0, 0, 200, '#5E4632'));
  s += L(cam, 3, pal);
  s += L(cam, 3, g(tr(-420, 0), forma(`M-300 0V-420H300V0Z`, '#2E3B55', 3) + C.txt(0, -440, '', 10) + [...Array(4)].map((_, i) => `<rect x="${-260 + i * 140}" y="-380" width="100" height="160" fill="#FFE08A"/>`).join('')));
  s += L(cam, 0.8, `<path d="M0 60V-60" stroke="#F4C430" stroke-width="5" stroke-dasharray="14 10"/>`);
  const olhaE = kf(t, [[48.6, 0], [49.0, -1, 'io'], [50.3, -1], [50.7, 1, 'io'], [51.9, 1], [52.3, 0, 'io']]);
  const pose = idle(t, 3, { brow: 'triste', boca: 'triste', look: { x: olhaE, y: -0.2 }, virar: olhaE * 0.35, headRot: olhaE * 5, bE: { o: 14, c: -12 }, bD: { o: 14, c: -12 } });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C', luz: 'luzNoite' }));
  s += A.nevoa(1150, 260, '#6A5A9A', 0.25);
  s += A.gradacao({ chave: [300, 700], cor: '#FFD97A', op: 0.12, base: '#05040E', opBase: 0.4 });
  void hy;
  return s + hud('MARANHÃO', 1);
});

// ---------------- S12 · 52,95–60,45 · interior: agricultura, pesca, programas sociais
cena(52.95, 60.45, 'whip', t => {
  if (t < 54.45) {  // estrada do interior
    const cam = cam0(kf(t, [[52.95, -260], [54.45, 160, 'io']]), 1760, 3.0);
    let s = ceu([[0, '#79C3EA'], [1, '#E6F5FA']]) + C.sol(840, 420, 70, t, { raios: false }) + C.nuvem(300, 380, 1.1);
    s += L(cam, 30, C.duna(-1200, 2600, 300, '#8BC27A', '#6FA862') + C.duna(1400, 2800, 360, '#7AB86E', '#62A05A'));
    s += L(cam, 6, [...Array(9)].map((_, i) => C.palmeira(-1600 + i * 420, 700 + (i % 3) * 90, t, { seed: i + 2, coco: false })).join(''));
    s += A.passaros(t, { seed: 8, n: 7, x0: -100, y0: 420, vx: 90, esp: 44, cor: '#2E4A5A' });
    s += chao(cam, [[0, '#8FC46F'], [1, '#6FA556']]);
    let gado = '';
    for (const [x, sc] of [[-700, 1], [-560, 0.9], [420, 1], [900, 0.95]]) gado += g(tr(x, 0, sc), forma(`M-60 -40Q-62 -80 -20 -84H40Q62 -80 60 -50L80 -70L92 -56L70 -36V-30H-60Z`, '#F4F1EA', 2) + [...Array(4)].map((_, i) => tubo([P(-50 + i * 30, -32), P(-50 + i * 30, 0)], 7, '#E8E3D8', 1.6)).join('') + circ(-10, -60, 10, '#5A4A3A', 0));
    s += `<g filter="url(#dof1)">` + L(cam, 10, gado + A.arvore(-300, 600, t, { seed: 41, cor: '#4E9A48' }) + A.arvore(1200, 680, t, { seed: 42, cor: '#3E8E4E' })) + `</g>`;
    s += L(cam, 1.6, A.cerca(-3000, 3000, { h: 110, esp: 90, cor: '#8C6A45' }) + A.capim(-3000, 3000, t, { seed: 43, n: 70, h: [30, 60], cor: '#5A9A48' }));
    s += L(cam, 0, `<path d="M-3000 -10H3000V80H-3000Z" fill="#C9935F"/><rect x="-3000" y="-10" width="6000" height="90" fill="url(#txAreia)"/>` + `<path d="M-3000 34H3000" stroke="#B07E4E" stroke-width="4" stroke-dasharray="40 30" opacity=".6"/>` + C.placa(-60, -200, 'INTERIOR', { w: 250, h: 66, cor: '#2F7D4F' }) + `<path d="M75 -233l30 0 0 -12 26 22 -26 22 0 -12 -30 0z" fill="#fff" stroke="${OL}" stroke-width="2"/>`);
    s += `<g filter="url(#dof2)">` + L(cam, -1.2, A.capim(-900, 900, t, { seed: 44, n: 26, h: [60, 110], cor: '#6FA556' })) + `</g>`;
    s += A.raios(840, 420, t, { ang: 125, abre: 50, n: 7, op: 0.1, seed: 12 }) + A.particulas(t, { seed: 45, n: 16, cor: '#FFFBE0', vel: 8, op: 0.45 });
    s += A.gradacao({ chave: [840, 420], cor: '#FFF0C0', op: 0.22, opBase: 0.15 });
    return s + hud('MARANHÃO', 1);
  }
  if (t < 56.3) {  // agricultura: roça de mandioca
    const cam = cam0(0, 1760, kf(t, [[54.45, 3.3], [56.3, 3.55, 'sine']]));
    let s = ceu([[0, '#86CBEE'], [1, '#EAF6FA']]) + C.sol(880, 400, 64, t, { raios: false });
    s += L(cam, 12, C.duna(0, 3000, 260, '#8BC27A', '#6FA862') + [...Array(6)].map((_, i) => C.palmeira(-1300 + i * 520, 760, t, { seed: i + 11, coco: false })).join(''));
    s += L(cam, 4, C.casaSimples(520, 440, { cor: '#E3C08A', telhado: '#8E4A3A', reboco: true }));
    s += A.passaros(t, { seed: 9, n: 4, x0: 200, y0: 360, vx: 50, esp: 50, cor: '#2E4A5A' });
    s += chao(cam, [[0, '#B88A5A'], [1, '#9A6E43']]) + L(cam, 0, `<rect x="-1500" y="0" width="3000" height="400" fill="url(#txAreia)"/>`);
    s += L(cam, 2.8, A.cerca(-1200, 1200, { h: 100, esp: 85 }) + A.arvore(-330, 520, t, { seed: 46, frutas: '#F4A23C', larg: 0.9 }) + A.galinha(220, t, 0.9, 6) + A.galinha(300, t, 1, 7));
    let roca = '';
    for (let j = 0; j < 3; j++) for (let i = -6; i <= 6; i++) roca += C.mandioca(i * 120 + (j % 2) * 60, 0.9 + j * 0.15, t, i + j * 13).replace('translate(', `translate(0 ${j * 40}) translate(`);
    s += L(cam, 1.5, roca);
    const enx = Math.sin(t * 5.5), golpe = Math.max(0, enx);
    const pai = idle(t, 11, { brow: 'neutro', boca: 'leve', lean: 6 + golpe * 6, bE: { o: lerp(140, 40, golpe), c: lerp(30, -20, golpe) }, bD: { o: lerp(130, 35, golpe), c: lerp(30, -10, golpe) }, maoE: 'punho', maoD: 'punho', suor: 0.5,
      itemD: (x, y, a) => g(`translate(${f(x)} ${f(y)}) rotate(${f(-a + 180)})`, tubo([P(0, -50), P(0, 70)], 4, '#8C6A45', 1.4) + forma(`M-4 -50H24V-30H-4Z`, '#9AA3AD', 1.6)) });
    s += L(cam, 0.3, pessoa(B.PAI, pai, -90));
    const mae = idle(t, 12, { brow: 'feliz', boca: 'sorriso', bE: { o: 165, c: 15 }, bD: { o: 165, c: 15 }, maoE: 'aberta', maoD: 'aberta' });
    const mr = B.boneco(B.MAE, mae);
    s += L(cam, 0.6, g(tr(25, 0), B.sombraChao(0, 20) + mr.svg + g(tr((mr.juntas.maoE.x + mr.juntas.maoD.x) / 2, mr.juntas.maoE.y - 10), forma(`M-40 0H40L30 34H-30Z`, '#C69C5D', 2) + [...Array(5)].map((_, i) => elip(-24 + i * 12, -4, 9, 5, '#A9673B', 1.4)).join(''))));
    const fi = idle(t, 13, { brow: 'feliz', boca: 'sorriso', pulo: Math.max(0, Math.sin(t * 6)) * 3, bD: { o: 50, c: -60 }, maoD: 'punho', itemD: (x, y) => forma(`M${f(x - 14)} ${f(y - 10)}H${f(x + 14)}V${f(y + 18)}H${f(x - 14)}Z`, '#4FA3D9', 1.6) + `<path d="M${f(x + 14)} ${f(y - 4)}L${f(x + 34)} ${f(y - 14)}" stroke="${OL}" stroke-width="6"/><path d="M${f(x + 14)} ${f(y - 4)}L${f(x + 34)} ${f(y - 14)}" stroke="#4FA3D9" stroke-width="3"/>` });
    s += L(cam, 0, pessoa(B.FILHA, fi, 115));
    // gotas do regador
    for (let i = 0; i < 6; i++) { const k = (t * 2.4 + i / 6) % 1; s += L(cam, 0, circ(150 + k * 26 + i * 2, -40 + k * k * 60, 2.4, '#7FC7F0', 0, `opacity="${f(1 - k)}"`)); }
    s += A.raios(880, 400, t, { ang: 120, abre: 50, n: 7, op: 0.1, seed: 13 }) + A.particulas(t, { seed: 47, n: 16, cor: '#FFF2C8', vel: 8, op: 0.45 });
    s += A.gradacao({ chave: [880, 400], cor: '#FFE2A0', op: 0.25, opBase: 0.18 });
    return s + hud('MARANHÃO', 1);
  }
  if (t < 57.6) {  // pesca: canoa no rio, rede lançada
    const cam = cam0(0, 1650, 3.5);
    let s = ceu([[0, '#F7B26A'], [1, '#FCE3B0']]) + C.sol(540, 640, 100, t, { raios: false, cor: '#FFC85A' });
    const hy = tela(cam, 500, P(0, 0)).y;
    s += L(cam, 15, [...Array(8)].map((_, i) => C.palmeira(-1700 + i * 480, 650, t, { seed: i + 21, coco: false, cor: '#3E7D4A' })).join(''));
    s += C.mar(0, W, hy - 2, H - hy, t, { cor: '#2C6E8E', claro: '#6FA8C0', espuma: '#E9F4F8' });
    // reflexo do sol na água (coluna cintilante)
    for (let i = 0; i < 18; i++) { const y = hy + 8 + i * 26, w = (60 - i * 2) * (0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i * 1.7))); s += `<rect x="${f(540 - w / 2 + Math.sin(t * 2 + i) * 10)}" y="${f(y)}" width="${f(w)}" height="6" rx="3" fill="#FFE29A" opacity="${f(0.7 - i * 0.03)}"/>`; }
    // mangue nas margens + canoas distantes + gaivotas
    let mang = '';
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const x = sx * (380 + i * 70); mang += `<path d="M${x} -40Q${x - 20} -10 ${x - 34} 20M${x} -40Q${x + 6} -6 ${x + 24} 22M${x} -40Q${x - 4} 0 ${x - 6} 24" stroke="#3A2A1E" stroke-width="5" fill="none"/>` + A.arvore(x, 260, t, { seed: 50 + i, cor: '#2E6A3A', tronco: '#3A2A1E', larg: 0.7 }); }
    s += `<g filter="url(#dof1)">` + L(cam, 6, mang + g(tr(-200, 10), C.canoa(0, 0, 160, '#5E4632')) + g(tr(260, 16), C.canoa(0, 0, 140, '#6E4E36'))) + `</g>`;
    s += A.gaivota(300, 520, t, 0.7, 4) + A.gaivota(760, 470, t, 0.55, 5);
    const bob = Math.sin(t * 2) * 4;
    const lanca = prog(t, 56.45, 57.0);
    const pai = idle(t, 11, { brow: 'feliz', boca: 'sorriso', bE: { o: lerp(60, 160, E.back(lanca)), c: 10 }, bD: { o: lerp(60, 150, E.back(lanca)), c: 10 }, maoE: 'aberta', maoD: 'aberta', lean: lerp(-6, 6, lanca) });
    let barco = g(tr(0, bob), C.canoa(0, 10, 380) + pessoa(B.PAI, pai, -40, { sombra: false }).replace('translate(-40 0)', 'translate(-40 -10)'));
    if (lanca > 0) { const rk = E.out(lanca); barco += `<path d="M${f(40)} -150Q${f(150 * rk)} ${f(-320 * rk)} ${f(320 * rk)} ${f(-40 + 30 * rk)}" stroke="#E8E3D8" stroke-width="2" fill="none" opacity="${f(rk)}"/>` + g(tr(320 * rk, -60 + 30 * rk, rk), `<path d="M-70 0Q0 -90 70 0Z" fill="none" stroke="#E8E3D8" stroke-width="3"/>` + [...Array(6)].map((_, i) => `<path d="M${-60 + i * 24} 0L${-30 + i * 12} -60" stroke="#E8E3D8" stroke-width="1.6"/>`).join('')); }
    s += L(cam, 0, barco);
    const pk = prog(t, 57.0, 57.55);
    if (pk > 0 && pk < 1) s += L(cam, 0, C.peixeFrito(380 - pk * 80, -120 * Math.sin(Math.PI * pk), 0.4, -40 + pk * 80).replace('#D98B2B', '#7FA8C9').replace('#C77A22', '#5E88A8'));
    // ondulação ao redor da canoa
    for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; s += L(cam, 0, elip(0, 20 + bob, 220 + k * 140, 16 + k * 10, 'none', 0, `stroke="#E9F4F8" stroke-width="3" opacity="${f(0.6 * (1 - k))}"`)); }
    s += A.gradacao({ chave: [540, 640], cor: '#FFB65A', op: 0.3, opBase: 0.25, tom: '#FF9A4A', opTom: 0.07 });
    return s + hud('MARANHÃO', 1);
  }
  // programas sociais: família em frente de casa, mãe mostra o cartão
  const cam = cam0(0, 1760, kf(t, [[57.6, 3.6], [60.45, 3.9, 'sine']]));
  let s = ceu([[0, '#8CCDEE'], [1, '#EAF6FA']]) + C.nuvem(820, 420, 0.9);
  s += chao(cam, [[0, '#C9A06A'], [1, '#A9824F']]) + L(cam, 0, `<rect x="-1500" y="0" width="3000" height="400" fill="url(#txAreia)"/>`);
  s += L(cam, 6, C.palmeira(-520, 800, t, { seed: 31 }) + A.arvore(560, 620, t, { seed: 33, frutas: '#F4A23C' }));
  s += L(cam, 2.4, `<rect x="-380" y="-8" width="760" height="20" fill="#1c1720" opacity=".15"/>` + C.casaSimples(0, 760, { cor: '#E3C08A', telhado: '#8E4A3A', reboco: true }) + A.varal(-330, -120, -250, t) + A.vaso(80, 1, t, { seed: 35, flores: '#F08BB0' }) + A.vaso(320, 0.9, t, { seed: 36, cor: '#2D7FD0' }) + A.fios(-1000, 1000, -560, t, { passarinhos: 2, flecha: 40 }));
  s += L(cam, 1.2, A.galinha(-230, t, 0.9, 4) + A.galinha(250, t, 1, 5) + A.cachorro(200, t, 0.85, '#8E6A44') + A.capim(-400, 400, t, { seed: 37, n: 16, h: [20, 40], cor: '#7A9A48' }));
  const mostra = prog(t, 57.9, 58.3);
  const mae = idle(t, 12, { brow: 'feliz', boca: 'sorriso', abre: 0.5, bD: { o: lerp(12, 70, E.back(mostra)), c: lerp(-8, 40, mostra) }, maoD: 'punho',
    itemD: (x, y) => mostra > 0.2 ? g(tr(x + 6, y - 22, 1), forma(`M-30 -18H30V18H-30Z`, '#2F7D4F', 1.8) + `<rect x="-24" y="-8" width="14" height="10" rx="2" fill="#F4C430"/>` + C.txt(8, 4, 'BENEFÍCIO', 7.5, '#FFF') + C.txt(0, 14, 'SOCIAL', 7.5, '#FFF')) : '' });
  s += L(cam, 0, pessoa(B.PAI, idle(t, 11, { brow: 'feliz', boca: 'leve', bD: { o: 40, c: -50 } }), -100) + pessoa(B.MAE, mae, 0) + pessoa(B.FILHA, idle(t, 13, { brow: 'feliz', boca: 'sorriso', bE: { o: 140, c: 20 }, maoE: 'aberta', look: { x: -0.7, y: -0.5 } }), 100));
  const moedas = prog(t, 58.8, 60.2);
  for (let i = 0; i < 4; i++) { const k = E.bounce(prog(moedas, i * 0.2, i * 0.2 + 0.4)); if (k > 0) s += L(cam, 0, C.moeda(140, lerp(-260, -14 - i * 10, k), 9, 0)); }
  s += A.particulas(t, { seed: 49, n: 14, cor: '#FFF6D8', vel: 8, op: 0.4 });
  s += A.gradacao({ chave: [800, 420], cor: '#FFF0C0', op: 0.22, opBase: 0.18 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S13 · 60,45–71,60 · Lençóis Maranhenses
cena(60.45, 71.6, 'flash', t => {
  if (t < 63.3) {  // close: rosto deslumbrado
    const cam = cam0(0, 1880, kf(t, [[60.45, 6.0], [63.3, 6.8, 'sine']]));
    let s = ceu([[0, '#62C2EC'], [1, '#DDF3FB']]) + C.sol(860, 380, 70, t);
    s += `<g filter="url(#dof2)">` + L(cam, 20, C.duna(-1400, 2400, 260) + C.duna(0, 2400, 300) + C.lagoa(900, 40, 900, 80, t)) + `</g>`;
    s += A.passaros(t, { seed: 13, n: 5, x0: 120, y0: 470, vx: 50, esp: 46, cor: '#2E4A5A' });
    const enc = prog(t, 61.4, 61.9);
    const pose = idle(t, 3, { brow: enc > 0.5 ? 'surpreso' : 'feliz', boca: enc > 0.5 ? 'o' : 'sorriso', abre: 0.8, pupila: 1 + enc * 0.15, look: { x: 0.2, y: -0.4 }, rubor: 0.6 });
    s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C', sombra: false }));
    for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1; s += `<path d="M${200 + i * 140} ${f(780 - k * 120)}l6 18 18 6 -18 6 -6 18 -6 -18 -18 -6 18 -6z" fill="#FFF" opacity="${f(Math.sin(Math.PI * k) * enc)}"/>`; }
    s += A.particulas(t, { seed: 51, n: 40, cor: '#FFF8E8', vel: 4, op: 0.55, vento: 90, tam: [1, 2.4] });
    s += A.raios(860, 380, t, { ang: 130, abre: 50, n: 8, op: 0.12, seed: 14 });
    s += A.gradacao({ chave: [860, 380], cor: '#FFF6D8', op: 0.28, opBase: 0.12 });
    return s + hud('MARANHÃO', 1);
  }
  // panorama: dunas brancas e lagoas; câmera em travelling; salto na lagoa
  const camx = kf(t, [[63.3, -500], [67.5, 200, 'io'], [71.6, 420, 'io']]);
  const cam = cam0(camx, 1290, kf(t, [[63.3, 1.7], [67.6, 2.0, 'io'], [71.6, 2.4, 'io']]));
  let s = ceu([[0, '#3DA9E6'], [0.7, '#9AD8F4'], [1, '#E8F7FC']]) + C.nuvem(200 - t * 3, 330, 1.2) + C.nuvem(760 - t * 5, 420, 0.9);
  s += L(cam, 60, C.duna(-2200, 3200, 480) + C.duna(400, 3400, 560) + C.duna(2800, 3200, 460));
  s += L(cam, 25, C.lagoa(-1400, 40, 900, 120, t) + C.lagoa(900, 50, 1100, 140, t + 0.4) + C.duna(-500, 1800, 300) + C.duna(1800, 2000, 340));
  s += chao(cam, [[0, '#F3EBD7'], [1, '#E5D9BF']]);
  s += L(cam, 0, `<rect x="-3000" y="0" width="6000" height="900" fill="url(#txAreia)" opacity=".7"/>` + [...Array(10)].map((_, i) => `<path d="M${-2000 + (i % 5) * 700} ${40 + i * 45}q90 -14 180 0t180 0" stroke="#D9CBA6" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/>`).join(''));
  s += L(cam, 6, C.lagoa(-900, 80, 1300, 220, t + 0.8) + C.duna(400, 1500, 280) + A.capim(-1300, -1050, t, { seed: 53, n: 6, h: [40, 70], cor: '#7FA85A' }) + A.capim(1250, 1450, t, { seed: 54, n: 5, h: [40, 70], cor: '#7FA85A' }));
  s += A.passaros(t, { seed: 14, n: 6, x0: -50, y0: 380, vx: 60, esp: 44, cor: '#2E4A5A' });
  // lagoa principal à direita do personagem
  s += L(cam, 0.8, C.lagoa(620, 90, 900, 180, t));
  // protagonista: braços abertos no topo da duna, depois corre e salta na lagoa
  const corre = prog(t, 69.2, 70.2), salto = prog(t, 69.9, 70.7);
  const x = lerp(-60, 520, E.io(corre)), y = -Math.sin(Math.PI * salto) * 130 + (salto > 0.95 ? 40 : 0);
  let pers;
  if (salto < 0.97) {
    const pose = idle(t, 3, { brow: 'feliz', boca: 'sorriso', abre: 1, bE: { o: corre > 0 ? 160 : 120, c: 10 }, bD: { o: corre > 0 ? 160 : 120, c: 10 }, maoE: 'aberta', maoD: 'aberta',
      liftE: corre > 0 && corre < 1 ? Math.max(0, Math.sin(t * 18)) * 14 : salto > 0 ? 18 : 0, liftD: corre > 0 && corre < 1 ? Math.max(0, -Math.sin(t * 18)) * 14 : salto > 0 ? 10 : 0, pulo: -y });
    pers = pessoa(B.VOCE, pose, x, { tag: 'MARANHÃO', tagCor: '#E2463C', sombra: salto === 0 });
  } else pers = '';
  s += L(cam, 0, `<path d="M-900 0Q-300 -40 200 0Z" fill="#FBF6EA"/>` + pers);
  if (salto > 0.9) { const sk = prog(t, 70.6, 71.5); for (let i = 0; i < 12; i++) { const a = rad(-170 + i * 14); s += L(cam, 0.8, circ(560 + Math.cos(a) * 120 * sk, 60 + Math.sin(a) * 160 * sk + sk * sk * 120, 12 * (1 - sk) + 3, '#CFF6F5', 2)); }
    s += L(cam, 0.8, elip(560, 80, 90 * (0.5 + sk), 22 * (0.5 + sk), 'none', 4, `opacity="${f(1 - sk)}"`)); }
  const lbl = prog(t, 63.4, 63.8);
  s += A.particulas(t, { seed: 55, n: 36, cor: '#FFF8E8', vel: 4, op: 0.5, vento: 110, tam: [1, 2.2], y0: 700, y1: 1800 });
  s += A.gradacao({ chave: [700, 300], cor: '#FFF6D8', op: 0.25, opBase: 0.12 });
  s += g(`translate(540 ${f(470)}) scale(${f(E.back(lbl))})`, C.etiqueta(0, 0, 'LENÇÓIS MARANHENSES', { tam: 46, cor: '#1F7A8C', borda: '#BFF3F0' }));
  return s + hud('MARANHÃO', 1);
});

// ---------------- S14 · 71,60–78,40 · história: franceses e portugueses
cena(71.6, 78.4, 'fade', t => {
  const cam = cam0(kf(t, [[71.6, 20], [78.4, -10, 'sine']]), 1760, 3.1);
  let s = ceu([[0, '#E9D3A6'], [1, '#F5E8C9']]);
  const hy = tela(cam, 500, P(0, 0)).y;
  s += C.mar(0, W, hy - 4, 300, t, { cor: '#6F8E8A', claro: '#9DB4A8', espuma: '#F4EBD6' });
  const nauFr = kf(t, [[71.6, 1100], [73.2, 250, 'out']]), nauPt = kf(t, [[75.3, 1300], [77.0, 520, 'out']]);
  s += C.nuvem(200 + t * 4 - 300, 380, 1.0, '#F7EEDC', '#E3D3B0') + C.nuvem(720 + t * 3 - 230, 300, 0.7, '#F7EEDC', '#E3D3B0');
  s += A.gaivota(300, 600, t, 0.7, 6) + A.gaivota(820, 520, t, 0.55, 7);
  s += L(cam, 10, C.nau(nauFr, -10, t, 'fr', 0.8) + (t > 75.3 ? C.nau(nauPt, 20, t + 1, 'pt', 0.85) : ''));
  s += `<rect x="0" y="${f(hy + 300)}" width="${W}" height="${H}" fill="#DCC48F"/><rect x="0" y="${f(hy + 300)}" width="${W}" height="${H}" fill="url(#txAreia)"/>`;
  s += `<path d="M0 ${f(hy + 300)}Q540 ${f(hy + 330 + Math.sin(t * 1.5) * 8)} ${W} ${f(hy + 300)}" stroke="#F4EBD6" stroke-width="6" fill="none" opacity=".8"/>`;
  s += L(cam, 6, A.arvore(-620, 560, t, { seed: 61, cor: '#6E8F55', tronco: '#8E7452' }) + A.arvore(-420, 480, t, { seed: 62, cor: '#5E7F48', tronco: '#8E7452' }));
  s += L(cam, 3, C.palmeira(-700, 760, t, { seed: 41, cor: '#6E8F55', tronco: '#8E7452' }) + C.palmeira(-480, 640, t, { seed: 42, cor: '#6E8F55', tronco: '#8E7452' }) + C.arbusto(-300, 1.3, '#6E8F55') + A.pedrinhas(200, 500, { seed: 63, n: 6, cor: '#9A8A70', y0: -10, y1: 10, r0: 10, r1: 24 }));
  // caixotes e canhão junto ao mastro
  s += L(cam, 1.2, g(tr(-190, 0), forma(`M-34 0V-60H34V0Z`, '#9C7650', 2) + `<rect x="-34" y="-60" width="68" height="60" fill="url(#txMadeira)"/>` + `<path d="M-34 -30H34M-34 -60L34 0" stroke="#5E3B22" stroke-width="3"/>` + forma(`M-24 -60V-100H30V-60Z`, '#A88458', 2)) +
    g(tr(240, 0), forma(`M-50 -40L60 -62L64 -48L-46 -26Z`, '#3A3A40', 2) + circ(-20, -14, 16, '#6B4428', 2) + circ(-20, -14, 5, '#3A3A40', 0) + circ(64, -55, 6, '#1c1720', 0)));
  // mastro com a bandeira: francesa sobe, depois troca pela portuguesa
  const sobeFr = prog(t, 73.6, 74.3), troca = prog(t, 76.5, 77.4);
  let mastro = tubo([P(0, 0), P(0, -420)], 7, '#5E3B22', 2);
  const yb = t < 76.5 ? lerp(-200, -420, E.out(sobeFr)) : lerp(-420, -200, E.in(prog(troca, 0, 0.5)));
  if (troca < 0.5) mastro += g(tr(0, yb), C.bandeiraHist('fr', t, 0.7).replace(/<path d="M0 -8L0 260"[^>]*\/>/, ''));
  else mastro += g(tr(0, lerp(-200, -420, E.out(prog(troca, 0.5, 1)))), C.bandeiraHist('pt', t, 0.7));
  s += L(cam, 0.4, g(tr(25, 0), mastro));
  const fr = idle(t, 21, { brow: 'feliz', boca: 'sorriso', bD: { o: 150, c: 10 }, maoD: 'aberta', look: { x: 0.6, y: -0.6 } });
  const frX = t < 75.6 ? -70 : lerp(-70, -240, E.io(prog(t, 75.6, 76.6)));
  s += L(cam, 0, pessoa(B.FRANCES, fr, frX));
  if (t > 75.6) { const pt = idle(t, 22, { brow: 'desconfiado', boca: 'leve', bE: { o: lerp(12, 120, prog(t, 76.4, 76.8)), c: 30 }, maoE: 'aponta', look: { x: -0.7 } });
    s += L(cam, 0, pessoa(B.PORTUGUES, pt, lerp(330, 115, E.out(prog(t, 75.6, 76.6))))); }
  const l1 = prog(t, 74.3, 74.6), l2 = prog(t, 77.26, 77.6);
  if (l1 > 0 && t < 76.4) s += g(`translate(540 470) scale(${f(E.back(l1))})`, C.etiqueta(0, 0, 'FRANCESES', { tam: 50, cor: '#2E58A6', borda: '#C8D8F5' }));
  if (l2 > 0) s += g(`translate(540 470) scale(${f(E.back(l2))})`, C.etiqueta(0, 0, 'PORTUGUESES', { tam: 50, cor: '#A33A2E', borda: '#F5CFC8' }));
  // papel antigo (sépia + textura)
  s = `<g filter="url(#sepia)">${s}</g><defs><filter id="sepia"><feColorMatrix type="matrix" values=".75 .35 .1 0 0  .3 .7 .1 0 0  .2 .3 .5 0 0  0 0 0 1 0"/></filter></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#papel)" opacity=".5"/>` + C.brilhoRadial(540, 960, 1300, '#000', 0).replace('stop-opacity="0"/></radialGradient>', 'stop-opacity=".0"/></radialGradient>');
  return s;
});

// ---------------- S15 · 78,40–86,30 · influências indígenas, africanas e europeias → cultura única
cena(78.4, 86.3, 'flash', t => {
  const cam = cam0(0, 1760, kf(t, [[78.4, 3.8], [86.3, 4.2, 'sine']]));
  const une = prog(t, 83.6, 84.6), festa = prog(t, 84.4, 85.0);
  let s = C.gradV([[0, festa > 0 ? '#2A1F5E' : '#F6E7C8'], [1, festa > 0 ? '#7A2F6A' : '#EFD3A0']], 0, 0, W, H);
  if (festa > 0) for (let i = 0; i < 18; i++) { const a = rad(i * 20 + t * 25); s += `<path d="M540 760L${f(540 + Math.cos(a) * 1500)} ${f(760 + Math.sin(a) * 1500)}L${f(540 + Math.cos(a + 0.11) * 1500)} ${f(760 + Math.sin(a + 0.11) * 1500)}Z" fill="${['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0'][i % 4]}" opacity="${f(0.35 * festa)}"/>`; }
  // painel de chita (tecido floral das festas) ao fundo do palco
  if (festa <= 0) { let fl = '<rect width="180" height="180" fill="#1F3A7A"/>';
    for (const [x, y, c] of [[45, 45, '#E2463C'], [135, 135, '#F4C430'], [135, 40, '#F08BB0'], [40, 140, '#FFFFFF']]) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; fl += `<ellipse cx="${f(x + Math.cos(a) * 14)}" cy="${f(y + Math.sin(a) * 14)}" rx="11" ry="8" transform="rotate(${f(k * 60)} ${f(x + Math.cos(a) * 14)} ${f(y + Math.sin(a) * 14)})" fill="${c}"/>`; } fl += `<circle cx="${x}" cy="${y}" r="8" fill="#F4C430"/><path d="M${x + 18} ${y + 14}q14 4 22 -6" stroke="#2FA35A" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
    s += `<defs><pattern id="chita" width="180" height="180" patternUnits="userSpaceOnUse">${fl}</pattern></defs><rect x="0" y="0" width="${W}" height="1320" fill="url(#chita)" opacity=".85"/><rect x="0" y="0" width="${W}" height="1320" fill="#0A0618" opacity=".25"/>`; }
  // palco: tábuas, cortinas de veludo e refletores (cultura em cena)
  s += chao(cam, [[0, festa > 0 ? '#3A2650' : '#B98A5A'], [1, festa > 0 ? '#24173A' : '#8E6440']]) + L(cam, 0, `<rect x="-900" y="0" width="1800" height="500" fill="url(#txMadeira)" opacity=".8"/>` + [...Array(8)].map((_, i) => `<path d="M-900 ${10 + i * i * 7 + i * 10}H900" stroke="#5E3B22" stroke-width="2" opacity=".5"/>`).join(''));
  if (festa <= 0) { s += A.raios(540, -100, t, { ang: 90, abre: 26, n: 3, op: 0.16, cor: '#FFF1C8', seed: 15, comp: 2000 }); s += A.particulas(t, { seed: 57, n: 24, cor: '#FFF6D8', vel: 8, op: 0.45 }); }
  else { s += C.bandeirinhas(-40, 1120, 230, t, 16) + A.fogos(t, 240, 360, 84.5, { cor: '#F4C430' }) + A.fogos(t, 860, 300, 84.9, { cor: '#2FA35A' }) + A.bokeh(t, { seed: 58, n: 16, cores: ['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0'], op: 0.2 });
    s += L(cam, 1.5, A.multidao(-330, -110, t, { seed: 59, n: 4, cor: '#1A1028', ritmo: 8, braco: 0.8 }) + A.multidao(110, 330, t, { seed: 60, n: 4, cor: '#1A1028', ritmo: 8, braco: 0.8 })); }
  const cort = festa > 0 ? '#7C2A86' : '#A3262E';
  s += A.cortina(-20, -20, 170, 1700, t, cort, 1) + A.cortina(1100, -20, 170, 1700, t + 1, cort, -1) + forma(`M-20 -20H1100V110Q540 150 -20 110Z`, cort, 4) + `<path d="M-20 110Q540 150 1100 110" stroke="#F4C430" stroke-width="8" fill="none"/>`;
  // três medalhões
  const itens = [
    { t0: 80.76, nome: 'INDÍGENA', cor: '#E07A3A', x: 230, y: 560, icon: s2 => g(tr(0, 0, s2), cocar(t)) },
    { t0: 81.82, nome: 'AFRICANA', cor: '#E3B23C', x: 540, y: 470, icon: s2 => g(tr(0, 0, s2), tambor(t)) },
    { t0: 82.68, nome: 'EUROPEIA', cor: '#2D5DA8', x: 850, y: 560, icon: s2 => g(tr(0, 0, s2), azulejoIcon()) },
  ];
  for (const it of itens) {
    const k = prog(t, it.t0, it.t0 + 0.35);
    if (k <= 0) continue;
    const x = lerp(it.x, 540, E.in(une)), y = lerp(it.y, 640, E.in(une)), sc = E.back(k) * (1 - une * 0.6);
    if (une >= 1) continue;
    s += g(`translate(${f(x)} ${f(y)}) scale(${f(sc)})`, circ(0, 0, 118, '#FFFFFF', 6) + circ(0, 0, 104, it.cor, 4) + it.icon(1) + C.etiqueta(0, 168, it.nome, { tam: 34, cor: it.cor }));
  }
  if (festa > 0) {
    const sc = E.back(festa);
    s += g(`translate(540 600) scale(${f(sc)})`, circ(0, 0, 190, '#FFFFFF', 7) + `<circle r="176" fill="url(#mosaico)" stroke="${OL}" stroke-width="5"/>` + g(tr(0, 120, 0.55), C.boi(t)) + C.etiqueta(0, 290, 'CULTURA ÚNICA', { tam: 54, cor: '#E2463C', borda: '#FFD9D0' }));
    const r = rng(21); for (let i = 0; i < 40; i++) { const k = ((t - 84.4) * 0.6 + r()) % 1, x = r() * W, c = ['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0', '#F08BB0'][i % 5];
      s += `<rect x="${f(x + Math.sin(t * 3 + i) * 30)}" y="${f(-50 + k * 1500)}" width="14" height="22" fill="${c}" transform="rotate(${f(t * 200 + i * 40)} ${f(x)} ${f(-50 + k * 1500)})"/>`; }
  }
  const pose = idle(t, 3, { brow: 'feliz', boca: festa > 0 ? 'sorriso' : 'leve', abre: 0.9, look: { x: t < 81.6 ? -0.7 : t < 82.5 ? 0 : t < 83.5 ? 0.7 : 0, y: -0.9 },
    bE: { o: festa > 0 ? 150 : 14, c: festa > 0 ? 20 : -10 }, bD: { o: festa > 0 ? 150 : 14, c: festa > 0 ? 20 : -10 }, maoE: festa > 0 ? 'aberta' : 'relax', maoD: festa > 0 ? 'aberta' : 'relax', pulo: festa > 0 ? Math.max(0, Math.sin(t * 8)) * 6 : 0 });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
  s += A.gradacao({ chave: [540, 500], cor: festa > 0 ? '#FFB0E0' : '#FFE7B0', op: 0.25, base: '#0A0618', opBase: 0.35 });
  return s + `<defs><pattern id="mosaico" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#F4F1EA"/><path d="M30 4L56 30L30 56L4 30Z" fill="#2D5DA8"/><circle cx="30" cy="30" r="9" fill="#F4C430"/><path d="M0 0h12L0 12ZM60 0h-12L60 12ZM0 60h12L0 48ZM60 60h-12L60 48Z" fill="#E2463C"/></pattern></defs>` + hud('MARANHÃO', 1);
});
function cocar(t) {   // cocar de penas (artesanato) — objeto, não pessoa
  let s = '';
  for (let i = 0; i < 9; i++) { const a = rad(-160 + i * 17.5), c = ['#E2463C', '#F4C430', '#2FA35A'][i % 3];
    s += g(`rotate(${f(a * 180 / Math.PI + 90)})`, forma(`M0 10C-14 -20 -12 -60 0 -78C12 -60 14 -20 0 10Z`, c, 2.4) + `<path d="M0 6V-70" stroke="${OL}" stroke-width="1.6"/>`); }
  return g('translate(0 26)', s + forma(`M-56 6Q0 -20 56 6V26Q0 4 -56 26Z`, '#8C5A35', 2.4) + [...Array(5)].map((_, i) => circ(-36 + i * 18, 14, 4, '#F4F1EA', 1.2)).join(''));
}
function tambor(t) {   // tambor de crioula
  const b = Math.abs(Math.sin(t * 9)) * 3;
  return forma(`M-40 -70H40L30 70H-30Z`, '#8C5A35', 3) + elip(0, -70, 40, 12, '#F1E2C4', 3) + `<path d="M-38 -56L28 60M38 -56L-28 60" stroke="#E2463C" stroke-width="5"/>` +
    [-1, 1].map(sd => tubo([P(sd * 30, -120 - b), P(sd * 8, -80)], 6, '#6B4428', 2)).join('');
}
function azulejoIcon() {
  let s = '';
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += g(tr(-40 + i * 80, -40 + j * 80), forma(`M-38 -38H38V38H-38Z`, '#F4F1EA', 2.4) + forma(`M0 -30L30 0L0 30L-30 0Z`, '#2D5DA8', 1.6) + circ(0, 0, 8, '#F4F1EA', 1.2));
  return s;
}

// ---------------- S16 · 86,30–89,75 · "E aí, você trocaria seu estado pelo Maranhão?"
cena(86.3, 89.75, 'corte', t => {
  const cam = cam0(0, 1800, kf(t, [[86.3, 5.4], [89.75, 6.0, 'sine']]));
  let s = ceu([[0, '#BFE3F2'], [1, '#EAF6FA']]);
  const camS = cam0(0, 1750, 3.2, 0.5);
  s += `<g filter="url(#dof3)">` + L(camS, 1.5, sala(t, { mapa: true })) + pisoSala(camS) + `</g>`;
  s += `<rect width="${W}" height="${H}" fill="#FFE7B0" opacity=".25"/>` + C.brilhoRadial(540, 760, 620, '#FFF6D8', 0.55);
  s += A.bokeh(t, { seed: 61, n: 10, cores: ['#FFE7A0', '#FFFFFF'], op: 0.16 });
  // balança: SEU ESTADO x MARANHÃO
  const tilt = Math.sin(t * 2.2) * 9;
  let bal = tubo([P(0, 0), P(0, -120)], 6, '#6B7079', 2) + g(`translate(0 -120) rotate(${f(tilt)})`, tubo([P(-150, 0), P(150, 0)], 6, '#6B7079', 2) +
    [-1, 1].map(sd => g(`translate(${sd * 150} 0) rotate(${f(-tilt)})`, `<path d="M0 0L-40 70M0 0L40 70" stroke="#6B7079" stroke-width="3"/>` + forma(`M-55 70H55Q40 92 0 92Q-40 92 -55 70Z`, '#B8BEC6', 2) +
      C.etiqueta(0, 64, sd < 0 ? 'SEU ESTADO' : 'MARANHÃO', { tam: 16, cor: sd < 0 ? '#2D7FD0' : '#E2463C' }))).join(''));
  s += g(`translate(540 690) scale(1.6)`, bal);
  const olha = prog(t, 87.3, 87.6);
  const pose = idle(t, 3, { brow: olha > 0.5 ? 'desconfiado' : 'pensando', boca: olha > 0.5 ? 'leve' : 'reta', look: { x: lerp(0.7, 0, olha), y: lerp(-0.8, 0, olha) },
    bD: { o: 25 + Math.max(0, Math.sin(t * 9)) * 4 * (1 - olha), c: -150 + Math.sin(t * 9) * 5 * (1 - olha) }, maoD: 'punho', bE: { o: 30, c: -70 }, maoE: 'punho', headRot: lerp(5, -3, olha) + wob(t, 7, 1.5), lean: wob(t, 8, 1.5) });
  s += L(cam, 0, g(tr(0, 0), B.boneco(B.VOCE, pose).svg));
  s += A.particulas(t, { seed: 62, n: 18, cor: '#FFF6D8', vel: 8, op: 0.45 });
  s += A.gradacao({ chave: [900, 420], cor: '#FFE7B0', op: 0.25, opBase: 0.25 });
  return s + hud('MARANHÃO', 1);
});

// ---------------- S17 · 89,75–95,20 · CTA: "Comente onde nasceu e siga o perfil, porque seu estado pode ser o próximo!"
cena(89.75, 95.2, 'whip', t => {
  const cam = cam0(0, 1760, 4.0);
  let s = C.gradV([[0, '#1E5FAE'], [0.6, '#2D7FD0'], [1, '#62B4F0']], 0, 0, W, H);
  let grade = ''; for (let i = 0; i < 14; i++) grade += `<path d="M${i * 90 - 40} 0V1920M0 ${i * 150}H1080" stroke="#FFFFFF" stroke-width="2" opacity=".06"/>`;
  s += grade + A.raios(540, -200, t, { ang: 90, abre: 60, n: 9, op: 0.1, cor: '#FFFFFF', seed: 16, comp: 2400 }) + A.bokeh(t, { seed: 63, n: 14, cores: ['#FFFFFF', '#BFE3FF', '#FFE7A0'], op: 0.14 });
  // mapa ao fundo com pins pulsando ("seu estado pode ser o próximo")
  const mk = prog(t, 92.4, 93.0);
  let m = C.mapaBrasil(15, { outros: 1, destaque: 1, corBR: '#7CC68A' });
  if (mk > 0) for (const [lo, la, i] of [[-51, -14, 0], [-43, -20, 1], [-60, -10, 2], [-38, -8, 3], [-52, -28, 4], [-64, -4, 5]]) {
    const p = C.geo(lo, la, 15), k = E.bounce(prog(t, 92.5 + i * 0.12, 92.9 + i * 0.12));
    if (k > 0) m += g(tr(p.x, p.y - (1 - k) * 80, 1.1), C.pin(0, 0, 1, ['#E2463C', '#F4C430', '#2FA35A', '#F08BB0', '#7A4FA0', '#FF8A3D'][i]) + C.txt(0, -40, '?', 26, OL));
  }
  s += g(`translate(540 ${f(kf(t, [[89.75, 1400], [90.3, 730, 'out']]))}) scale(0.85)`, `<g opacity=".95">${m}</g>`);
  if (mk > 0) s += g(`translate(540 470) scale(${f(E.back(prog(t, 93.6, 94.0)))})`, C.etiqueta(0, 0, 'PRÓXIMO?', { tam: 64, cor: '#E2463C', borda: '#FFD9D0' }));
  // balão de comentário e botão seguir (genéricos)
  const some = 1 - prog(t, 92.3, 92.6), ck = prog(t, 89.9, 90.25) * some, sk = prog(t, 91.3, 91.6) * some, aperta = prog(t, 91.6, 91.8);
  if (ck > 0) s += g(`translate(250 560) scale(${f(E.back(ck))})`, forma(`M-120 -70H120V50H-30L-70 90V50H-120Z`, '#FFFFFF', 6) + [0, 1, 2].map(i => circ(-50 + i * 50, -10 - Math.max(0, Math.sin(t * 8 - i)) * 8, 12, '#2D7FD0', 0)).join(''));
  if (sk > 0) s += g(`translate(810 560) scale(${f(E.back(sk) * (1 - Math.sin(Math.PI * aperta) * 0.12))})`, forma(`M-150 -55H150V55H-150Z`, aperta > 0.5 ? '#2FA35A' : '#E2463C', 6).replace('stroke-linejoin="round"', 'stroke-linejoin="round" rx="20"') + C.txt(0, 22, aperta > 0.5 ? '✓ SEGUINDO' : '+ SEGUIR', 56, '#FFF'));
  const pose = idle(t, 3, { brow: 'feliz', boca: 'sorriso', abre: 0.8,
    bE: { o: ck > 0 && t < 91.2 ? 140 : 14, c: ck > 0 && t < 91.2 ? 10 : -10 }, maoE: t < 91.2 ? 'aponta' : 'relax',
    bD: { o: t > 91.2 && t < 92.3 ? 140 : t >= 93.9 ? 150 + Math.sin(t * 9) * 15 : 14, c: t > 91.2 ? 10 : -10 }, maoD: t > 91.2 && t < 92.3 ? 'aponta' : t >= 93.9 ? 'aberta' : 'relax',
    look: { x: t < 91.2 ? -0.7 : t < 92.3 ? 0.7 : 0, y: t < 92.3 ? -0.8 : 0 }, virar: t < 91.2 ? -0.2 : t < 92.3 ? 0.2 : 0 });
  s += L(cam, 0, pessoa(B.VOCE, pose, 0, { tag: 'MARANHÃO', tagCor: '#E2463C' }));
  s += A.particulas(t, { seed: 64, n: 20, cor: '#FFFFFF', vel: 14, op: 0.45, brilho: true, tam: [1.2, 2.4] });
  s += A.gradacao({ chave: [540, 600], cor: '#DDF0FF', op: 0.2, base: '#0A1A3A', opBase: 0.3 });
  return s + hud(t > 92.4 ? 'SEU ESTADO?' : 'MARANHÃO', 1, t > 92.4 ? '#FFFFFF' : '#FFD23F');
});

export const CENAS = S;
export const DURACAO = 95.2;
