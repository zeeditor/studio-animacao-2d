// Rig dos personagens (unidades em centímetros; pés no chão y = 0; y negativo = para cima).
// Estilo da skill: cabeça redonda grande, olhos brancos enormes com pupila preta e brilho, sobrancelhas
// grossas, bochechas rosadas, sem nariz, membros em tubo com contorno escuro, mãos redondas, cores chapadas
// com uma sombra cel (luz de cima-esquerda).
import { P, f, lerp, clamp, rad, OL, cel, forma, tubo, circ, elip, g, tr, poli, suave, uid } from './util.js';
import { ikPerna } from '/lib/web/locomocao.js';

const OW = 1.9; // espessura do contorno (cm) — ~5,7 px no plano geral (z = 3)

// ---------------------------------------------------------------- FICHAS DE CONTINUIDADE
export const ADULTO = { perna: 61, torso: 43, cabecaR: 26, braco: [27, 25], ombro: 44, quadril: 34, perW: 12.5, bracoW: 9.5, maoR: 5.6, pe: [10, 5.5] };
export const CRIANCA = { perna: 32, torso: 29, cabecaR: 25, braco: [17, 16], ombro: 32, quadril: 27, perW: 10, bracoW: 8, maoR: 4.8, pe: [8, 4.8] };

export const VOCE = {          // protagonista adulto ("você")
  nome: 'Você', prop: ADULTO,
  pele: '#C98B5F', peleS: '#A66F48', blush: '#E8857A',
  cabelo: { tipo: 'cacheado', cor: '#2A1E1A', luz: '#4A372E' },
  camisa: '#F4B22E', camisaS: '#D18F1B', gola: '#2F7D4F', manga: true,
  calca: '#33507C', calcaS: '#263C5E', bermuda: false,
  sapato: '#F5F1E8', sapatoD: '#D9453B',
  extra: ['pulseira'],
};
export const VOCE_CRIANCA = { ...VOCE, nome: 'Você (criança)', prop: CRIANCA, bermuda: true, calca: '#33507C', calcaS: '#263C5E' };
export const PAI = { nome: 'Pai', prop: ADULTO, pele: '#8A5536', peleS: '#6E412A', blush: '#C7705F',
  cabelo: { tipo: 'chapeu', cor: '#1E1714', chapeu: '#E2C27A', chapeuS: '#C29E55', fita: '#8C3B2E' },
  camisa: '#F1ECE0', camisaS: '#D3CBB8', gola: null, manga: false, regata: true,
  calca: '#9C8B6A', calcaS: '#7E6F52', bermuda: false, sapato: '#6B4A2F', sapatoD: '#4C3220', extra: ['bigode'] };
export const MAE = { nome: 'Mãe', prop: { ...ADULTO, perna: 57, torso: 41, ombro: 40, cabecaR: 25 }, pele: '#A8693F', peleS: '#8A5432', blush: '#E07B6E',
  cabelo: { tipo: 'lenco', cor: '#231915', lenco: '#D9534F', lencoS: '#B33C39', bolinha: '#F7E3B5' },
  camisa: '#4FA36B', camisaS: '#3B8253', gola: null, manga: true, vestido: true,
  calca: '#4FA36B', calcaS: '#3B8253', sapato: '#C9473F', sapatoD: '#9E3530', extra: ['brincos'] };
export const FILHA = { nome: 'Filha', prop: { ...CRIANCA, perna: 29, torso: 27, cabecaR: 24 }, pele: '#9B6040', peleS: '#7E4C31', blush: '#E4857A',
  cabelo: { tipo: 'puffs', cor: '#1F1612', luz: '#3B2A22', laco: '#F7D046' },
  camisa: '#F08BB0', camisaS: '#D46A93', gola: null, manga: true, vestido: true,
  calca: '#F08BB0', calcaS: '#D46A93', sapato: '#F7D046', sapatoD: '#D9A92A', extra: [] };
export const DANCARINA = { nome: 'Dançarina', prop: { ...ADULTO, perna: 57, torso: 41, ombro: 40, cabecaR: 25 }, pele: '#6B4029', peleS: '#55311F', blush: '#B9675A',
  cabelo: { tipo: 'coque', cor: '#1B1310', luz: '#3A2820', faixa: '#2FA35A' },
  camisa: '#E2463C', camisaS: '#BE3229', gola: null, manga: false, regata: true, vestido: true, saiaListras: ['#E2463C', '#F4C430', '#2FA35A'],
  calca: '#E2463C', calcaS: '#BE3229', sapato: '#F4C430', sapatoD: '#C99A20', extra: ['brincos'] };
export const DANCARINO = { nome: 'Dançarino', prop: ADULTO, pele: '#5A3826', peleS: '#462A1C', blush: '#A85E50',
  cabelo: { tipo: 'bone', cor: '#17110E', bone: '#2FA35A', boneS: '#22803F', aba: '#F4C430' },
  camisa: '#F4C430', camisaS: '#D3A21E', gola: '#E2463C', manga: true,
  calca: '#2B2B33', calcaS: '#1E1E25', sapato: '#F5F1E8', sapatoD: '#2FA35A', extra: [] };
export const FRANCES = { nome: 'Colono francês', prop: ADULTO, pele: '#E9B996', peleS: '#CF9A77', blush: '#EE8F86',
  cabelo: { tipo: 'chapeuAba', cor: '#6B4428', chapeu: '#2C2A3A', chapeuS: '#1D1B28', pena: '#F3F0E6' },
  camisa: '#2E58A6', camisaS: '#21427F', gola: '#F3F0E6', manga: true, gibao: true,
  calca: '#8B6B45', calcaS: '#6F5435', sapato: '#3A2A1E', sapatoD: '#241A12', extra: ['barba'] };
export const PORTUGUES = { nome: 'Colono português', prop: ADULTO, pele: '#E2AE88', peleS: '#C79170', blush: '#EA8B80',
  cabelo: { tipo: 'morriao', cor: '#3B2A1E', metal: '#B8BEC6', metalS: '#8C939C' },
  camisa: '#A33A2E', camisaS: '#7F2B22', gola: '#F3F0E6', manga: true, gibao: true,
  calca: '#4A4A52', calcaS: '#36363D', sapato: '#3A2A1E', sapatoD: '#241A12', extra: ['bigodeLongo'] };

// ---------------------------------------------------------------- POSE PADRÃO
export const POSE = () => ({
  lean: 0, headRot: 0, headDy: 0, virar: 0, look: { x: 0, y: 0 }, blink: 0,
  brow: 'neutro', browK: 1, boca: 'leve', abre: 0.5,
  bE: { o: 12, c: -8 }, bD: { o: 12, c: -8 }, maoE: 'relax', maoD: 'relax', itemE: null, itemD: null,
  afast: 0, liftE: 0, liftD: 0, pulo: 0, squash: 1, respira: 0,
  suor: 0, lagrima: 0, rubor: 0.35, oculos: false, pupila: 1,
});

// ---------------------------------------------------------------- PEÇAS
function mao(x, y, ang, tipo, r, pele, peleS, lado) {
  // ang = direção do antebraço (rad, 0 = para baixo, em coordenadas "para baixo = +y")
  const dx = Math.sin(ang), dy = Math.cos(ang);
  let s = '';
  if (tipo === 'aponta') {
    s += tubo([P(x, y), P(x + dx * r * 2.1, y + dy * r * 2.1)], r * 0.62, pele, OW);
  } else if (tipo === 'aberta') {
    for (let i = -1; i <= 1; i++) {
      const a = ang + i * 0.42;
      s += tubo([P(x, y), P(x + Math.sin(a) * r * 1.55, y + Math.cos(a) * r * 1.55)], r * 0.6, pele, OW);
    }
  } else if (tipo === 'joinha') {
    s += tubo([P(x, y), P(x - lado * r * 0.2, y - r * 1.9)], r * 0.62, pele, OW);
  }
  s += circ(x, y, r, pele, OW);
  if (tipo === 'relax' || tipo === 'punho') s += `<path d="M${f(x - r * 0.45)} ${f(y + r * 0.1)}q${f(r * 0.45)} ${f(r * 0.45)} ${f(r * 0.9)} 0" fill="none" stroke="${peleS}" stroke-width="1.1" stroke-linecap="round"/>`;
  return s;
}

function sapato(x, y, rx, ry, D, lado) {
  const d = `M${f(x - rx)} ${f(y + ry * 0.55)}Q${f(x - rx)} ${f(y - ry)} ${f(x)} ${f(y - ry)}Q${f(x + rx)} ${f(y - ry)} ${f(x + rx)} ${f(y + ry * 0.55)}Z`;
  return forma(d, D.sapato, OW) + `<path d="M${f(x - rx + 1)} ${f(y + ry * 0.15)}H${f(x + rx - 1)}" stroke="${D.sapatoD}" stroke-width="2.2"/>`;
}

// ---------------------------------------------------------------- CABELOS / CHAPÉUS
function nuvem(circs, cor, luz) {
  let o = '', fl = '';
  for (const c of circs) {
    const sh = c.rx ? `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(c.rx)}" ry="${f(c.ry)}"` : `<circle cx="${f(c.x)}" cy="${f(c.y)}" r="${f(c.r)}"`;
    o += `${sh} fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}"/>`;
    fl += `${sh} fill="${cor}"/>`;
  }
  let hi = '';
  if (luz) for (const c of circs.filter(c => c.r && c.y < -0.5)) hi += `<path d="M${f(c.x - c.r * 0.45)} ${f(c.y - c.r * 0.1)}q${f(c.r * 0.4)} ${f(-c.r * 0.5)} ${f(c.r * 0.85)} ${f(-c.r * 0.1)}" fill="none" stroke="${luz}" stroke-width="1.4" stroke-linecap="round"/>`;
  return o + fl + hi;
}

function cabeloAtras(D, r, virar) {
  const c = D.cabelo, sx = -virar * r * 0.15;
  if (c.tipo === 'puffs') return nuvem([{ x: -r * 1.02 + sx, y: -r * 0.55, r: r * 0.5 }, { x: r * 1.02 + sx, y: -r * 0.55, r: r * 0.5 }], c.cor, c.luz) +
    `<circle cx="${f(-r * 0.72 + sx)}" cy="${f(-r * 0.72)}" r="${f(r * 0.15)}" fill="${c.laco}" stroke="${OL}" stroke-width="${OW}"/><circle cx="${f(r * 0.72 + sx)}" cy="${f(-r * 0.72)}" r="${f(r * 0.15)}" fill="${c.laco}" stroke="${OL}" stroke-width="${OW}"/>`;
  if (c.tipo === 'coque') return nuvem([{ x: sx, y: -r * 1.05, r: r * 0.42 }], c.cor, c.luz);
  if (c.tipo === 'chapeuAba' || c.tipo === 'morriao') return nuvem([{ x: sx, y: r * 0.05, rx: r * 1.05, ry: r * 0.75 }], c.cor);
  return '';
}

function cabeloFrente(D, r, virar) {
  const c = D.cabelo, sx = virar * r * 0.12;
  if (c.tipo === 'cacheado') {
    const cs = [{ x: sx, y: -r * 0.78, rx: r * 0.82, ry: r * 0.32 }];
    for (let i = 0; i < 9; i++) { const a = rad(196 + i * 18.5); cs.push({ x: Math.cos(a) * r * 0.88 + sx, y: Math.sin(a) * r * 0.66 - r * 0.5, r: r * (i % 2 ? 0.27 : 0.31) }); }
    cs.push({ x: -r * 0.32 + sx, y: -r * 1.08, r: r * 0.3 }, { x: r * 0.22 + sx, y: -r * 1.1, r: r * 0.31 });
    return nuvem(cs, c.cor, c.luz);
  }
  if (c.tipo === 'puffs' || c.tipo === 'coque') {
    const d = `M${f(-r * 0.97 + sx)} ${f(-r * 0.05)}C${f(-r * 1.0 + sx)} ${f(-r * 1.05)} ${f(r * 1.0 + sx)} ${f(-r * 1.05)} ${f(r * 0.97 + sx)} ${f(-r * 0.05)}C${f(r * 0.7 + sx)} ${f(-r * 0.5)} ${f(r * 0.2 + sx)} ${f(-r * 0.62)} ${f(sx)} ${f(-r * 0.45)}C${f(-r * 0.25 + sx)} ${f(-r * 0.62)} ${f(-r * 0.75 + sx)} ${f(-r * 0.5)} ${f(-r * 0.97 + sx)} ${f(-r * 0.05)}Z`;
    let s = forma(d, c.cor, OW) + `<path d="M${f(-r * 0.5 + sx)} ${f(-r * 0.78)}q${f(r * 0.4)} ${f(-r * 0.15)} ${f(r * 0.75)} ${f(-r * 0.02)}" fill="none" stroke="${c.luz}" stroke-width="1.5" stroke-linecap="round"/>`;
    if (c.faixa) s += `<path d="M${f(-r * 0.93 + sx)} ${f(-r * 0.42)}Q${f(sx)} ${f(-r * 1.0)} ${f(r * 0.93 + sx)} ${f(-r * 0.42)}" fill="none" stroke="${OL}" stroke-width="${r * 0.22 + OW * 2}"/><path d="M${f(-r * 0.93 + sx)} ${f(-r * 0.42)}Q${f(sx)} ${f(-r * 1.0)} ${f(r * 0.93 + sx)} ${f(-r * 0.42)}" fill="none" stroke="${c.faixa}" stroke-width="${r * 0.22}"/>`;
    return s;
  }
  if (c.tipo === 'lenco') {
    const d = `M${f(-r * 1.02 + sx)} ${f(-r * 0.1)}C${f(-r * 1.05 + sx)} ${f(-r * 1.25)} ${f(r * 1.05 + sx)} ${f(-r * 1.25)} ${f(r * 1.02 + sx)} ${f(-r * 0.1)}Q${f(sx)} ${f(-r * 0.52)} ${f(-r * 1.02 + sx)} ${f(-r * 0.1)}Z`;
    let s = nuvem([{ x: r * 0.15 + sx, y: -r * 1.12, rx: r * 0.42, ry: r * 0.3 }, { x: -r * 0.2 + sx, y: -r * 1.15, rx: r * 0.3, ry: r * 0.24 }], c.lenco) + cel(d, c.lenco, c.lencoS, { ow: OW });
    for (const [x, y] of [[-0.6, -0.55], [-0.2, -0.85], [0.25, -0.8], [0.6, -0.5], [0, -0.58], [-0.45, -0.25], [0.5, -0.2]]) s += `<circle cx="${f(x * r + sx)}" cy="${f(y * r)}" r="${f(r * 0.06)}" fill="${c.bolinha}"/>`;
    return s;
  }
  if (c.tipo === 'chapeu') {
    let s = `<path d="M${f(-r * 0.98 + sx)} ${f(-r * 0.2)}Q${f(sx)} ${f(-r * 0.75)} ${f(r * 0.98 + sx)} ${f(-r * 0.2)}V${f(-r * 0.45)}H${f(-r * 0.98 + sx)}Z" fill="${c.cor}"/>`;
    s += elip(sx, -r * 0.62, r * 1.55, r * 0.3, c.chapeu, OW);
    const copa = `M${f(-r * 0.82 + sx)} ${f(-r * 0.62)}C${f(-r * 0.85 + sx)} ${f(-r * 1.45)} ${f(r * 0.85 + sx)} ${f(-r * 1.45)} ${f(r * 0.82 + sx)} ${f(-r * 0.62)}Z`;
    s += cel(copa, c.chapeu, c.chapeuS, { ow: OW });
    s += `<path d="M${f(-r * 0.82 + sx)} ${f(-r * 0.72)}Q${f(sx)} ${f(-r * 0.9)} ${f(r * 0.82 + sx)} ${f(-r * 0.72)}" fill="none" stroke="${c.fita}" stroke-width="${r * 0.16}"/>`;
    for (let i = -3; i <= 3; i++) s += `<path d="M${f(i * r * 0.36 + sx)} ${f(-r * 0.5)}l${f(i * r * 0.05)} ${f(r * 0.09)}" stroke="${c.chapeuS}" stroke-width="1.2"/>`;
    return s;
  }
  if (c.tipo === 'bone') {
    const d = `M${f(-r * 0.98 + sx)} ${f(-r * 0.3)}C${f(-r * 1.0 + sx)} ${f(-r * 1.25)} ${f(r * 1.0 + sx)} ${f(-r * 1.25)} ${f(r * 0.98 + sx)} ${f(-r * 0.3)}Z`;
    return cel(d, c.bone, c.boneS, { ow: OW }) + forma(`M${f(-r * 0.85 + sx)} ${f(-r * 0.32)}Q${f(sx)} ${f(-r * 0.5)} ${f(r * 0.85 + sx)} ${f(-r * 0.32)}Q${f(sx + r * 0.2)} ${f(-r * 0.05)} ${f(-r * 0.85 + sx)} ${f(-r * 0.32)}Z`, c.aba, OW) + circ(sx, -r * 1.0, r * 0.08, c.aba, OW);
  }
  if (c.tipo === 'chapeuAba') {
    let s = `<path d="M${f(-r * 0.98 + sx)} ${f(-r * 0.15)}Q${f(sx)} ${f(-r * 0.7)} ${f(r * 0.98 + sx)} ${f(-r * 0.15)}V${f(-r * 0.4)}H${f(-r * 0.98 + sx)}Z" fill="${c.cor}"/>`;
    s += elip(sx, -r * 0.6, r * 1.7, r * 0.32, c.chapeu, OW);
    s += cel(`M${f(-r * 0.72 + sx)} ${f(-r * 0.6)}L${f(-r * 0.6 + sx)} ${f(-r * 1.45)}Q${f(sx)} ${f(-r * 1.6)} ${f(r * 0.6 + sx)} ${f(-r * 1.45)}L${f(r * 0.72 + sx)} ${f(-r * 0.6)}Z`, c.chapeu, c.chapeuS, { ow: OW });
    s += forma(`M${f(r * 0.4 + sx)} ${f(-r * 1.2)}C${f(r * 1.2 + sx)} ${f(-r * 1.9)} ${f(r * 1.6 + sx)} ${f(-r * 1.3)} ${f(r * 1.5 + sx)} ${f(-r * 1.0)}C${f(r * 1.2 + sx)} ${f(-r * 1.3)} ${f(r * 0.8 + sx)} ${f(-r * 1.25)} ${f(r * 0.4 + sx)} ${f(-r * 1.2)}Z`, c.pena, 1.4);
    return s;
  }
  if (c.tipo === 'morriao') {
    let s = elip(sx, -r * 0.55, r * 1.45, r * 0.26, c.metal, OW);
    s += cel(`M${f(-r * 0.85 + sx)} ${f(-r * 0.55)}C${f(-r * 0.9 + sx)} ${f(-r * 1.5)} ${f(r * 0.9 + sx)} ${f(-r * 1.5)} ${f(r * 0.85 + sx)} ${f(-r * 0.55)}Z`, c.metal, c.metalS, { ow: OW });
    s += forma(`M${f(-r * 0.15 + sx)} ${f(-r * 1.25)}L${f(sx)} ${f(-r * 1.72)}L${f(r * 0.15 + sx)} ${f(-r * 1.25)}Z`, c.metal, OW);
    return s;
  }
  return '';
}

// ---------------------------------------------------------------- ROSTO
const BROWS = {           // [ângulo interno (graus, + = ponta interna para baixo), deslocamento y (×r)]
  neutro: [0, 0], feliz: [-6, -0.06], triste: [-18, 0.02], bravo: [22, 0.06], surpreso: [-4, -0.16],
  preocupado: [-16, -0.06], desconfiado: [10, 0.04], pensando: [-10, -0.04],
};
function rosto(D, p, r) {
  const sx = p.virar * r * 0.3, lx = p.look.x * r * 0.09, ly = p.look.y * r * 0.09;
  let s = '';
  // bochechas
  s += `<ellipse cx="${f(-r * 0.56 + sx)}" cy="${f(r * 0.3)}" rx="${f(r * 0.17)}" ry="${f(r * 0.1)}" fill="${D.blush}" opacity="${p.rubor}"/>`;
  s += `<ellipse cx="${f(r * 0.56 + sx)}" cy="${f(r * 0.3)}" rx="${f(r * 0.17)}" ry="${f(r * 0.1)}" fill="${D.blush}" opacity="${p.rubor}"/>`;
  // olhos
  const ex = r * 0.39, ey = r * 0.03, erx = r * 0.31, ery = r * 0.37;
  for (const sd of [-1, 1]) {
    const cx = sd * ex + sx * (1 + sd * p.virar * 0.25), w = erx * (1 - sd * p.virar * 0.18);
    if (p.blink > 0.75) {
      s += `<path d="M${f(cx - w)} ${f(ey + 1)}Q${f(cx)} ${f(ey + ery * 0.45)} ${f(cx + w)} ${f(ey + 1)}" fill="none" stroke="${OL}" stroke-width="${OW * 1.2}" stroke-linecap="round"/>`;
    } else {
      const h = ery * (1 - p.blink * 0.9);
      s += elip(cx, ey, w, h, '#FFFFFF', OW);
      const pr = r * 0.15 * p.pupila;
      const px = cx + lx, py = ey + ly + (h < ery ? (ery - h) * 0.3 : 0);
      const ck = uid('e');
      s += `<clipPath id="${ck}"><ellipse cx="${f(cx)}" cy="${f(ey)}" rx="${f(w)}" ry="${f(h)}"/></clipPath><g clip-path="url(#${ck})">`;
      s += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="#17121A"/><circle cx="${f(px + pr * 0.38)}" cy="${f(py - pr * 0.4)}" r="${f(pr * 0.34)}" fill="#fff"/>`;
      s += `<circle cx="${f(px - pr * 0.4)}" cy="${f(py + pr * 0.45)}" r="${f(pr * 0.15)}" fill="#fff" opacity=".8"/></g>`;
    }
  }
  if (p.oculos) {
    for (const sd of [-1, 1]) s += `<rect x="${f(sd * ex + sx - r * 0.34)}" y="${f(ey - r * 0.22)}" width="${f(r * 0.68)}" height="${f(r * 0.4)}" rx="${f(r * 0.14)}" fill="#1E2430" stroke="${OL}" stroke-width="${OW}"/><path d="M${f(sd * ex + sx - r * 0.2)} ${f(ey - r * 0.1)}l${f(r * 0.18)} 0" stroke="#7FA3C9" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M${f(-ex + sx + r * 0.34)} ${f(ey - r * 0.06)}H${f(ex + sx - r * 0.34)}" stroke="${OL}" stroke-width="${OW * 1.3}"/>`;
  }
  // sobrancelhas
  const [ba, bdy] = BROWS[p.brow] || BROWS.neutro;
  for (const sd of [-1, 1]) {
    const cx = sd * ex + sx, cy = ey - ery - r * 0.08 + bdy * r;
    const a = rad(ba * p.browK) * sd, L = r * 0.22;
    const x1 = cx - Math.cos(a) * L * sd, y1 = cy - Math.sin(a) * L * sd * sd, x2 = cx + Math.cos(a) * L * sd, y2 = cy + Math.sin(a) * L * sd * sd;
    // ponta interna é a mais próxima do centro (x1 para sd=+1)
    const inner = sd > 0 ? P(cx - Math.cos(rad(ba * p.browK)) * L, cy + Math.sin(rad(ba * p.browK)) * L) : P(cx + Math.cos(rad(ba * p.browK)) * L, cy + Math.sin(rad(ba * p.browK)) * L);
    const outer = sd > 0 ? P(cx + Math.cos(rad(ba * p.browK)) * L, cy - Math.sin(rad(ba * p.browK)) * L) : P(cx - Math.cos(rad(ba * p.browK)) * L, cy - Math.sin(rad(ba * p.browK)) * L);
    void x1; void y1; void x2; void y2;
    s += `<path d="M${f(inner.x)} ${f(inner.y)}Q${f(cx)} ${f(cy - r * 0.06)} ${f(outer.x)} ${f(outer.y)}" fill="none" stroke="${OL}" stroke-width="${f(r * 0.12)}" stroke-linecap="round"/>`;
  }
  // bigodes / barba
  const my = r * 0.56, mx = sx * 1.1;
  if (D.extra.includes('barba')) s += forma(`M${f(-r * 0.72 + mx)} ${f(r * 0.2)}Q${f(-r * 0.6 + mx)} ${f(r * 1.05)} ${f(mx)} ${f(r * 1.12)}Q${f(r * 0.6 + mx)} ${f(r * 1.05)} ${f(r * 0.72 + mx)} ${f(r * 0.2)}Q${f(mx)} ${f(r * 0.62)} ${f(-r * 0.72 + mx)} ${f(r * 0.2)}Z`, D.cabelo.cor, OW);
  // boca
  const w = r * 0.3, a = p.abre;
  if (p.boca === 'sorriso' || p.boca === 'aberta' || p.boca === 'grito') {
    const h = (p.boca === 'sorriso' ? r * 0.3 : r * 0.42) * (0.35 + a * 0.65);
    const ww = p.boca === 'grito' ? w * 0.8 : w;
    const top = p.boca === 'sorriso' ? my - h * 0.15 : my - h * 0.45;
    const dm = `M${f(mx - ww)} ${f(top)}Q${f(mx)} ${f(top - (p.boca === 'sorriso' ? 0 : h * 0.15))} ${f(mx + ww)} ${f(top)}Q${f(mx + ww * 0.95)} ${f(top + h * 1.4)} ${f(mx)} ${f(top + h * 1.4)}Q${f(mx - ww * 0.95)} ${f(top + h * 1.4)} ${f(mx - ww)} ${f(top)}Z`;
    const ck = uid('b');
    s += `<clipPath id="${ck}"><path d="${dm}"/></clipPath><path d="${dm}" fill="#7A1F2B"/><g clip-path="url(#${ck})">` +
      `<ellipse cx="${f(mx)}" cy="${f(top + h * 1.35)}" rx="${f(ww * 0.65)}" ry="${f(h * 0.5)}" fill="#E7768A"/>` +
      (p.boca !== 'grito' ? `<rect x="${f(mx - ww)}" y="${f(top - 2)}" width="${f(ww * 2)}" height="${f(h * 0.32 + 2)}" fill="#fff"/>` : '') + `</g>` +
      `<path d="${dm}" fill="none" stroke="${OL}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  } else if (p.boca === 'o') {
    const rr = r * (0.1 + a * 0.1);
    s += elip(mx, my + r * 0.05, rr * 0.85, rr * 1.15, '#7A1F2B', OW) + `<ellipse cx="${f(mx)}" cy="${f(my + r * 0.05 + rr * 0.5)}" rx="${f(rr * 0.5)}" ry="${f(rr * 0.4)}" fill="#E7768A"/>`;
  } else {
    const curv = { leve: 0.13, reta: 0, triste: -0.12, careta: 0 }[p.boca] ?? 0.1;
    const ww = p.boca === 'leve' ? w * 0.9 : w * 0.75;
    if (p.boca === 'careta') s += `<path d="M${f(mx - ww)} ${f(my)}q${f(ww / 3)} ${f(-r * 0.07)} ${f(ww * 2 / 3)} 0t${f(ww * 2 / 3)} 0t${f(ww * 2 / 3)} 0" fill="none" stroke="${OL}" stroke-width="${OW * 1.2}" stroke-linecap="round"/>`;
    else s += `<path d="M${f(mx - ww)} ${f(my)}Q${f(mx)} ${f(my + curv * r * 2)} ${f(mx + ww)} ${f(my)}" fill="none" stroke="${OL}" stroke-width="${OW * 1.25}" stroke-linecap="round"/>`;
  }
  if (D.extra.includes('bigode')) s += forma(`M${f(mx - r * 0.42)} ${f(my - r * 0.02)}Q${f(mx - r * 0.25)} ${f(my - r * 0.25)} ${f(mx)} ${f(my - r * 0.14)}Q${f(mx + r * 0.25)} ${f(my - r * 0.25)} ${f(mx + r * 0.42)} ${f(my - r * 0.02)}Q${f(mx)} ${f(my - r * 0.06)} ${f(mx - r * 0.42)} ${f(my - r * 0.02)}Z`, '#2A1E1A', 1.4);
  if (D.extra.includes('bigodeLongo')) s += forma(`M${f(mx - r * 0.55)} ${f(my + r * 0.05)}Q${f(mx - r * 0.3)} ${f(my - r * 0.28)} ${f(mx)} ${f(my - r * 0.13)}Q${f(mx + r * 0.3)} ${f(my - r * 0.28)} ${f(mx + r * 0.55)} ${f(my + r * 0.05)}Q${f(mx)} ${f(my - r * 0.05)} ${f(mx - r * 0.55)} ${f(my + r * 0.05)}Z`, D.cabelo.cor, 1.4);
  // suor e lágrima
  if (p.suor > 0) for (const [x, y, k] of [[0.78, -0.55, 1], [-0.85, -0.2, 0.8]]) {
    const yy = y * r + (1 - p.suor) * -r * 0.2, sz = r * 0.13 * k * clamp(p.suor * 1.5);
    s += `<path d="M${f(x * r)} ${f(yy - sz * 1.6)}Q${f(x * r + sz)} ${f(yy)} ${f(x * r)} ${f(yy + sz)}Q${f(x * r - sz)} ${f(yy)} ${f(x * r)} ${f(yy - sz * 1.6)}Z" fill="#9FD8F2" stroke="${OL}" stroke-width="1.2"/>`;
  }
  if (p.lagrima > 0) { const yy = ey + ery + p.lagrima * r * 0.5, x = -ex + sx - r * 0.05, sz = r * 0.09;
    s += `<path d="M${f(x)} ${f(yy - sz * 1.6)}Q${f(x + sz)} ${f(yy)} ${f(x)} ${f(yy + sz)}Q${f(x - sz)} ${f(yy)} ${f(x)} ${f(yy - sz * 1.6)}Z" fill="#9FD8F2" stroke="${OL}" stroke-width="1.1" opacity="${clamp(p.lagrima * 3)}"/>`; }
  return s;
}

/** Cabeça completa (origem no centro da cabeça). */
export function cabeca(D, p) {
  const r = D.prop.cabecaR;
  let s = cabeloAtras(D, r, p.virar);
  // orelhas
  for (const sd of [-1, 1]) s += elip(sd * r * (0.98 - sd * p.virar * 0.1), r * 0.08, r * 0.17, r * 0.22, D.pele, OW);
  if (D.extra.includes('brincos')) for (const sd of [-1, 1]) s += circ(sd * r * 0.98, r * 0.38, r * 0.08, '#F4C430', 1.2);
  const d = `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  s += cel(d, D.pele, D.peleS, { lx: -r * 0.16, ly: -r * 0.12, ow: OW });
  s += rosto(D, p, r);
  s += cabeloFrente(D, r, p.virar);
  return s;
}

// ---------------------------------------------------------------- CORPO DE FRENTE
/**
 * Desenha o personagem de frente. Retorna { svg, juntas } em cm (pés em y = 0).
 * p: ver POSE(). Ângulos dos braços em graus: o = abertura do ombro a partir de "pendurado" (+ = para fora/cima),
 *    c = dobra do cotovelo somada (+ = continua girando para fora/cima, − = para dentro).
 */
export function boneco(D, pIn = {}) {
  const p = { ...POSE(), ...pIn, look: { ...POSE().look, ...(pIn.look || {}) } };
  const R = D.prop, r = R.cabecaR;
  const ank = 5, hipY = -(ank + R.perna) + (p.agachar || 0);
  const shY = hipY - R.torso - p.respira * 0.8, hw = R.quadril / 2 - R.perW / 2;
  const J = {};
  let s = '';
  // sombra de contato fica fora (cenário)
  // PERNAS
  const pe = (sd, lift) => {
    const hx = sd * hw, ax = sd * (hw + p.afast / 2);
    const ay = -ank - lift;
    J[sd < 0 ? 'peE' : 'peD'] = P(ax, ay);
    let o = '';
    if (D.vestido) o += tubo([P(hx, hipY + 10), P(ax, ay)], R.perW * 0.8, D.pele, OW);
    else if (D.bermuda) {
      const kx = lerp(hx, ax, 0.5), ky = lerp(hipY, ay, 0.5);
      o += tubo([P(kx, ky), P(ax, ay)], R.perW * 0.82, D.pele, OW);
      o += tubo([P(hx, hipY), P(lerp(hx, ax, 0.55), lerp(hipY, ay, 0.55))], R.perW * 1.25, D.calca, OW);
    } else o += tubo([P(hx, hipY), P(ax, ay)], R.perW, D.calca, OW, D.calcaS);
    o += sapato(ax + sd * 2, ay + 1.5, R.pe[0], R.pe[1], D, sd);
    return o;
  };
  s += pe(-1, p.liftE) + pe(1, p.liftD);
  // TRONCO (gira em torno do quadril)
  let up = '';
  const ow2 = R.ombro / 2, qh = R.quadril / 2 + 1;
  if (!D.vestido) up += forma(`M${-qh} ${hipY - 9}H${qh}L${qh + 0.5} ${hipY + 3}Q0 ${hipY + 6} ${-qh - 0.5} ${hipY + 3}Z`, D.calca, OW);
  const hem = D.vestido ? hipY + (D.prop === CRIANCA || R.perna < 45 ? 14 : 30) : hipY - 4;
  const hemW = D.vestido ? qh + 10 : qh + 1;
  const torsoD = `M${-ow2 + 3} ${shY}Q0 ${shY - 3} ${ow2 - 3} ${shY}Q${ow2 + 2} ${shY + 2} ${ow2} ${shY + 12}L${hemW} ${hem}Q0 ${hem + 4} ${-hemW} ${hem}L${-ow2} ${shY + 12}Q${-ow2 - 2} ${shY + 2} ${-ow2 + 3} ${shY}Z`;
  up += cel(torsoD, D.camisa, D.camisaS, { lx: -6, ly: -3, ow: OW });
  if (D.saiaListras) { const ck = uid('s'); up += `<clipPath id="${ck}"><path d="${torsoD}"/></clipPath><g clip-path="url(#${ck})">${D.saiaListras.map((c, i) => `<rect x="-60" y="${f(hipY - 4 + i * 11)}" width="120" height="11" fill="${c}"/>`).join('')}</g><path d="${torsoD}" fill="none" stroke="${OL}" stroke-width="${OW}"/>`; }
  if (D.gibao) up += `<path d="M0 ${shY + 2}V${hem - 1}" stroke="${OL}" stroke-width="1.2"/>` + [0, 1, 2, 3].map(i => circ(0, shY + 12 + i * 9, 1.4, '#E8C15A', 0.8)).join('') +
    forma(`M${-qh - 1} ${hipY - 6}H${qh + 1}V${hipY - 1}H${-qh - 1}Z`, '#3A2A1E', 1.2);
  if (D.regata) up += `<path d="M${-ow2 + 5} ${shY + 1}Q0 ${shY + 14} ${ow2 - 5} ${shY + 1}" fill="${D.pele}" stroke="${OL}" stroke-width="${OW}"/>`;
  // pescoço + gola
  up += forma(`M-5 ${shY + 3}V${shY - 6}H5V${shY + 3}Z`, D.peleS, OW);
  if (D.gola) up += `<path d="M-9 ${shY - 0.5}Q0 ${shY + 8} 9 ${shY - 0.5}" fill="none" stroke="${OL}" stroke-width="${3.2 + OW * 2}" stroke-linecap="round"/><path d="M-9 ${shY - 0.5}Q0 ${shY + 8} 9 ${shY - 0.5}" fill="none" stroke="${D.gola}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (D.extra.includes('pulseira')) {}
  // BRAÇOS
  const braco = (sd, b, tipo, item) => {
    const sh = P(sd * (ow2 - 4.5), shY + 6.5);
    const a1 = rad(b.o), a2 = rad(b.o + b.c);
    const el = P(sh.x + sd * Math.sin(a1) * R.braco[0], sh.y + Math.cos(a1) * R.braco[0]);
    const wr = P(el.x + sd * Math.sin(a2) * R.braco[1], el.y + Math.cos(a2) * R.braco[1]);
    J[sd < 0 ? 'maoE' : 'maoD'] = wr;
    let o = tubo([sh, el, wr], R.bracoW, D.manga && (D.gibao) ? D.camisa : D.pele, OW);
    if (D.manga && !D.gibao) o += tubo([sh, P(lerp(sh.x, el.x, 0.62), lerp(sh.y, el.y, 0.62))], R.bracoW * 1.45, D.camisa, OW);
    if (D.gibao) o += tubo([P(lerp(el.x, wr.x, 0.8), lerp(el.y, wr.y, 0.8)), wr], R.bracoW * 1.05, D.gola || D.camisa, OW);
    if (D.extra.includes('pulseira') && sd > 0) { const k = 0.82; o += tubo([P(lerp(el.x, wr.x, k - 0.04), lerp(el.y, wr.y, k - 0.04)), P(lerp(el.x, wr.x, k + 0.04), lerp(el.y, wr.y, k + 0.04))], R.bracoW * 1.12, '#2F7D4F', 1.2); }
    const angDir = Math.atan2(sd * Math.sin(a2), Math.cos(a2));
    let it = item ? item(wr.x, wr.y, sd * (b.o + b.c)) : '';
    o += mao(wr.x, wr.y, angDir, tipo, R.maoR, D.pele, D.peleS, sd);
    return { o, it };
  };
  const bE = braco(-1, p.bE, p.maoE, p.itemE), bD = braco(1, p.bD, p.maoD, p.itemD);
  // cabeça
  const neck = P(0, shY - 4);
  const hc = P(0, shY - 3 - r + p.headDy);
  J.cabeca = hc;
  const head = g(`rotate(${f(p.headRot)} ${f(neck.x)} ${f(neck.y)}) translate(${f(hc.x)} ${f(hc.y)})`, cabeca(D, p));
  const frente = p.bracosAtras ? bE.o + bD.o + up : up + (p.bracoEAtras ? '' : '');
  let corpo;
  if (p.bracosAtras) corpo = bE.o + bD.o + up + head + bE.it + bD.it;
  else corpo = up + head + bE.o + bE.it + bD.o + bD.it;
  void frente;
  s += g(`rotate(${f(p.lean)} 0 ${f(hipY)})`, corpo);
  const sq = p.squash, sxq = 1 / Math.sqrt(sq);
  J.topo = hc.y - r * 1.05;
  return { svg: g(`translate(0 ${f(-p.pulo)}) scale(${sxq.toFixed(4)} ${sq.toFixed(4)})`, s), juntas: J };
}

/** Sombra de contato no chão. */
export const sombraChao = (x, w, op = 0.22, y = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 0.16)}" fill="#1c1720" opacity="${op}"/>`;

// ---------------------------------------------------------------- PERFIL (CAMINHADA)
export const PE_GEO = { calcanhar: P(-5, 5), ponta: P(13, 5), alturaTornozelo: 5 };
/**
 * Personagem de perfil caminhando. st = { quadril:P, tornN:P, tornF:P, angN, angF, frente, braco: fase(-1..1), p: pose do rosto }
 * Retorna { svg, juntas:{ joelhoN, joelhoF, tornN, tornF } }.
 */
export function bonecoPerfil(D, st) {
  const R = D.prop, r = R.cabecaR, fr = st.frente;
  const coxa = R.perna * 0.52, canela = R.perna * 0.48;
  const q = st.quadril;
  const J = {};
  const perna = (tz, ang, escuro, nome) => {
    const ik = ikPerna(q, tz, coxa, canela, fr);
    J['joelho' + nome] = ik.joelho; J['torn' + nome] = ik.tornozelo;
    const cor = escuro ? D.calcaS : D.calca, pele = escuro ? D.peleS : D.pele;
    let o = '';
    if (D.bermuda) {
      o += tubo([ik.joelho, ik.tornozelo], R.perW * 0.82, pele, OW);
      o += tubo([q, P(lerp(q.x, ik.joelho.x, 1.08), lerp(q.y, ik.joelho.y, 1.08))], R.perW * 1.25, cor, OW);
    } else if (D.vestido) o += tubo([q, ik.joelho, ik.tornozelo], R.perW * 0.8, pele, OW);
    else o += tubo([q, ik.joelho, ik.tornozelo], R.perW, cor, OW);
    // pé (gira em torno do tornozelo pelo ângulo do passo)
    const a = ang * fr;
    const sh = `M${-6} ${-1}Q${-6} ${-6} ${2} ${-5.5}Q${10} ${-5} ${14} ${0}Q${15.5} ${3} ${14} ${5.5}H${-6}Z`;
    o += g(`translate(${f(ik.tornozelo.x)} ${f(ik.tornozelo.y)}) rotate(${f(-a * 180 / Math.PI)}) scale(${fr} 1)`,
      forma(sh, escuro ? '#D8D2C4' : D.sapato, OW) + `<path d="M-6 3H14" stroke="${D.sapatoD}" stroke-width="2"/>`);
    return o;
  };
  const shY = q.y - R.torso, tilt = (st.tilt ?? 3) * fr;
  const braco = (fase, escuro) => {
    const sh = P(q.x + fr * 1, shY + 7);
    const a1 = fase * 0.5, a2 = a1 + 0.35 + Math.max(0, fase) * 0.4;
    const el = P(sh.x + fr * Math.sin(a1) * R.braco[0], sh.y + Math.cos(a1) * R.braco[0]);
    const wr = P(el.x + fr * Math.sin(a2) * R.braco[1], el.y + Math.cos(a2) * R.braco[1]);
    const pele = escuro ? D.peleS : D.pele;
    let o = tubo([sh, el, wr], R.bracoW, pele, OW);
    if (D.manga) o += tubo([sh, P(lerp(sh.x, el.x, 0.62), lerp(sh.y, el.y, 0.62))], R.bracoW * 1.45, escuro ? D.camisaS : D.camisa, OW);
    o += circ(wr.x, wr.y, R.maoR, pele, OW);
    return o;
  };
  let s = '';
  s += g(`rotate(${f(tilt)} ${f(q.x)} ${f(q.y)})`, braco(-st.braco, true));
  s += perna(st.tornF, st.angF, true, 'F');
  // tronco
  const tw = R.ombro * 0.62, th = D.vestido ? q.y + (R.perna < 45 ? 14 : 28) : q.y - 3;
  const torso = `M${f(q.x - tw / 2)} ${f(shY + 4)}Q${f(q.x - tw / 2)} ${f(shY - 2)} ${f(q.x)} ${f(shY - 2)}Q${f(q.x + tw / 2)} ${f(shY - 2)} ${f(q.x + tw / 2)} ${f(shY + 6)}L${f(q.x + tw / 2 + (D.vestido ? 8 : 1))} ${f(th)}H${f(q.x - tw / 2 - (D.vestido ? 8 : 1))}Z`;
  let tor = '';
  if (!D.vestido) tor += forma(`M${f(q.x - tw / 2 - 1)} ${f(q.y - 9)}H${f(q.x + tw / 2 + 1)}V${f(q.y + 4)}H${f(q.x - tw / 2 - 1)}Z`, D.calca, OW);
  tor += cel(torso, D.camisa, D.camisaS, { lx: -4 * fr, ly: -3, ow: OW });
  if (D.gola) tor += `<path d="M${f(q.x - 4 * fr)} ${f(shY - 1)}Q${f(q.x + 3 * fr)} ${f(shY + 4)} ${f(q.x + 7 * fr)} ${f(shY - 1)}" fill="none" stroke="${D.gola}" stroke-width="3" stroke-linecap="round"/>`;
  tor += forma(`M${f(q.x - 4)} ${f(shY + 2)}V${f(shY - 7)}H${f(q.x + 4)}V${f(shY + 2)}Z`, D.peleS, OW);
  // cabeça de perfil: rosto virado (virar = ±1)
  const pp = { ...POSE(), ...(st.p || {}), virar: fr * 0.95, look: { x: fr, y: 0 } };
  const hc = P(q.x + 2 * fr, shY - 3 - r);
  tor += g(`translate(${f(hc.x)} ${f(hc.y)})`, cabecaPerfil(D, pp, fr));
  s += perna(st.tornN, st.angN, false, 'N');
  s += g(`rotate(${f(tilt)} ${f(q.x)} ${f(q.y)})`, tor + braco(st.braco, false));
  return { svg: s, juntas: J };
}

/** Cabeça de perfil (¾ forte): um olho grande à frente, o outro parcialmente escondido. */
function cabecaPerfil(D, p, fr) {
  const r = D.prop.cabecaR;
  let s = cabeloAtras(D, r, 0);
  s += elip(-fr * r * 0.12, r * 0.1, r * 0.17, r * 0.22, D.pele, OW);
  s += cel(`M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, D.pele, D.peleS, { lx: r * 0.16 * fr * 0 - r * 0.16, ly: -r * 0.12, ow: OW });
  // olho de trás (pequeno, cortado pela borda) e olho da frente
  const e2x = fr * r * 0.78, e1x = fr * r * 0.3;
  if (p.blink > 0.75) {
    s += `<path d="M${f(e1x - r * 0.25)} ${f(0)}Q${f(e1x)} ${f(r * 0.15)} ${f(e1x + r * 0.25)} 0" fill="none" stroke="${OL}" stroke-width="${OW * 1.2}" stroke-linecap="round"/>`;
  } else {
    s += elip(e2x, -r * 0.02, r * 0.14, r * 0.3, '#fff', OW);
    s += elip(e1x, -r * 0.02, r * 0.27, r * 0.34, '#fff', OW);
    s += circ(e1x + fr * r * 0.12, 0, r * 0.14, '#17121A', 0) + circ(e1x + fr * r * 0.17, -r * 0.06, r * 0.05, '#fff', 0);
    s += circ(e2x + fr * r * 0.04, 0, r * 0.09, '#17121A', 0);
  }
  const [ba, bdy] = BROWS[p.brow] || BROWS.neutro;
  const by = -r * 0.5 + bdy * r;
  s += `<path d="M${f(e1x - fr * r * 0.2)} ${f(by - Math.sin(rad(ba)) * r * 0.08)}Q${f(e1x)} ${f(by - r * 0.06)} ${f(e1x + fr * r * 0.24)} ${f(by + Math.sin(rad(ba)) * r * 0.1)}" fill="none" stroke="${OL}" stroke-width="${f(r * 0.12)}" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f(fr * r * 0.55)}" cy="${f(r * 0.32)}" rx="${f(r * 0.14)}" ry="${f(r * 0.09)}" fill="${D.blush}" opacity="${p.rubor}"/>`;
  const mx = fr * r * 0.6, my = r * 0.52;
  if (p.boca === 'sorriso') s += `<path d="M${f(mx - fr * r * 0.2)} ${f(my - r * 0.04)}Q${f(mx)} ${f(my + r * 0.22)} ${f(mx + fr * r * 0.2)} ${f(my - r * 0.08)}Z" fill="#7A1F2B" stroke="${OL}" stroke-width="${OW}"/>`;
  else if (p.boca === 'o') s += elip(mx + fr * r * 0.05, my, r * 0.08, r * 0.11, '#7A1F2B', OW);
  else s += `<path d="M${f(mx - fr * r * 0.18)} ${f(my)}Q${f(mx)} ${f(my + (p.boca === 'triste' ? -0.08 : 0.12) * r)} ${f(mx + fr * r * 0.18)} ${f(my - r * 0.02)}" fill="none" stroke="${OL}" stroke-width="${OW * 1.2}" stroke-linecap="round"/>`;
  if (D.extra.includes('bigode')) s += forma(`M${f(mx - fr * r * 0.3)} ${f(my - r * 0.05)}Q${f(mx)} ${f(my - r * 0.3)} ${f(mx + fr * r * 0.3)} ${f(my - r * 0.05)}Z`, '#2A1E1A', 1.4);
  if (p.suor > 0) s += `<path d="M${f(-fr * r * 0.3)} ${f(-r * 0.9)}q3 6 0 8q-3 -2 0 -8Z" fill="#9FD8F2" stroke="${OL}" stroke-width="1.1" opacity="${p.suor}"/>`;
  // cabelo puxado para trás
  s += cabeloFrente(D, r, -fr * 0.6);
  return s;
}
