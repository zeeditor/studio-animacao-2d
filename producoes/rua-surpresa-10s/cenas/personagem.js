// Personagem: jovem brasileiro, cabelo cacheado, camiseta verde-petróleo, bermuda cáqui, tênis vermelho.
// Desenho procedural em SVG com contorno unificado por grupo e sombreamento cel (luz vinda da direita).
import { P, add, sub, mul, len, rot, polar, mix, lerp, clamp, deg, f, closedPath, openPath, limb, rng } from './util.js';
import { ikPerna } from '/lib/web/locomocao.js';

/** Medidas do rig (unidades próprias): usadas pela locomoção e pela escala do mundo */
export const RIG = { coxa: 190, canela: 182, frente: 1, altura: 920,   // altura medida em pé (bbox, cabelo incluso)
  pe: { calcanhar: P(-34, 36), ponta: P(92, 36), alturaTornozelo: 36 } };
/** juntas da última pose desenhada (para validação anatômica) */
export const JUNTAS = {};

const OL = '#2a1a16';            // cor do contorno
const OW = 5;                    // espessura do contorno
const C = {
  pele: '#b9784f', peleS: '#94593a', peleL: '#d08f63',
  cabelo: '#2b1d17', cabeloL: '#4a3328', cabeloS: '#1a110d',
  camisa: '#1f8a83', camisaS: '#14625e', camisaL: '#2fb0a6',
  bermuda: '#c9a46a', bermudaS: '#9d7c48',
  meia: '#f4f1ea', tenis: '#e2453a', tenisS: '#b02e27', sola: '#f7f3ea', solaS: '#d6cfc0',
  bolsa: '#e8b730', bolsaS: '#b98a18', alca: '#3b3b46',
  olho: '#fbfaf7', iris: '#5a3a22', boca: '#6e2121', lingua: '#d6646a', dente: '#ffffff',
};
const LUZ = { x: 13, y: -9 };     // deslocamento do lado iluminado (sombra fica oposta)

let uid = 0;
const id = p => `${p}${uid++}`;

/** Forma com sombreamento cel: sombra = forma − forma deslocada para a luz */
function shaded(d, base, shadow, { light = LUZ, hi = null, extra = '' } = {}) {
  const c = id('c');
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><path d="${d}" fill="${shadow}"/>` +
    `<path d="${d}" fill="${base}" transform="translate(${light.x} ${light.y})"/>` +
    (hi ? `<path d="${d}" fill="${hi}" opacity=".55" transform="translate(${light.x * 2.2} ${light.y * 2.2}) scale(1)" style="mix-blend-mode:screen"/>` : '') +
    extra + `</g>`;
}
/** Grupo com contorno unificado: primeiro todos os contornos, depois os preenchimentos */
function group(shapes, ow = OW) {
  let o = '', fl = '';
  for (const s of shapes) {
    o += `<path d="${s.d}" fill="${OL}" stroke="${OL}" stroke-width="${ow * 2}" stroke-linejoin="round"/>`;
    fl += s.shade === false ? `<path d="${s.d}" fill="${s.fill}"/>` : shaded(s.d, s.fill, s.shadow || s.fill, { light: s.light || LUZ, extra: s.extra || '' });
  }
  return o + fl;
}
const line = (pts, w = 3.5, col = OL, op = 1) => `<path d="${openPath(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

// ---------------- MÃOS ----------------
// pose de mão: curl[4] (0 reto … 1 fechado), spread, thumbAng, thumbCurl
export const MAOS = {
  relax: { curl: [0.5, 0.56, 0.6, 0.66], spread: 0.05, thumbAng: 0.25, thumbCurl: 0.45 },
  aberta: { curl: [0.05, 0.03, 0.06, 0.1], spread: 1, thumbAng: 1.05, thumbCurl: 0.05 },
  aponta: { curl: [0, 0.95, 1, 1], spread: 0.1, thumbAng: 0.45, thumbCurl: 0.75 },
  polegar: { curl: [0.95, 1, 1, 1], spread: 0.05, thumbAng: 2.1, thumbCurl: 0 },
  punho: { curl: [1, 1, 1, 1], spread: 0, thumbAng: 0.5, thumbCurl: 0.85 },
  peito: { curl: [0.15, 0.12, 0.15, 0.2], spread: 0.3, thumbAng: 0.6, thumbCurl: 0.1 },
};
export function mixHand(a, b, k) {
  const A = MAOS[a] || a, B = MAOS[b] || b;
  return { curl: A.curl.map((c, i) => lerp(c, B.curl[i], k)), spread: lerp(A.spread, B.spread, k), thumbAng: lerp(A.thumbAng, B.thumbAng, k), thumbCurl: lerp(A.thumbCurl, B.thumbCurl, k) };
}
/** Mão em coordenadas locais: punho na origem, direção +x; side=+1 polegar em -y */
function hand(h, side = 1, skin = C.pele, skinS = C.peleS, sc = 0.9) {
  const R = 7.6 * sc, segs = [];
  const fingers = [ // base (x,y) relativa ao punho e comprimentos
    { b: P(36, -12), l: [22, 18] }, { b: P(39, -3), l: [24, 20] }, { b: P(37, 6), l: [22, 18] }, { b: P(32, 14), l: [18, 15] },
  ];
  fingers.forEach((F, i) => {
    const sp = (i - 1.2) * 0.2 * h.spread;
    const c = h.curl[i];
    const a1 = sp + c * deg(85), a2 = a1 + c * deg(105);
    const p0 = P(F.b.x * sc, F.b.y * sc * side);
    const p1 = add(p0, rot(P(F.l[0] * sc, 0), a1 * side));
    const p2 = add(p1, rot(P(F.l[1] * sc, 0), a2 * side));
    segs.push({ pts: [p0, p1, p2], r: i === 3 ? R * 0.85 : R });
  });
  const tb = P(12 * sc, -12 * sc * side);
  const ta = -h.thumbAng * side;
  const t1 = add(tb, rot(P(20 * sc, 0), ta));
  const t2 = add(t1, rot(P(17 * sc, 0), ta - h.thumbCurl * deg(70) * side));
  const thumb = { pts: [tb, t1, t2], r: R * 1.05 };
  const palm = `M${f(-4 * sc)} ${f(-14 * sc)}C${f(18 * sc)} ${f(-20 * sc)} ${f(36 * sc)} ${f(-18 * sc)} ${f(40 * sc)} ${f(-8 * sc)}` +
    `C${f(44 * sc)} ${f(4 * sc)} ${f(40 * sc)} ${f(18 * sc)} ${f(30 * sc)} ${f(20 * sc)}C${f(16 * sc)} ${f(22 * sc)} ${f(2 * sc)} ${f(16 * sc)} ${f(-4 * sc)} ${f(12 * sc)}Z`;
  const palmD = side < 0 ? palm.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => `${x} ${f(-parseFloat(y))}`) : palm;
  const pl = s => s.pts.map((p, i) => (i ? 'L' : 'M') + f(p.x) + ' ' + f(p.y)).join('');
  const all = [...segs, thumb];
  let o = `<path d="${palmD}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  for (const s of all) o += `<path d="${pl(s)}" fill="none" stroke="${OL}" stroke-width="${s.r * 2 + OW * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  o += shaded(palmD, skin, skinS);
  // dedos de trás para frente (mindinho primeiro) com leve separação de sombra entre eles
  for (const s of [...segs].reverse()) {
    o += `<path d="${pl(s)}" fill="none" stroke="${skinS}" stroke-width="${s.r * 2 + 2.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `<path d="${pl(s)}" fill="none" stroke="${skin}" stroke-width="${s.r * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  o += `<path d="${pl(thumb)}" fill="none" stroke="${skin}" stroke-width="${thumb.r * 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // unhas sutis
  for (const s of [...segs, thumb]) { const e = s.pts[2], d = sub(s.pts[2], s.pts[1]); const u = mul(d, 1 / (len(d) || 1));
    o += `<path d="M${f(e.x - u.x * 6 - u.y * 3)} ${f(e.y - u.y * 6 + u.x * 3)}L${f(e.x - u.x * 1)} ${f(e.y - u.y * 1)}" stroke="${C.peleL}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`; }
  return o;
}

// ---------------- TÊNIS ----------------
function shoe(dark = false) {
  const up = closedPath([P(-30, -10), P(-38, 8), P(-36, 22), P(20, 24), P(86, 24), P(100, 14), P(96, 2), P(70, -6), P(40, -16), P(14, -22), P(-14, -18)], 0.8);
  const sole = `M-37 14 L-36 31 Q-30 36 -18 36 L 88 36 Q102 35 103 20 Q 98 26 86 25 L -34 25 Z`;
  const toe = `M 76 -2 Q 98 2 101 16 L 86 24 Q 80 10 70 6 Z`;
  const t = dark ? C.tenisS : C.tenis;
  let o = `<path d="${up}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  o += `<path d="${sole}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  o += shaded(up, t, dark ? '#8c231e' : C.tenisS);
  o += `<path d="${toe}" fill="${dark ? C.solaS : C.sola}" opacity=".95"/>`;
  o += shaded(sole, dark ? C.solaS : C.sola, C.solaS);
  o += `<path d="M-30 30 L 96 30" stroke="${OL}" stroke-width="2.5" opacity=".35"/>`;
  o += line([P(-24, 10), P(10, 6), P(40, 12), P(64, 16)], 6, dark ? C.solaS : C.sola);           // faixa lateral
  o += line([P(-24, 10), P(10, 6), P(40, 12), P(64, 16)], 1.5, OL, .4);
  for (const k of [0, 1, 2]) o += line([P(22 + k * 12, -16 + k * 3.2), P(30 + k * 12, -6 + k * 3)], 3.2, '#fff');
  o += `<path d="M-31 -9 Q -24 -26 -10 -18" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  return o;
}

// ---------------- CABELO (Paper.js: união de cachos) ----------------
const cachosBase = (() => {
  const r = rng(7), arr = [];
  // topo volumoso (cachos maiores)
  for (let i = 0; i < 22; i++) {
    const a = deg(203 + (i / 21) * 134) + (r() - .5) * .07;
    arr.push({ a, x: Math.cos(a) * 92, y: Math.sin(a) * 100 - 16, r: 24 + r() * 9, w: 1 });
  }
  // laterais rentes ao crânio (degradê com cachos curtos)
  for (let i = 0; i < 7; i++) { const a = deg(160 + i * 7); arr.push({ a, x: Math.cos(a) * 90, y: Math.sin(a) * 96 - 16, r: 15 + r() * 3, w: .4 }); }
  for (let i = 0; i < 4; i++) { const a = deg(338 + i * 6); arr.push({ a, x: Math.cos(a) * 88, y: Math.sin(a) * 96 - 16, r: 14 + r() * 3, w: .4 }); }
  for (let i = 0; i < 8; i++) { const a = deg(205 + i * 18); arr.push({ a, x: Math.cos(a) * 58, y: Math.sin(a) * 64 - 24, r: 42, w: .6 }); }
  return arr;
})();
let paperOK = false;
function hairPath(turn, dx, dy) {
  if (!paperOK) { paper.setup(new paper.Size(10, 10)); paperOK = true; }
  paper.project.activeLayer.removeChildren();
  let u = null;
  for (const c of cachosBase) {
    const side = Math.cos(c.a);                       // -1 trás … +1 frente
    // em 3/4 (turn 0) o volume desloca-se para trás (esquerda) e a franja recua
    const sx = lerp(side < 0 ? 1.08 : 0.82, 1, turn), ox = lerp(-12, 0, turn);
    const lag = c.w;
    const circ = new paper.Path.Circle(new paper.Point(c.x * sx + ox + dx * lag, c.y + dy * lag), c.r);
    u = u ? (() => { const n = u.unite(circ); u.remove(); circ.remove(); return n; })() : circ;
  }
  // linha do cabelo: remove a região do rosto (elipse) e da nuca; depois devolve cachos de franja
  const fxh = lerp(30, 0, turn);
  const rosto = new paper.Path.Ellipse(new paper.Rectangle(new paper.Point(fxh - lerp(70, 84, turn), -66), new paper.Size(lerp(150, 168, turn), 204)));
  // abaixo da linha das têmporas o cabelo acompanha o crânio (sem "capacete")
  const abaixo = new paper.Path.Rectangle(new paper.Point(-220, -24), new paper.Size(440, 320));
  const cranio = new paper.Path.Ellipse(new paper.Rectangle(new paper.Point(lerp(-106, -102, turn), -124), new paper.Size(lerp(212, 204, turn), 220)));
  const corte = abaixo.subtract(cranio); abaixo.remove(); cranio.remove();
  const nuca = new paper.Path.Rectangle(new paper.Point(-220, lerp(14, -6, turn)), new paper.Size(440, 300));
  let res = u.subtract(rosto); u.remove(); rosto.remove();
  let r1 = res.subtract(corte); res.remove(); corte.remove();
  let res2 = r1.subtract(nuca); r1.remove(); nuca.remove();
  const r = rng(3);
  for (let i = 0; i < 6; i++) {                 // franja: cachos que caem sobre a testa
    const x = fxh + lerp(-58, -66, turn) + i * lerp(22, 26, turn) + (r() - .5) * 6, y = -70 + Math.sin(i * 1.7) * 4 + dy * .8;
    const c = new paper.Path.Circle(new paper.Point(x + dx * .9, y), 15 + r() * 5);
    const n = res2.unite(c); res2.remove(); c.remove(); res2 = n;
  }
  const d = res2.pathData; res2.remove();
  return d;
}

// ---------------- CABEÇA ----------------
const HEAD_34 = [P(0, -104), P(48, -98), P(80, -74), P(95, -38), P(98, -2), P(96, 30), P(84, 62), P(62, 88), P(26, 102), P(-20, 96), P(-58, 80), P(-80, 56), P(-92, 20), P(-94, -18), P(-84, -62), P(-50, -94)];
const HEAD_FR = [P(0, -104), P(45, -98), P(78, -74), P(91, -38), P(92, -2), P(88, 30), P(76, 62), P(48, 88), P(0, 101), P(-48, 88), P(-76, 62), P(-88, 30), P(-92, -2), P(-91, -38), P(-78, -74), P(-45, -98)];

function mouthShape(m, w0) {
  // m: {w (largura rel.), o (abertura 0..1), s (sorriso -1..1), r (arredondado 0..1)}
  const w = w0 * m.w * (1 - m.r * 0.45), o = m.o * 36, s = m.s * 8;
  const L = P(-w / 2, -s), R = P(w / 2, -s * 0.9);
  const topY = -o * 0.32 - m.r * 3, botY = o * 0.85 + 2;
  const up = `M${f(L.x)} ${f(L.y)}C${f(L.x * 0.5)} ${f(topY - 4 - m.r * 2)} ${f(R.x * 0.5)} ${f(topY - 4 - m.r * 2)} ${f(R.x)} ${f(R.y)}`;
  const dn = `C${f(R.x * 0.6)} ${f(botY + s * 0.4)} ${f(L.x * 0.6)} ${f(botY + s * 0.4)} ${f(L.x)} ${f(L.y)}Z`;
  return { d: up + dn, L, R, topY, botY, w, o };
}

export function cabeca(pz) {
  const t = clamp(pz.headTurn, -0.4, 1), tc = clamp(t, 0, 1);
  const pts = HEAD_34.map((p, i) => mix(t < 0 ? P(p.x * (1 - t * 0.25), p.y) : p, HEAD_FR[i], tc));
  const head = closedPath(pts, 0.95);
  const fx = lerp(34, 0, tc) - (t < 0 ? t * 20 : 0);          // linha central do rosto
  const fc = pz.face;
  let s = '';
  // cabelo de trás (sombra da massa)
  const hd = hairPath(tc, pz.hair.dx, pz.hair.dy);
  s += `<path d="${hd}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}" stroke-linejoin="round"/>`;
  // orelha próxima (lado esquerdo da tela)
  const ex = lerp(-70, -90, tc), ey = 6;
  const ear = closedPath([P(ex + 4, ey - 26), P(ex - 14, ey - 22), P(ex - 18, ey + 2), P(ex - 8, ey + 24), P(ex + 6, ey + 22)], 1);
  const ears = [{ d: ear, fill: C.pele, shadow: C.peleS }];
  if (tc > 0.55) { const e2 = closedPath([P(-ex - 4, ey - 26), P(-ex + 14, ey - 22), P(-ex + 18, ey + 2), P(-ex + 8, ey + 24), P(-ex - 6, ey + 22)], 1); ears.push({ d: e2, fill: C.pele, shadow: C.peleS }); }
  s += group([...ears, { d: head, fill: C.pele, shadow: C.peleS, light: P(18, -10) }]);
  s += line([P(ex - 2, ey - 12), P(ex - 9, ey - 2), P(ex - 4, ey + 12)], 3, OL, .7);
  // laterais em degradê (cabelo raspado) — mancha sutil acima da orelha
  { const ch = id('ch'); s += `<clipPath id="${ch}"><path d="${head}"/></clipPath><path clip-path="url(#${ch})" d="${closedPath([P(ex + 10, -62), P(ex - 22, -40), P(ex - 22, -10), P(ex + 12, -16), P(ex + 24, -44)], 1)}" fill="${C.cabelo}" opacity=".3"/>`; }
  // bochecha / blush
  s += `<ellipse cx="${f(fx + lerp(52, 52, tc))}" cy="44" rx="16" ry="9" fill="#d9695a" opacity=".22"/>`;
  if (tc > .4) s += `<ellipse cx="${f(fx - 52)}" cy="44" rx="16" ry="9" fill="#d9695a" opacity="${f(.22 * (tc - .4) / .6)}"/>`;

  // olhos
  const open = fc.open * (1 - fc.blink);
  const eyes = [
    { cx: fx - lerp(34, 38, tc), sc: lerp(1.0, 1, tc), side: -1 },
    { cx: fx + lerp(30, 38, tc), sc: lerp(0.84, 1, tc), side: 1 },
  ];
  let sobr = '';
  for (const e of eyes) {
    const rx = 16.5 * e.sc * (1 + (fc.open - 1) * .25), ry = 21 * Math.max(open, 0.06) * (e.side > 0 ? lerp(.94, 1, tc) : 1);
    const cy = -4, c = id('e');
    const gx = fc.gaze.x * 7 * e.sc, gy = fc.gaze.y * 8;
    if (open > 0.12) {
      s += `<clipPath id="${c}"><ellipse cx="${f(e.cx)}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;
      s += `<ellipse cx="${f(e.cx)}" cy="${cy}" rx="${f(rx)}" ry="${f(ry)}" fill="${C.olho}" stroke="${OL}" stroke-width="4"/>`;
      s += `<g clip-path="url(#${c})"><circle cx="${f(e.cx + gx)}" cy="${f(cy + gy + 2)}" r="${f(11.5 * e.sc)}" fill="${C.iris}"/>` +
        `<circle cx="${f(e.cx + gx)}" cy="${f(cy + gy + 2)}" r="${f(6.4 * e.sc * fc.pupil)}" fill="#160d08"/>` +
        `<circle cx="${f(e.cx + gx + 4)}" cy="${f(cy + gy - 3)}" r="${f(3.6 * e.sc)}" fill="#fff"/>` +
        `<circle cx="${f(e.cx + gx - 3.5)}" cy="${f(cy + gy + 6)}" r="${f(1.7 * e.sc)}" fill="#fff" opacity=".8"/>` +
        `<ellipse cx="${f(e.cx)}" cy="${f(cy - ry * 0.95)}" rx="${f(rx * 1.3)}" ry="${f(ry * 0.32)}" fill="${C.peleS}" opacity=".25"/></g>`;
      // pálpebra superior (traço grosso = cílios)
      s += `<path d="M${f(e.cx - rx - 2)} ${f(cy - 1)}Q${f(e.cx)} ${f(cy - ry * 1.32)} ${f(e.cx + rx + 3)} ${f(cy - 3)}" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/>`;
    } else {
      // olho fechado: arco
      s += `<path d="M${f(e.cx - rx)} ${f(cy + 2)}Q${f(e.cx)} ${f(cy + 9)} ${f(e.cx + rx)} ${f(cy + 1)}" fill="none" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>`;
    }
    // sobrancelha
    const br = e.side < 0 ? fc.browL : fc.browR, ang = fc.browAng * (e.side < 0 ? 1 : -1);
    const by = -36 - br * 11;
    const b0 = P(e.cx - 17 * e.sc, by + 4 + ang * 6), b1 = P(e.cx, by - 4 - br * 3), b2 = P(e.cx + 18 * e.sc, by + 2 - ang * 6);
    sobr += `<path d="${openPath([b0, b1, b2])}" fill="none" stroke="${C.cabelo}" stroke-width="${f(9.5 * e.sc)}" stroke-linecap="round"/>`;
  }
  // nariz
  const nx = fx + lerp(14, 0, tc);
  s += `<path d="M${f(nx - 2)} 10 Q ${f(nx + lerp(14, 8, tc))} 26 ${f(nx + lerp(4, 9, tc))} 34 Q ${f(nx - 4)} 38 ${f(nx - 12)} 33" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M${f(nx - 12)} 33 Q ${f(nx - 4)} 26 ${f(nx - 2)} 14" fill="none" stroke="${C.peleS}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
  // boca
  const m = mouthShape(fc.mouth, 46 * lerp(.86, 1, tc));
  const mx = fx + lerp(6, 0, tc), my = 62;
  const mc = id('m');
  s += `<g transform="translate(${f(mx)} ${my})">`;
  if (m.o > 2.5) {
    s += `<clipPath id="${mc}"><path d="${m.d}"/></clipPath>`;
    s += `<path d="${m.d}" fill="${C.boca}" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/>`;
    s += `<g clip-path="url(#${mc})"><rect x="${f(-m.w)}" y="${f(m.topY - 12)}" width="${f(m.w * 2)}" height="${f(9 + m.o * 0.12)}" fill="${C.dente}"/>` +
      `<ellipse cx="0" cy="${f(m.botY + 2)}" rx="${f(m.w * 0.36)}" ry="${f(6 + m.o * 0.18)}" fill="${C.lingua}"/></g>`;
  } else {
    s += `<path d="M${f(m.L.x)} ${f(m.L.y)}Q0 ${f(fc.mouth.s * 7 + 3)} ${f(m.R.x)} ${f(m.R.y)}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  s += `<path d="M${f(m.L.x - 2)} ${f(m.L.y - 3)}q -3 3 0 6" fill="none" stroke="${OL}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`;
  s += `<path d="M${f(-8)} ${f(m.botY + 12)}q 8 4 16 0" fill="none" stroke="${C.peleS}" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`;
  s += `</g>`;
  // cabelo da frente (cachos) com volume e brilho
  const c2 = id('h');
  s += `<clipPath id="${c2}"><path d="${hd}"/></clipPath><path d="${hd}" fill="${C.cabelo}"/>`;
  s += `<g clip-path="url(#${c2})"><ellipse cx="${f(lerp(30, 20, tc))}" cy="-92" rx="70" ry="34" fill="${C.cabeloL}" opacity=".7"/>` +
    `<path d="${hd}" fill="none" stroke="${C.cabeloS}" stroke-width="16" opacity=".5" transform="translate(-6 8)"/>`;
  const r = rng(11);
  for (let i = 0; i < 16; i++) {           // anéis de cachos
    const a = deg(190 + r() * 160), rr = 40 + r() * 55;
    const x = Math.cos(a) * rr * 1.05 + lerp(-10, 0, tc) + pz.hair.dx * .6, y = Math.sin(a) * rr - 16 + pz.hair.dy * .6;
    s += `<path d="M${f(x - 12)} ${f(y + 3)}q 8 -16 19 -4 q 5 9 -6 12" fill="none" stroke="${C.cabeloS}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
    if (r() > .55) s += `<path d="M${f(x - 4)} ${f(y - 6)}q 5 -4 10 0" fill="none" stroke="#7a5a48" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
  }
  s += `</g>`;
  return s + sobr;
}

// ---------------- CORPO ----------------
export function personagem(pz) {
  const H = pz.hip, lean = pz.lean, t = clamp(pz.turn, 0, 1);
  const up = rot(P(0, -1), lean), rt = rot(P(1, 0), lean);
  const at = (x, y) => add(H, add(mul(rt, x), mul(up, y)));      // coords locais do tronco (y para cima)
  const sq = pz.squash;
  const N = at(lerp(6, 0, t), 252 * sq);                           // base do pescoço
  const shN = at(lerp(-30, -76, t), 228 * sq), shF = at(lerp(40, 74, t), lerp(232, 226, t) * sq);
  let out = '';

  // ---- braços ----
  const arm = (sh, a, dark) => {
    const L1 = 142, L2 = 128;
    const e = add(sh, rot(P(0, L1), -(a.sh + lean)));
    const w = add(e, rot(P(0, L2), -(a.sh + a.el + lean)));
    const dirF = Math.atan2(w.y - e.y, w.x - e.x);
    const skin = dark ? C.peleS : C.pele, skinS = dark ? '#7d4930' : C.peleS;
    const shirt = dark ? C.camisaS : C.camisa, shirtS = dark ? '#0f4d49' : C.camisaS;
    const upper = limb(sh, 22, e, 17, .14), fore = limb(e, 17, w, 12.5, .18);
    const slEnd = mix(sh, e, .58 + (a.sleeve || 0) * .05);
    const sleeve = limb(add(sh, rot(P(0, 2), -(a.sh + lean))), 30, slEnd, 26, .05);
    let s = group([{ d: upper, fill: skin, shadow: skinS }, { d: fore, fill: skin, shadow: skinS }]);
    s += `<path d="M${f(e.x - 6)} ${f(e.y)}q 6 3 10 0" stroke="${skinS}" stroke-width="3" fill="none" opacity=".7"/>`;
    s += group([{ d: sleeve, fill: shirt, shadow: shirtS }]);
    // dobra da manga
    const sd = sub(slEnd, sh), sn = mul(P(-sd.y, sd.x), 1 / len(sd));
    s += line([add(slEnd, mul(sn, 24)), add(mix(sh, slEnd, .8), mul(sn, 4)), add(slEnd, mul(sn, -22))], 3, OL, .45);
    // relógio no pulso próximo
    if (!dark) { const wr = mix(e, w, .86); s += `<g transform="translate(${f(wr.x)} ${f(wr.y)}) rotate(${f(dirF * 180 / Math.PI)})"><rect x="-6" y="-15" width="12" height="30" rx="4" fill="#2d2d38" stroke="${OL}" stroke-width="3"/><rect x="-4" y="-7" width="8" height="14" rx="2" fill="#9fd3c7"/></g>`; }
    s += `<g transform="translate(${f(w.x)} ${f(w.y)}) rotate(${f(dirF * 180 / Math.PI + (a.wrist || 0) * 57.3)})">${hand(a.hand, a.thumbSide ?? 1, skin, skinS)}</g>`;
    return s;
  };

  // ---- pernas ----
  const legGeo = (hipJ, foot, dark, nome) => {
    // IK anatômica: o joelho dobra para a FRENTE do personagem (sentido da caminhada)
    const ik = ikPerna(hipJ, foot.ankle, RIG.coxa, RIG.canela, RIG.frente);
    const ank = ik.tornozelo;
    // de frente para a câmera o joelho aponta para o espectador: o desvio lateral encurta (escorço)
    const dHA = sub(ank, hipJ), uHA = mul(dHA, 1 / Math.max(len(dHA), 1e-3));
    const vk = sub(ik.joelho, hipJ), proj = vk.x * uHA.x + vk.y * uHA.y;
    const naReta = add(hipJ, mul(uHA, proj));
    const knee = add(naReta, mul(sub(ik.joelho, naReta), 1 - 0.55 * t));
    JUNTAS[nome] = { quadril: hipJ, joelho: knee, tornozelo: ank };
    const shin = limb(knee, 22, ank, 14.5, .22, 1);
    const kneeExt = add(knee, mul(sub(knee, hipJ), 0.1));
    const thigh = limb(hipJ, 37, kneeExt, 31, .06);
    const pants = dark ? C.bermudaS : C.bermuda, pantsS = dark ? '#7d6034' : C.bermudaS;
    const skin = dark ? C.peleS : C.pele, skinS = dark ? '#7d4930' : C.peleS;
    let s = group([{ d: shin, fill: skin, shadow: skinS }]);
    // meia
    const sk = mix(knee, ank, .84);
    s += `<path d="${limb(sk, 15.5, ank, 15.5, 0)}" fill="${dark ? '#d8d2c6' : C.meia}" stroke="${OL}" stroke-width="3.5"/>`;
    // pé aponta para a frente; quando o corpo vira para a câmera, o pé gira junto (escorço do tênis)
    s += `<g transform="translate(${f(ank.x)} ${f(ank.y)}) rotate(${f(foot.ang * 57.3)}) scale(${f(1 - 0.38 * t)} 1)">${shoe(dark)}</g>`;
    s += group([{ d: thigh, fill: pants, shadow: pantsS }]);
    // barra dobrada + costura
    const kd = sub(kneeExt, hipJ), kn = mul(P(-kd.y, kd.x), 1 / len(kd));
    const hb = add(kneeExt, mul(kd, -0.06));
    s += line([add(hb, mul(kn, 31)), add(hb, mul(kn, -31))], 3.5, OL, .55);
    s += line([add(mix(hipJ, kneeExt, .3), mul(kn, 6)), add(mix(hipJ, kneeExt, .7), mul(kn, 14))], 2.5, OL, .3);
    return s;
  };
  const hipN = at(lerp(-8, -30, t * .4), -6), hipF = at(lerp(16, 30, t * .4), -2);
  JUNTAS.quadris = { N: hipN, F: hipF };

  // ordem: braço distante, perna distante, perna próxima, tronco, bolsa, cabeça, braço próximo
  out += arm(shF, pz.armF, true);
  out += legGeo(hipF, pz.footF, true, 'F');
  out += legGeo(hipN, pz.footN, false, 'N');

  // quadril / cós da bermuda
  const pelvis = closedPath([at(lerp(-48, -62, t), 22), at(lerp(52, 62, t), 22), at(lerp(56, 62, t), -26), at(10, -40), at(lerp(-52, -60, t), -28)], .9);
  out += group([{ d: pelvis, fill: C.bermuda, shadow: C.bermudaS }]);

  // ---- tronco (camiseta) ----
  const hem = pz.hem;  // ondulação da barra
  const tp = [
    at(lerp(-22, -12, t), 252 * sq), at(lerp(-60, -88, t), 238 * sq), at(lerp(-68, -86, t), 186 * sq), at(lerp(-60, -70, t), 96 * sq),
    at(lerp(-62, -72, t) + hem * .4, 6), at(lerp(-24, -24, t), -6 + hem), at(lerp(30, 30, t), -8 - hem * .6), at(lerp(66, 72, t) - hem * .3, 2),
    at(lerp(62, 68, t), 96 * sq), at(lerp(80, 84, t), 172 * sq), at(lerp(70, 86, t), 230 * sq), at(lerp(36, 14, t), 252 * sq),
  ];
  const torso = closedPath(tp, .85);
  let tx = `<path d="${openPath([at(lerp(10, -16, t), 246 * sq), at(lerp(20, 0, t), 226 * sq), at(lerp(32, 16, t), 247 * sq)])}" fill="${C.camisaS}" stroke="${OL}" stroke-width="3.5"/>`;
  // estampa (sol e ondas) que desliza com a rotação do tronco
  const ex = lerp(30, 0, t), ey = 165 * sq, es = lerp(.75, 1, t);
  const E = at(ex, ey);
  tx += `<g transform="translate(${f(E.x)} ${f(E.y)}) rotate(${f(lean * 57.3)}) scale(${f(es)} 1)" opacity=".95">` +
    `<circle cx="0" cy="-6" r="22" fill="#f2c14e" stroke="${OL}" stroke-width="3"/>` +
    `<path d="M-34 14 q 8.5 -9 17 0 t 17 0 t 17 0 t 17 0" fill="none" stroke="#f7efe0" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M-28 26 q 7 -7 14 0 t 14 0 t 14 0 t 14 0" fill="none" stroke="#f7efe0" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`;
  // dobras
  tx += line([at(lerp(-40, -60, t), 70), at(lerp(-20, -30, t), 52), at(lerp(-2, -6, t), 60)], 3, OL, .35);
  tx += line([at(lerp(30, 40, t), 40), at(lerp(48, 56, t), 26)], 3, OL, .3);
  out += group([{ d: torso, fill: C.camisa, shadow: C.camisaS, extra: tx }]);

  // alça da bolsa transversal + bolsa (balanço secundário)
  const a0 = at(lerp(-34, -66, t), 240 * sq), a1 = at(lerp(46, 52, t), 26);
  out += `<path d="${openPath([a0, at(lerp(14, -4, t), 140), a1])}" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/>`;
  out += `<path d="${openPath([a0, at(lerp(14, -4, t), 140), a1])}" fill="none" stroke="${C.alca}" stroke-width="7" stroke-linecap="round"/>`;
  const bag = add(a1, rot(P(0, 30), pz.bagSwing));
  const bagD = closedPath([add(bag, rot(P(-34, -26), pz.bagSwing)), add(bag, rot(P(34, -26), pz.bagSwing)), add(bag, rot(P(38, 24), pz.bagSwing)), add(bag, rot(P(-38, 24), pz.bagSwing))], .45);
  out += group([{ d: bagD, fill: C.bolsa, shadow: C.bolsaS }]);
  out += `<path d="M${f(add(bag, rot(P(-30, -6), pz.bagSwing)).x)} ${f(add(bag, rot(P(-30, -6), pz.bagSwing)).y)}L${f(add(bag, rot(P(32, -6), pz.bagSwing)).x)} ${f(add(bag, rot(P(32, -6), pz.bagSwing)).y)}" stroke="${OL}" stroke-width="3" opacity=".6"/>`;

  // ---- pescoço e cabeça ----
  const headC = add(N, rot(P(lerp(14, 0, t), -108), lean + pz.neck));
  const neck = limb(add(N, rot(P(0, 10), lean)), 21, add(headC, rot(P(lerp(-6, 0, t), 70), pz.headTilt)), 20, 0);
  out += group([{ d: neck, fill: C.pele, shadow: C.peleS, light: P(16, 0) }]);
  out += `<g transform="translate(${f(headC.x)} ${f(headC.y)}) rotate(${f(pz.headTilt * 57.3)}) scale(${f(pz.headScale || 1)})">${cabeca(pz)}</g>`;
  // sombra do queixo no pescoço
  out += `<path d="${openPath([add(headC, rot(P(-26, 92), pz.headTilt)), add(headC, rot(P(-2, 104), pz.headTilt)), add(headC, rot(P(18, 96), pz.headTilt))])}" fill="none" stroke="${C.peleS}" stroke-width="10" stroke-linecap="round" opacity=".55"/>`;

  out += arm(shN, pz.armN, false);
  return out;
}
