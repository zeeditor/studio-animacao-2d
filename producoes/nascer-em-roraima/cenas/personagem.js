// Rig de personagens no estilo da skill animacao-2d-narrativa-cinematografica:
// cabeça grande e redonda, olhos ovais brancos enormes com pupila preta e brilho, contorno escuro grosso,
// cores chapadas com sombreamento cel discreto, membros tubulares e mãos redondas.
// Origem do rig = centro entre os pés no chão (y = 0, y negativo para cima).
import { P, add, sub, mul, len, lerp, clamp, f, closedPath, openPath } from './util.js';
import { ikPerna } from '/lib/web/locomocao.js';

export const OL = '#1d1411';
const OW = 7;
let uid = 0;
const nid = p => `${p}${uid++}`;
export const resetIds = () => { uid = 0; };

const rad = d => (d * Math.PI) / 180;
// direção de um membro: ângulo a partir de "para baixo", positivo = para fora (lado = -1 esquerda da tela)
const dirv = (ang, lado) => P(Math.sin(rad(ang)) * lado, Math.cos(rad(ang)));

export function tubo(pts, w, cor, ow = OW, extra = '') {
  const d = pts.length > 2 ? openPath(pts, 0.9) : `M${f(pts[0].x)} ${f(pts[0].y)}L${f(pts[1].x)} ${f(pts[1].y)}`;
  return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${f(w + ow * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
}
export const forma = (d, cor, ow = OW, extra = '') =>
  `<path d="${d}" fill="${cor}" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round" ${extra}/>`;
export const circ = (x, y, r, cor, ow = OW, extra = '') =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cor}" stroke="${OL}" stroke-width="${ow}" ${extra}/>`;
export const elip = (x, y, rx, ry, cor, ow = OW, extra = '') =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${cor}" stroke="${OL}" stroke-width="${ow}" ${extra}/>`;

/* ===================== FICHAS DE CONTINUIDADE ===================== */
export const FICHAS = {
  garoto: {           // "Você" — protagonista, ~10 anos, Boa Vista
    H: 560, headR: 104, neck: 8, torsoH: 132, sw: 58, hw: 46, legW: 30, armW: 22, hand: 19,
    pele: '#b87a4e', peleS: '#9a6240',
    camisa: '#e8613a', camisaS: '#c44a27', gola: '#f6d7a8',
    baixo: 'bermuda', calca: '#2d4a7a', calcaS: '#223a62', bermudaH: 0.42,
    sapato: '#f4f1ea', sapatoDet: '#e8613a', meia: '#f4f1ea',
    cabelo: 'curtoTopete', corCabelo: '#1f1612', corCabeloL: '#3a2a22',
    olhos: 1.0,
  },
  mae: {
    H: 700, headR: 112, neck: 12, torsoH: 168, sw: 62, hw: 52, legW: 28, armW: 22, hand: 19,
    pele: '#9c5f3c', peleS: '#814c2f',
    camisa: '#2a9d8f', camisaS: '#1f7b70', gola: '#f4efe6',
    baixo: 'vestido', calca: '#2a9d8f', calcaS: '#1f7b70',
    sapato: '#7a4b2a', sapatoDet: '#5c3820',
    cabelo: 'coque', corCabelo: '#2b1a12', corCabeloL: '#4a2f22', brinco: '#f2c14e', cilios: true,
  },
  pai: {
    H: 740, headR: 114, neck: 12, torsoH: 190, sw: 70, hw: 54, legW: 34, armW: 25, hand: 21,
    pele: '#a8683f', peleS: '#8a5232',
    camisa: '#5b9bd5', camisaS: '#4479ad', gola: '#5b9bd5', botoes: true,
    baixo: 'calca', calca: '#34495e', calcaS: '#26374a',
    sapato: '#5a3a22', sapatoDet: '#3f2817',
    cabelo: 'curto', corCabelo: '#1a1210', corCabeloL: '#33261f', bigode: true,
  },
  amiga: {            // colega indígena (Macuxi / Wapichana — sem identificação específica), ~10 anos
    H: 545, headR: 102, neck: 8, torsoH: 128, sw: 54, hw: 44, legW: 28, armW: 20, hand: 18,
    pele: '#a86a3e', peleS: '#8c5531',
    camisa: '#c0392b', camisaS: '#992d22', gola: '#c0392b', grafismo: true,
    baixo: 'bermuda', calca: '#3b3b46', calcaS: '#2c2c35', bermudaH: 0.45,
    sapato: '#d9d2c3', sapatoDet: '#8a2a20',
    cabelo: 'franjaLiso', corCabelo: '#0f0b0a', corCabeloL: '#2a2220', colar: true, cilios: true,
  },
  menino_ve: {        // colega imigrante venezuelano, ~10 anos
    H: 550, headR: 102, neck: 8, torsoH: 130, sw: 56, hw: 45, legW: 29, armW: 21, hand: 18,
    pele: '#d9a37a', peleS: '#bd8760',
    camisa: '#3f8f4f', camisaS: '#2f6e3c', gola: '#3f8f4f',
    baixo: 'calca', calca: '#5d6d7e', calcaS: '#4a5866',
    sapato: '#2f2f38', sapatoDet: '#f4f1ea',
    cabelo: 'cacheado', corCabelo: '#4a2c1a', corCabeloL: '#6b4129',
  },
  mae_ve: {
    H: 690, headR: 110, neck: 12, torsoH: 168, sw: 60, hw: 52, legW: 27, armW: 21, hand: 19,
    pele: '#d4996e', peleS: '#b98058',
    camisa: '#8e44ad', camisaS: '#6f3587', gola: '#8e44ad',
    baixo: 'calca', calca: '#2c3e50', calcaS: '#1f2d3a',
    sapato: '#3a2418', sapatoDet: '#3a2418',
    cabelo: 'longoOndulado', corCabelo: '#2e1c12', corCabeloL: '#4d3020', cilios: true,
  },
  anciao: {           // ancião indígena da comunidade ribeirinha
    H: 690, headR: 110, neck: 12, torsoH: 180, sw: 66, hw: 52, legW: 30, armW: 23, hand: 20,
    pele: '#9a5e36', peleS: '#7d4a2a',
    camisa: '#e9e2d0', camisaS: '#cfc6b0', gola: '#e9e2d0',
    baixo: 'calca', calca: '#6b4f3a', calcaS: '#57402f',
    sapato: '#4a3324', sapatoDet: '#4a3324',
    cabelo: 'grisalhoLiso', corCabelo: '#cfcac4', corCabeloL: '#ece9e4', colar: true, rugas: true,
  },
};
/** figurantes (variações de paleta sobre bases) */
export function figurante(i) {
  const peles = ['#c48a5e', '#8e5634', '#e0b08a', '#a96b42', '#6f4127', '#d39b70'];
  const camisas = [['#f39c12', '#c97f0d'], ['#16a085', '#11806a'], ['#d35400', '#a84300'], ['#7f8c8d', '#65706f'], ['#2980b9', '#20669a'], ['#e84393', '#c0337a']];
  const cabelos = ['curto', 'coque', 'curto', 'longoOndulado', 'careca', 'cacheado'];
  const H = [700, 680, 720, 690, 730, 670][i % 6];
  const [c, cS] = camisas[i % 6];
  return { H, headR: 108, neck: 12, torsoH: Math.round(H * 0.25), sw: 62, hw: 50, legW: 29, armW: 22, hand: 19,
    pele: peles[i % 6], peleS: '#00000022', camisa: c, camisaS: cS, gola: c,
    baixo: i % 3 === 1 ? 'vestido' : 'calca', calca: ['#34495e', '#2c3e50', '#4b4b55'][i % 3], calcaS: '#222a33',
    sapato: '#3a2a20', sapatoDet: '#3a2a20', cabelo: cabelos[i % 6], corCabelo: ['#1a1210', '#3a2418', '#bfb8b0'][i % 3], corCabeloL: '#4a3a30',
    bigode: i % 5 === 4, cilios: i % 3 === 1 };
}

/* ===================== EXPRESSÕES ===================== */
export const EXP = {
  neutro:     { brow: { y: 0, ang: 0 }, mouth: { open: 0, smile: 0.15, w: 1 } },
  feliz:      { brow: { y: -0.4, ang: -0.05 }, mouth: { open: 0.35, smile: 1, w: 1.15 } },
  sorriso:    { brow: { y: -0.2, ang: 0 }, mouth: { open: 0, smile: 0.9, w: 1.1 } },
  curioso:    { brow: { y: -0.5, ang: 0.25, assim: 0.6 }, mouth: { open: 0.12, smile: 0, w: 0.7 } },
  surpreso:   { brow: { y: -1.1, ang: 0.2 }, mouth: { open: 0.75, smile: 0, w: 0.75 } },
  preocupado: { brow: { y: -0.2, ang: 0.85 }, mouth: { open: 0, smile: -0.55, w: 0.85 } },
  triste:     { brow: { y: 0.1, ang: 1 }, mouth: { open: 0, smile: -0.9, w: 0.9 } },
  medo:       { brow: { y: -0.8, ang: 1 }, mouth: { open: 0.45, smile: -0.6, w: 0.9 } },
  bravo:      { brow: { y: 0.35, ang: -0.9 }, mouth: { open: 0, smile: -0.5, w: 0.9 } },
  maravilha:  { brow: { y: -1.0, ang: 0.1 }, mouth: { open: 0.6, smile: 0.5, w: 0.9 } },
  delicia:    { brow: { y: -0.5, ang: -0.1 }, mouth: { open: 0.25, smile: 1, w: 1.2, lingua: 1 } },
  duvida:     { brow: { y: -0.3, ang: 0.4, assim: 1 }, mouth: { open: 0, smile: -0.2, w: 0.8, torto: 1 } },
};
export function mixExp(a, b, k) {
  const A = EXP[a] || a, B = EXP[b] || b, L = (x, y) => lerp(x ?? 0, y ?? 0, k);
  return { brow: { y: L(A.brow.y, B.brow.y), ang: L(A.brow.ang, B.brow.ang), assim: L(A.brow.assim, B.brow.assim) },
    mouth: { open: L(A.mouth.open, B.mouth.open), smile: L(A.mouth.smile, B.mouth.smile), w: L(A.mouth.w, B.mouth.w), lingua: L(A.mouth.lingua, B.mouth.lingua), torto: L(A.mouth.torto, B.mouth.torto) } };
}

/* ===================== CABELOS ===================== */
function cabeloTras(F, cx, cy, r, turn, t) {
  const c = F.corCabelo;
  switch (F.cabelo) {
    case 'coque': return circ(cx - turn * r * 0.15, cy - r * 1.02, r * 0.42, c) +
      `<path d="M${f(cx - r * 0.2)} ${f(cy - r * 1.15)}q${f(r * 0.2)} ${f(-r * 0.15)} ${f(r * 0.38)} 0" stroke="${F.corCabeloL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    case 'longoOndulado': {
      const sway = Math.sin(t * 1.7) * 6;
      const pts = [P(cx - r * 1.05, cy - r * 0.2), P(cx - r * 1.2 + sway, cy + r * 0.6), P(cx - r * 1.05 + sway, cy + r * 1.3), P(cx - r * 0.5, cy + r * 1.35),
        P(cx + r * 0.5, cy + r * 1.35), P(cx + r * 1.05 + sway, cy + r * 1.3), P(cx + r * 1.2 + sway, cy + r * 0.6), P(cx + r * 1.05, cy - r * 0.2), P(cx, cy - r * 1.1)];
      return forma(closedPath(pts, 0.9), c);
    }
    case 'franjaLiso': {
      const sway = Math.sin(t * 2.1) * 4;
      const pts = [P(cx - r * 1.04, cy - r * 0.1), P(cx - r * 1.08 + sway, cy + r * 0.75), P(cx - r * 0.7 + sway, cy + r * 0.95), P(cx + r * 0.7 + sway, cy + r * 0.95),
        P(cx + r * 1.08 + sway, cy + r * 0.75), P(cx + r * 1.04, cy - r * 0.1), P(cx, cy - r * 1.08)];
      return forma(closedPath(pts, 0.85), c);
    }
    case 'grisalhoLiso': {
      const pts = [P(cx - r * 1.04, cy - r * 0.1), P(cx - r * 1.06, cy + r * 0.55), P(cx - r * 0.8, cy + r * 0.7), P(cx + r * 0.8, cy + r * 0.7),
        P(cx + r * 1.06, cy + r * 0.55), P(cx + r * 1.04, cy - r * 0.1), P(cx, cy - r * 1.06)];
      return forma(closedPath(pts, 0.85), c);
    }
    case 'cacheado': {
      let s = '';
      for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i / 10); s += circ(cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.95 - r * 0.02, r * 0.27, c, 6); }
      return s;
    }
    default: return '';
  }
}
function cabeloFrente(F, cx, cy, r, turn, t) {
  const c = F.corCabelo, cl = F.corCabeloL, tx = turn * r * 0.18;
  switch (F.cabelo) {
    case 'curtoTopete': {
      const pts = [P(cx - r * 1.0, cy + r * 0.05), P(cx - r * 1.02, cy - r * 0.45), P(cx - r * 0.65, cy - r * 0.95), P(cx + tx, cy - r * 1.08),
        P(cx + r * 0.65, cy - r * 0.95), P(cx + r * 1.02, cy - r * 0.45), P(cx + r * 1.0, cy + r * 0.05), P(cx + r * 0.86, cy - r * 0.2),
        P(cx + r * 0.5 + tx, cy - r * 0.42), P(cx + r * 0.1 + tx, cy - r * 0.36), P(cx - r * 0.25 + tx, cy - r * 0.5), P(cx - r * 0.6 + tx, cy - r * 0.38), P(cx - r * 0.88, cy - r * 0.18)];
      const sway = Math.sin(t * 2.3) * 3;
      const top = `M${f(cx - r * 0.05 + tx)} ${f(cy - r * 1.02)}q${f(r * 0.1)} ${f(-r * 0.32)} ${f(r * 0.34 + sway)} ${f(-r * 0.3)}q${f(-r * 0.12)} ${f(r * 0.1)} ${f(-r * 0.12)} ${f(r * 0.34)}z`;
      return forma(top, c, 6) + forma(closedPath(pts, 0.8), c) +
        `<path d="M${f(cx - r * 0.5 + tx)} ${f(cy - r * 0.78)}q${f(r * 0.3)} ${f(-r * 0.18)} ${f(r * 0.6)} ${f(-r * 0.06)}" stroke="${cl}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    }
    case 'curto': {
      const pts = [P(cx - r * 1.0, cy - r * 0.05), P(cx - r * 0.98, cy - r * 0.55), P(cx - r * 0.5, cy - r * 1.0), P(cx + tx, cy - r * 1.06), P(cx + r * 0.5, cy - r * 1.0),
        P(cx + r * 0.98, cy - r * 0.55), P(cx + r * 1.0, cy - r * 0.05), P(cx + r * 0.85, cy - r * 0.38), P(cx + r * 0.3 + tx, cy - r * 0.62), P(cx - r * 0.3 + tx, cy - r * 0.6), P(cx - r * 0.85, cy - r * 0.38)];
      return forma(closedPath(pts, 0.8), c) + `<path d="M${f(cx - r * 0.45 + tx)} ${f(cy - r * 0.85)}q${f(r * 0.35)} ${f(-r * 0.12)} ${f(r * 0.7)} 0" stroke="${cl}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    }
    case 'coque': {
      const pts = [P(cx - r * 1.02, cy + r * 0.1), P(cx - r * 1.0, cy - r * 0.5), P(cx - r * 0.5, cy - r * 0.98), P(cx + tx, cy - r * 1.05), P(cx + r * 0.5, cy - r * 0.98),
        P(cx + r * 1.0, cy - r * 0.5), P(cx + r * 1.02, cy + r * 0.1), P(cx + r * 0.88, cy - r * 0.3), P(cx + r * 0.2 + tx, cy - r * 0.62), P(cx - r * 0.2 + tx, cy - r * 0.6), P(cx - r * 0.88, cy - r * 0.3)];
      return forma(closedPath(pts, 0.8), c) +
        `<path d="M${f(cx - r * 0.6)} ${f(cy - r * 0.72)}q${f(r * 0.3)} ${f(-r * 0.25)} ${f(r * 0.62)} ${f(-r * 0.2)}M${f(cx + r * 0.15)} ${f(cy - r * 0.9)}q${f(r * 0.3)} ${f(0)} ${f(r * 0.55)} ${f(r * 0.25)}" stroke="${cl}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    case 'franjaLiso': {
      const pts = [P(cx - r * 1.03, cy + r * 0.05), P(cx - r * 1.0, cy - r * 0.5), P(cx - r * 0.5, cy - r * 0.98), P(cx + tx, cy - r * 1.05), P(cx + r * 0.5, cy - r * 0.98),
        P(cx + r * 1.0, cy - r * 0.5), P(cx + r * 1.03, cy + r * 0.05), P(cx + r * 0.75 + tx, cy - r * 0.3), P(cx + tx, cy - r * 0.28), P(cx - r * 0.75 + tx, cy - r * 0.3)];
      return forma(closedPath(pts, 0.6), c) + `<path d="M${f(cx - r * 0.5 + tx)} ${f(cy - r * 0.8)}q${f(r * 0.4)} ${f(-r * 0.12)} ${f(r * 0.8)} 0" stroke="${cl}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    }
    case 'grisalhoLiso': {
      const pts = [P(cx - r * 1.03, cy + r * 0.0), P(cx - r * 1.0, cy - r * 0.5), P(cx - r * 0.5, cy - r * 0.98), P(cx + tx, cy - r * 1.04), P(cx + r * 0.5, cy - r * 0.98),
        P(cx + r * 1.0, cy - r * 0.5), P(cx + r * 1.03, cy + r * 0.0), P(cx + r * 0.75 + tx, cy - r * 0.42), P(cx + tx, cy - r * 0.45), P(cx - r * 0.75 + tx, cy - r * 0.42)];
      return forma(closedPath(pts, 0.6), c);
    }
    case 'longoOndulado': {
      const pts = [P(cx - r * 1.04, cy + r * 0.2), P(cx - r * 1.0, cy - r * 0.5), P(cx - r * 0.5, cy - r * 0.98), P(cx + tx, cy - r * 1.05), P(cx + r * 0.5, cy - r * 0.98),
        P(cx + r * 1.0, cy - r * 0.5), P(cx + r * 1.04, cy + r * 0.2), P(cx + r * 0.85, cy - r * 0.25), P(cx + r * 0.35 + tx, cy - r * 0.6), P(cx - tx, cy - r * 0.72), P(cx - r * 0.5 + tx, cy - r * 0.5), P(cx - r * 0.85, cy - r * 0.25)];
      return forma(closedPath(pts, 0.8), c);
    }
    case 'cacheado': {
      let s = '';
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * 0.105); s += circ(cx + Math.cos(a) * r * 0.82 + tx * 0.5, cy + Math.sin(a) * r * 0.8 - r * 0.08, r * 0.26, c, 6); }
      s += circ(cx + tx * 0.5, cy - r * 0.88, r * 0.3, c, 6);
      for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 + i * 0.15); s += `<path d="M${f(cx + Math.cos(a) * r * 0.78)} ${f(cy + Math.sin(a) * r * 0.78 - r * 0.1)}a${f(r * 0.1)} ${f(r * 0.1)} 0 0 1 ${f(r * 0.14)} 0" stroke="${cl}" stroke-width="4" fill="none"/>`; }
      return s;
    }
    case 'careca': return `<path d="M${f(cx - r * 0.98)} ${f(cy - r * 0.05)}q${f(-r * 0.05)} ${f(-r * 0.35)} ${f(r * 0.12)} ${f(-r * 0.5)}M${f(cx + r * 0.98)} ${f(cy - r * 0.05)}q${f(r * 0.05)} ${f(-r * 0.35)} ${f(-r * 0.12)} ${f(-r * 0.5)}" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    default: return '';
  }
}

/* ===================== ROSTO ===================== */
function rosto(F, cx, cy, r, p) {
  const turn = p.turn || 0, tx = turn * r * 0.26;
  const e = p.exp || EXP.neutro;
  const ex = r * 0.36, ey = cy + r * 0.02, rx = r * 0.29 * (F.olhos || 1), ry = r * 0.35 * (F.olhos || 1);
  let s = '';
  // orelhas
  s = circ(cx - r * 0.98 + tx * 0.4, cy + r * 0.12, r * 0.17, F.pele, 6) + circ(cx + r * 0.98 + tx * 0.4, cy + r * 0.12, r * 0.17, F.pele, 6) + s;
  if (F.brinco) s += `<circle cx="${f(cx - r * 0.98 + tx * 0.4)}" cy="${f(cy + r * 0.32)}" r="${f(r * 0.07)}" fill="${F.brinco}" stroke="${OL}" stroke-width="3"/><circle cx="${f(cx + r * 0.98 + tx * 0.4)}" cy="${f(cy + r * 0.32)}" r="${f(r * 0.07)}" fill="${F.brinco}" stroke="${OL}" stroke-width="3"/>`;
  return s;
}
function feicoes(F, cx, cy, r, p) {
  const turn = p.turn || 0, tx = turn * r * 0.26;
  const e = p.exp || EXP.neutro;
  const ex = r * 0.37, ey = cy + r * 0.04, rx = r * 0.29 * (F.olhos || 1), ry = r * 0.35 * (F.olhos || 1);
  const blink = clamp(p.blink || 0), lk = p.look || { x: 0, y: 0 };
  let s = '';
  // bochechas
  if (F.blush !== false) s += `<ellipse cx="${f(cx - r * 0.55 + tx)}" cy="${f(cy + r * 0.42)}" rx="${f(r * 0.16)}" ry="${f(r * 0.09)}" fill="#e8746a" opacity=".45"/><ellipse cx="${f(cx + r * 0.55 + tx)}" cy="${f(cy + r * 0.42)}" rx="${f(r * 0.16)}" ry="${f(r * 0.09)}" fill="#e8746a" opacity=".45"/>`;
  if (F.rugas) s += `<path d="M${f(cx - r * 0.75 + tx)} ${f(ey + r * 0.1)}l${f(-r * 0.1)} ${f(r * 0.06)}M${f(cx + r * 0.75 + tx)} ${f(ey + r * 0.1)}l${f(r * 0.1)} ${f(r * 0.06)}M${f(cx - r * 0.25 + tx)} ${f(cy - r * 0.62)}q${f(r * 0.25)} ${f(-r * 0.06)} ${f(r * 0.5)} 0" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".6"/>`;
  for (const side of [-1, 1]) {
    const x = cx + side * ex + tx * (1 + side * turn * 0.15), sy = ry * (1 - blink * 0.94);
    if (blink > 0.85) s += `<path d="M${f(x - rx)} ${f(ey + ry * 0.1)}q${f(rx)} ${f(ry * 0.35)} ${f(rx * 2)} 0" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    else {
      s += elip(x, ey, rx * (1 - Math.abs(turn) * 0.08 * (side * turn > 0 ? 1 : -0.3)), sy, '#fbfaf6', 6.5);
      const pr = r * 0.115 * (p.pupila || 1);
      const px = x + clamp(lk.x, -1, 1) * rx * 0.42 + turn * rx * 0.2, py = ey + clamp(lk.y, -1, 1) * sy * 0.4 + r * 0.03;
      s += `<g clip-path="url(#${p._clip}${side > 0 ? 'R' : 'L'})"><circle cx="${f(px)}" cy="${f(py)}" r="${f(pr)}" fill="#151010"/><circle cx="${f(px + pr * 0.35)}" cy="${f(py - pr * 0.4)}" r="${f(pr * 0.36)}" fill="#fff"/></g>`;
      if (blink > 0.05) s += `<path d="M${f(x - rx - 3)} ${f(ey - ry - 3)}h${f(rx * 2 + 6)}v${f(ry * blink * 1.05 + 3)}h${f(-rx * 2 - 6)}z" fill="${F.pele}"/><path d="M${f(x - rx)} ${f(ey - ry + ry * blink * 1.05)}h${f(rx * 2)}" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>`;
      if (F.cilios) s += `<path d="M${f(x + side * rx * 0.75)} ${f(ey - sy * 0.75)}l${f(side * r * 0.12)} ${f(-r * 0.08)}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`;
    }
    // sobrancelha
    const by = ey - ry - r * 0.13 + e.brow.y * r * 0.1 + (e.brow.assim || 0) * side * r * 0.06;
    const inner = -e.brow.ang * r * 0.11, outer = e.brow.ang * r * 0.05;
    const bx0 = x - side * rx * 0.15 - side * rx * 0.55, bx1 = x + side * rx * 0.95;
    s += `<path d="M${f(bx0 + (side > 0 ? -rx * 0.3 : rx * 0.3) * 0)} ${f(by + inner)}L${f(bx1)} ${f(by + outer)}" stroke="${OL}" stroke-width="${f(r * 0.085)}" stroke-linecap="round"/>`;
  }
  if (F.bigode) s += `<path d="M${f(cx + tx - r * 0.32)} ${f(cy + r * 0.5)}q${f(r * 0.16)} ${f(-r * 0.16)} ${f(r * 0.32)} ${f(-r * 0.06)}q${f(r * 0.16)} ${f(-r * 0.1)} ${f(r * 0.32)} ${f(r * 0.06)}q${f(-r * 0.16)} ${f(r * 0.06)} ${f(-r * 0.32)} ${f(-r * 0.02)}q${f(-r * 0.16)} ${f(r * 0.08)} ${f(-r * 0.32)} ${f(r * 0.02)}z" fill="${F.corCabelo}" stroke="${OL}" stroke-width="4"/>`;
  // boca
  const m = e.mouth, mx = cx + tx * 1.1 + (m.torto || 0) * r * 0.06, my = cy + r * 0.58, mw = r * 0.22 * m.w;
  if (m.open > 0.06) {
    const h = r * 0.3 * m.open, sm = m.smile;
    const d = `M${f(mx - mw)} ${f(my - sm * r * 0.04)}Q${f(mx)} ${f(my - h * 0.35 + sm * r * 0.02)} ${f(mx + mw)} ${f(my - sm * r * 0.04)}Q${f(mx + mw * 0.9)} ${f(my + h)} ${f(mx)} ${f(my + h * (1 + sm * 0.2))}Q${f(mx - mw * 0.9)} ${f(my + h)} ${f(mx - mw)} ${f(my - sm * r * 0.04)}z`;
    const c = nid('m');
    s += `<clipPath id="${c}"><path d="${d}"/></clipPath>` + forma(d, '#6e1f22', 5.5) +
      `<g clip-path="url(#${c})"><ellipse cx="${f(mx + (m.lingua ? mw * 0.3 : 0))}" cy="${f(my + h * (m.lingua ? 0.55 : 0.95))}" rx="${f(mw * 0.62)}" ry="${f(Math.max(h * 0.45, 6))}" fill="#e57b87"/>` +
      (sm > 0.5 ? `<rect x="${f(mx - mw)}" y="${f(my - h)}" width="${f(mw * 2)}" height="${f(h * 0.62)}" fill="#fff"/>` : '') + `</g>`;
  } else {
    const sm = m.smile;
    s += `<path d="M${f(mx - mw)} ${f(my - sm * r * 0.05 + (m.torto || 0) * r * 0.04)}Q${f(mx)} ${f(my + sm * r * 0.14)} ${f(mx + mw)} ${f(my - sm * r * 0.05 - (m.torto || 0) * r * 0.04)}" stroke="${OL}" stroke-width="${f(r * 0.065)}" fill="none" stroke-linecap="round"/>`;
  }
  if (p.suor) s += `<path d="M${f(cx + r * 0.78)} ${f(cy - r * 0.35)}q${f(r * 0.1)} ${f(r * 0.18)} 0 ${f(r * 0.26)}q${f(-r * 0.1)} ${f(-r * 0.08)} 0 ${f(-r * 0.26)}z" fill="#bfe6ff" stroke="${OL}" stroke-width="3.5" opacity="${p.suor}"/>`;
  if (p.lagrima) s += `<path d="M${f(cx + ex + tx + r * 0.05)} ${f(ey + ry * 0.9 + p.lagrima * r * 0.25)}q${f(r * 0.06)} ${f(r * 0.1)} 0 ${f(r * 0.16)}q${f(-r * 0.06)} ${f(-r * 0.06)} 0 ${f(-r * 0.16)}z" fill="#bfe6ff" stroke="${OL}" stroke-width="3" opacity="${clamp(p.lagrima * 3)}"/>`;
  return s;
}

/* ===================== CORPO ===================== */
function braco(F, ombro, a, e, lado, mao, manga) {
  const la = F.H * 0.15, lf = F.H * 0.15;
  const cot = add(ombro, mul(dirv(a, lado), la));
  const pun = add(cot, mul(dirv(a + e, lado), lf));
  let s = tubo([ombro, cot, pun], F.armW, F.pele);
  // manga curta
  const mEnd = add(ombro, mul(dirv(a, lado), la * (manga ?? 0.55)));
  s += tubo([ombro, mEnd], F.armW + 14, F.camisa);
  s += maoSVG(F, pun, a + e, lado, mao);
  return { s, pun, cot };
}
function maoSVG(F, pun, ang, lado, tipo = 'punho') {
  const r = F.hand;
  const d = dirv(ang, lado);
  const c = add(pun, mul(d, r * 0.55));
  if (tipo === 'aponta') {
    const tip = add(c, mul(d, r * 1.6));
    return tubo([c, tip], r * 0.62, F.pele, 6) + circ(c.x, c.y, r, F.pele, 6.5);
  }
  if (tipo === 'aberta') {
    let s = '';
    for (let i = -2; i <= 2; i++) {
      const dd = dirv(ang + i * 22, lado);
      s += tubo([c, add(c, mul(dd, r * 1.35))], r * 0.48, F.pele, 5.5);
    }
    return s + circ(c.x, c.y, r * 0.95, F.pele, 6.5);
  }
  return circ(c.x, c.y, r, F.pele, 6.5);
}
function sapato(F, tz, lado, frente, ang = 0, lateral = false) {
  if (lateral) {
    const fr = frente, k = Math.cos(ang), up = Math.sin(ang);
    const pts = [P(tz.x - fr * 22, tz.y - 4), P(tz.x - fr * 26, tz.y + 18 - up * fr * 0), P(tz.x + fr * 46 * k, tz.y + 20 - up * 30), P(tz.x + fr * 54 * k, tz.y + 8 - up * 34), P(tz.x + fr * 20, tz.y - 8)];
    return forma(closedPath(pts, 0.7), F.sapato, 6.5) + `<path d="M${f(tz.x - fr * 24)} ${f(tz.y + 14)}L${f(tz.x + fr * 50 * k)} ${f(tz.y + 16 - up * 32)}" stroke="${F.sapatoDet}" stroke-width="6" stroke-linecap="round"/>`;
  }
  const x = tz.x + lado * 6;
  return elip(x, tz.y + 10, F.legW * 1.15, F.legW * 0.62, F.sapato, 6.5) +
    `<path d="M${f(x - F.legW * 0.9)} ${f(tz.y + 16)}h${f(F.legW * 1.8)}" stroke="${F.sapatoDet}" stroke-width="5" stroke-linecap="round"/>`;
}

/**
 * Desenha um personagem.  F = ficha; p = pose:
 *  { x, y, s, flip, lean(°), bob, turn(-1..1), look:{x,y}, blink, exp, headTilt(°),
 *    armL:{a,e,mao}, armR:{a,e,mao}, pes: null | { L:{x,y,ang}, R:{x,y,ang}, frente } (coords do rig),
 *    squash, sombra:true, extra:fn(F,geo)→svg (objetos nas mãos) }
 */
export function pessoa(F, p, t = 0) {
  const s = p.s ?? 1, flip = p.flip ?? 1;
  const H = F.H, r = F.headR;
  const bob = p.bob || 0, sq = p.squash ?? 1;
  const shY = -H + 2 * r + F.neck + bob;
  const hipY = shY + F.torsoH;
  const ankleY = -22;
  const hipY0 = -H + 2 * r + F.neck + F.torsoH;
  const legs = p.pes;
  let out = '';
  // sombra de contato
  if (p.sombra !== false) out += `<ellipse cx="0" cy="4" rx="${f(F.sw * 1.6)}" ry="${f(16)}" fill="#000" opacity="${p.sombraOp ?? 0.22}"/>`;
  let body = '';
  // ---- pernas
  const hipL = P(-F.hw * 0.55, hipY0 + Math.max(0, bob) * 0.3), hipR = P(F.hw * 0.55, hipY0 + Math.max(0, bob) * 0.3);
  const coxa = (ankleY - hipY) * -0.5, canela = coxa;
  const desenhaPerna = (hip, ank, lado, ang, lateral) => {
    const fr = legs?.frente ?? 1;
    const L = Math.abs(ankleY - hipY0) / 2 + 0.5;   // comprimento de repouso (o bob dobra os joelhos)
    const ik = ikPerna(hip, ank, L, L, fr);
    const pts = [hip, ik.joelho, ik.tornozelo];
    let ss = '';
    if (F.baixo === 'bermuda') {
      ss += tubo(pts, F.legW, F.pele);
      const k = F.bermudaH ?? 0.42;
      const end = lerpP(hip, ik.joelho, Math.min(1, k * 2));
      ss += tubo([hip, end], F.legW + 18, F.calca);
    } else if (F.baixo === 'vestido') ss += tubo(pts, F.legW, F.pele);
    else ss += tubo(pts, F.legW + 6, F.calca);
    ss += sapato(F, ik.tornozelo, lado, fr, ang || 0, lateral);
    return { ss, joelho: ik.joelho, tornozelo: ik.tornozelo };
  };
  let pernas;
  if (legs) {
    const fr = legs.frente ?? 1;
    const hipsW = P(0, hipY);
    const a = desenhaPerna(P(-fr * 4, hipY), P(legs.L.x, legs.L.y), -1, legs.L.ang, true);
    const b = desenhaPerna(P(fr * 4, hipY), P(legs.R.x, legs.R.y), 1, legs.R.ang, true);
    pernas = (legs.atras === 'R' ? b.ss + a.ss : a.ss + b.ss);
    p._juntas = { quadril: P(0, hipY), joelhoL: a.joelho, joelhoR: b.joelho, tornL: a.tornozelo, tornR: b.tornozelo };
  } else {
    const sp = p.abertura ?? 0;
    const a = desenhaPerna(hipL, P(hipL.x - sp - 2, ankleY), -1, 0, false);
    const b = desenhaPerna(hipR, P(hipR.x + sp + 2, ankleY), 1, 0, false);
    pernas = a.ss + b.ss;
  }
  body += pernas;
  // ---- tronco
  const sw = F.sw, hw = F.hw;
  let torso;
  if (F.baixo === 'vestido') {
    const hem = ankleY - (H * 0.2);
    const flare = Math.sin(t * 1.6) * 4;
    torso = closedPath([P(-sw * 0.92, shY + 6), P(-sw * 0.55, shY - 4), P(sw * 0.55, shY - 4), P(sw * 0.92, shY + 6), P(hw * 0.95, hipY - 10), P(hw * 1.55 + flare, hem), P(0, hem + 6), P(-hw * 1.55 + flare, hem), P(-hw * 0.95, hipY - 10)], 0.55);
  } else {
    torso = closedPath([P(-sw * 0.95, shY + 8), P(-sw * 0.6, shY - 4), P(sw * 0.6, shY - 4), P(sw * 0.95, shY + 8), P(hw * 1.0, hipY + 4), P(0, hipY + 8), P(-hw * 1.0, hipY + 4)], 0.5);
  }
  const ct = nid('t');
  body += `<clipPath id="${ct}"><path d="${torso}"/></clipPath>` + forma(torso, F.camisa) +
    `<g clip-path="url(#${ct})"><path d="${torso}" fill="${F.camisaS}" transform="translate(${f(sw * 0.35)} 0)" opacity=".55"/>` +
    (F.grafismo ? grafismo(sw, shY, hipY) : '') + `</g>` + forma(torso, 'none');
  if (F.baixo !== 'vestido') {
    // cós
    body += `<path d="M${f(-hw * 0.98)} ${f(hipY - 2)}Q0 ${f(hipY + 6)} ${f(hw * 0.98)} ${f(hipY - 2)}" stroke="${OL}" stroke-width="4" fill="none" opacity=".5"/>`;
  }
  // gola
  body += `<path d="M${f(-sw * 0.38)} ${f(shY - 3)}Q0 ${f(shY + 30)} ${f(sw * 0.38)} ${f(shY - 3)}" fill="${F.pele}" stroke="${OL}" stroke-width="6"/>`;
  if (F.gola && F.gola !== F.camisa) body += `<path d="M${f(-sw * 0.42)} ${f(shY - 3)}Q0 ${f(shY + 36)} ${f(sw * 0.42)} ${f(shY - 3)}" fill="none" stroke="${F.gola}" stroke-width="7"/><path d="M${f(-sw * 0.38)} ${f(shY - 3)}Q0 ${f(shY + 30)} ${f(sw * 0.38)} ${f(shY - 3)}" fill="none" stroke="${OL}" stroke-width="5"/>`;
  if (F.botoes) for (let i = 0; i < 3; i++) body += `<circle cx="0" cy="${f(shY + 40 + i * 42)}" r="5" fill="#f4f1ea" stroke="${OL}" stroke-width="3"/>`;
  if (F.colar) { let c = ''; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.0875); c += `<circle cx="${f(Math.cos(a) * sw * 0.42)}" cy="${f(shY + 4 + Math.sin(a) * 30)}" r="5.5" fill="${['#c0392b', '#f4f1ea', '#1d1411'][i % 3]}" stroke="${OL}" stroke-width="2"/>`; } body += c; }
  // ---- braços
  const A = { a: 10, e: 6, mao: 'punho', ...(p.armL || {}) }, B = { a: 10, e: 6, mao: 'punho', ...(p.armR || {}) };
  const shL = P(-sw * 0.8, shY + 14), shR = P(sw * 0.8, shY + 14);
  const bl = braco(F, shL, A.a, A.e, -1, A.mao, F.baixo === 'vestido' ? 0.3 : 0.55);
  const br = braco(F, shR, B.a, B.e, 1, B.mao, F.baixo === 'vestido' ? 0.3 : 0.55);
  const tras = p.bracosTras;   // braços atrás do tronco (ex.: mãos nas costas)
  // ---- cabeça
  const hcx = 0, hcy = -H + r + bob;
  const headT = p.headTilt || 0;
  const clip = nid('o');
  const ex = r * 0.37, ey = hcy + r * 0.04, rx = r * 0.29 * (F.olhos || 1), ry = r * 0.35 * (F.olhos || 1), tx = (p.turn || 0) * r * 0.26;
  const blink = clamp(p.blink || 0);
  p._clip = clip;
  let head = `<clipPath id="${clip}L"><ellipse cx="${f(hcx - ex + tx)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry * (1 - blink * 0.94))}"/></clipPath><clipPath id="${clip}R"><ellipse cx="${f(hcx + ex + tx)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry * (1 - blink * 0.94))}"/></clipPath>`;
  head += cabeloTras(F, hcx, hcy, r, p.turn || 0, t);
  head += rosto(F, hcx, hcy, r, p);
  head += tubo([P(0, hcy + r * 0.8), P(0, shY + 4)], r * 0.34, F.pele, 6);
  const ch = nid('h');
  head += circ(hcx, hcy, r, F.pele) + `<clipPath id="${ch}"><circle cx="${f(hcx)}" cy="${f(hcy)}" r="${f(r)}"/></clipPath><g clip-path="url(#${ch})"><circle cx="${f(hcx + r * 0.42)}" cy="${f(hcy + r * 0.1)}" r="${f(r)}" fill="none" stroke="${F.peleS}" stroke-width="${f(r * 0.25)}" opacity=".35"/></g>` + circ(hcx, hcy, r, 'none');
  head += feicoes(F, hcx, hcy, r, p);
  head += cabeloFrente(F, hcx, hcy, r, p.turn || 0, t);
  if (p.acessorioCabeca) head += p.acessorioCabeca(F, hcx, hcy, r);
  const headG = `<g transform="rotate(${f(headT)} 0 ${f(shY)})">${head}</g>`;
  const geo = { shY, hipY, pL: bl.pun, pR: br.pun, cabeca: P(hcx, hcy), r };
  const extraTras = p.extraTras ? p.extraTras(F, geo) : '';
  const extra = p.extra ? p.extra(F, geo) : '';
  const extraMeio = p.extraMeio ? p.extraMeio(F, geo) : '';   // objeto abraçado: entre o tronco e os braços
  const corpo = (tras ? bl.s + br.s : '') + extraTras + body + headG + extraMeio + (tras ? '' : bl.s + br.s) + extra;
  out += `<g transform="rotate(${f(p.lean || 0)} 0 0) translate(0 ${f(H * (1 - sq))}) scale(${f(1 / Math.sqrt(sq))} ${f(sq)})">${corpo}</g>`;
  return `<g transform="translate(${f(p.x || 0)} ${f(p.y || 0)}) scale(${f(s * flip)} ${f(s)})">${out}</g>`;
}
const lerpP = (a, b, k) => P(lerp(a.x, b.x, k), lerp(a.y, b.y, k));
function grafismo(sw, y0, y1) {
  // grafismo geométrico (padrão de losangos) na blusa da colega indígena
  let s = '';
  for (let row = 0; row < 3; row++) {
    const y = y0 + 40 + row * 34;
    for (let i = -3; i <= 3; i++) s += `<path d="M${f(i * 22)} ${f(y - 10)}l11 10l-11 10l-11 -10z" fill="none" stroke="#1d1411" stroke-width="4"/>`;
  }
  return `<g opacity=".85">${s}<path d="M${f(-sw)} ${f(y0 + 22)}H${f(sw)}M${f(-sw)} ${f(y0 + 140)}H${f(sw)}" stroke="#f4f1ea" stroke-width="6"/></g>`;
}

/** Bebê enrolado em manta (cena de abertura) */
export function bebe(x, y, s, { blink = 0, olhar = 0, abre = 1, mexe = 0 } = {}) {
  const r = 62;
  let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(${f(mexe * 4)})">`;
  o += forma(closedPath([P(-150, 30), P(-90, -40), P(0, -60), P(120, -20), P(170, 40), P(100, 90), P(-60, 95)], 0.9), '#f6c945');
  o += `<path d="M-120 40Q0 0 150 40" stroke="#e0ac25" stroke-width="10" fill="none"/>`;
  o += circ(-40, -40, r, '#c4865a');
  o += `<path d="M-70 -95q20 -20 40 -6" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const ey = -40;
  for (const sd of [-1, 1]) {
    const ex = -40 + sd * 24;
    if (abre < 0.3 || blink > 0.8) o += `<path d="M${ex - 12} ${ey}q12 8 24 0" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else o += elip(ex, ey, 14, 17 * abre, '#fbfaf6', 5) + `<circle cx="${ex + olhar * 5}" cy="${ey + 2}" r="7" fill="#151010"/><circle cx="${ex + olhar * 5 + 2.5}" cy="${ey - 1}" r="2.6" fill="#fff"/>`;
  }
  o += `<ellipse cx="-72" cy="-18" rx="11" ry="6" fill="#e8746a" opacity=".5"/><ellipse cx="-8" cy="-18" rx="11" ry="6" fill="#e8746a" opacity=".5"/>`;
  o += `<path d="M-50 -10q10 ${f(6 + abre * 4)} 20 0" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  o += forma(`M-150 40Q-40 20 60 30L80 70Q-40 60 -130 80z`, '#f6c945', 6.5);
  return o + '</g>';
}
