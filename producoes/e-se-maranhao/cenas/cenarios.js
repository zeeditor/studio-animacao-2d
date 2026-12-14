// Elementos de cenário — autorados em CENTÍMETROS do mundo (chão y = 0, y negativo = para cima).
// Medidas humanas seguem REF de lib/web/escala.js (porta 210 cm, casa térrea 300–400 cm, sobrado 600–750 cm…).
import { P, f, lerp, clamp, rad, OL, cel, forma, tubo, circ, elip, g, tr, poli, suave, uid, rng, wob } from './util.js';

const OW = 2.2;
export const txt = (x, y, s, size, cor = '#fff', { anchor = 'middle', font = 'Anton', peso = 400, stroke = null, sw = 0, ls = 0, op = 1, extra = '' } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-weight="${peso}" font-size="${f(size)}" text-anchor="${anchor}" fill="${cor}" letter-spacing="${ls}" opacity="${op}"` +
  (stroke ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` : '') + ` ${extra}>${s}</text>`;

// ---------------------------------------------------------------- CÉU, LUZ, ATMOSFERA
export function gradV(cores, x, y, w, h, extra = '') {
  const id = uid('gv');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cores.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` +
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="url(#${id})" ${extra}/>`;
}
export function brilhoRadial(x, y, r, cor, op = 1) {
  const id = uid('gr');
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${cor}" stop-opacity="${op}"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient></defs><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})"/>`;
}
export function sol(x, y, r, t, { raios = true, cor = '#FFD84D' } = {}) {
  let s = brilhoRadial(x, y, r * 3.2, '#FFE9A0', 0.75);
  if (raios) for (let i = 0; i < 14; i++) {
    const a = rad(i * (360 / 14) + t * 8), l1 = r * 1.25, l2 = r * (1.75 + 0.12 * Math.sin(t * 3 + i));
    s += `<path d="M${f(x + Math.cos(a) * l1)} ${f(y + Math.sin(a) * l1)}L${f(x + Math.cos(a) * l2)} ${f(y + Math.sin(a) * l2)}" stroke="#FFC93A" stroke-width="${f(r * 0.16)}" stroke-linecap="round"/>`;
  }
  return s + circ(x, y, r, cor, OW * 1.2) + `<circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.35)}" fill="#FFF3B8" opacity=".7"/>`;
}
export function nuvem(x, y, s = 1, cor = '#FFFFFF', sombra = '#DCE6F0', ow = 0) {
  const cs = [[-60, 6, 34], [-22, -14, 44], [24, -6, 38], [60, 8, 28], [0, 14, 40]];
  let o = '', fl = '', sh = '';
  for (const [cx, cy, r] of cs) {
    if (ow) o += `<circle cx="${f(x + cx * s)}" cy="${f(y + cy * s)}" r="${f(r * s)}" fill="${OL}" stroke="${OL}" stroke-width="${ow * 2}"/>`;
    sh += `<circle cx="${f(x + cx * s)}" cy="${f(y + cy * s + 6 * s)}" r="${f(r * s)}" fill="${sombra}"/>`;
    fl += `<circle cx="${f(x + cx * s)}" cy="${f(y + cy * s)}" r="${f(r * s)}" fill="${cor}"/>`;
  }
  return o + sh + fl;
}
/** Ondas de calor (linhas onduladas que sobem). */
export function calor(x, y, w, h, t, cor = '#FFB347', op = 0.5) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const xx = x + (i / 4 - 0.5) * w, k = ((t * 0.6 + i * 0.23) % 1), yy = y - k * h;
    let d = `M${f(xx)} ${f(yy)}`;
    for (let j = 1; j <= 6; j++) d += `Q${f(xx + (j % 2 ? 8 : -8))} ${f(yy - j * 9 + 4.5)} ${f(xx)} ${f(yy - j * 9)}`;
    s += `<path d="${d}" fill="none" stroke="${cor}" stroke-width="3" stroke-linecap="round" opacity="${f(op * Math.sin(Math.PI * k))}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- ARQUITETURA
/** Porta com arco (largura 95, altura 210 por padrão). */
export function porta(x, y, w = 95, h = 210, cor = '#2F6E8E', aro = '#F3EDE0') {
  const d = `M${f(x - w / 2)} ${f(y)}V${f(y - h + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w / 2)} ${f(y - h + w / 2)}V${f(y)}Z`;
  let s = forma(`M${f(x - w / 2 - 9)} ${f(y)}V${f(y - h + w / 2)}A${f(w / 2 + 9)} ${f(w / 2 + 9)} 0 0 1 ${f(x + w / 2 + 9)} ${f(y - h + w / 2)}V${f(y)}Z`, aro, OW);
  s += cel(d, cor, shade(cor, -0.25), { lx: -6, ly: -4, ow: OW });
  s += `<path d="M${f(x)} ${f(y)}V${f(y - h + 10)}" stroke="${OL}" stroke-width="1.6"/>`;
  for (const sx of [-1, 1]) s += `<rect x="${f(x + sx * w * 0.25 - w * 0.13)}" y="${f(y - h * 0.62)}" width="${f(w * 0.26)}" height="${f(h * 0.4)}" rx="3" fill="none" stroke="${shade(cor, -0.35)}" stroke-width="2"/>`;
  return s + circ(x + w * 0.12, y - h * 0.45, 3.2, '#E8C15A', 1.2);
}
/** Janela com sacada de ferro (peitoril a 105 cm do piso do andar). */
export function janelaSacada(x, yPiso, w = 90, h = 150, cor = '#2F6E8E', aro = '#F3EDE0', sacada = true) {
  const y0 = yPiso - 30, y1 = y0 - h;
  let s = forma(`M${f(x - w / 2 - 8)} ${f(y0)}V${f(y1 + w / 2)}A${f(w / 2 + 8)} ${f(w / 2 + 8)} 0 0 1 ${f(x + w / 2 + 8)} ${f(y1 + w / 2)}V${f(y0)}Z`, aro, OW);
  s += cel(`M${f(x - w / 2)} ${f(y0)}V${f(y1 + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w / 2)} ${f(y1 + w / 2)}V${f(y0)}Z`, cor, shade(cor, -0.25), { lx: -5, ly: -4, ow: OW });
  s += `<path d="M${f(x)} ${f(y0)}V${f(y1 + 6)}M${f(x - w / 2)} ${f(y1 + w / 2)}H${f(x + w / 2)}" stroke="${OL}" stroke-width="1.6"/>`;
  if (sacada) {
    const sy = yPiso - 105 + 30; // gradil a ~1 m
    s += forma(`M${f(x - w / 2 - 22)} ${f(y0 + 2)}H${f(x + w / 2 + 22)}V${f(y0 + 12)}H${f(x - w / 2 - 22)}Z`, '#E9E1D0', OW);
    let gr = '';
    for (let i = 0; i <= 10; i++) { const xx = x - w / 2 - 18 + i * (w + 36) / 10; gr += `M${f(xx)} ${f(y0 + 2)}V${f(sy)}`; }
    s += `<path d="${gr}M${f(x - w / 2 - 20)} ${f(sy)}H${f(x + w / 2 + 20)}" stroke="#2A2A33" stroke-width="2.6" fill="none"/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="${f(x - w / 2 + i * w / 4)}" cy="${f((sy + y0) / 2)}" r="7" fill="none" stroke="#2A2A33" stroke-width="2"/>`;
  }
  return s;
}
/** Padrão de azulejos (São Luís) — retorna id do pattern. */
export function azulejos(cor = '#2D5DA8', fundo = '#F4F1EA', tam = 22) {
  const id = uid('az');
  const t = tam, h = t / 2;
  return { id, def: `<defs><pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse"><rect width="${t}" height="${t}" fill="${fundo}"/>` +
    `<path d="M${h} 2L${t - 2} ${h}L${h} ${t - 2}L2 ${h}Z" fill="${cor}"/><circle cx="${h}" cy="${h}" r="${t * 0.14}" fill="${fundo}"/>` +
    `<path d="M0 0L${t * 0.18} 0L0 ${t * 0.18}ZM${t} 0L${t * 0.82} 0L${t} ${t * 0.18}ZM0 ${t}L${t * 0.18} ${t}L0 ${t * 0.82}ZM${t} ${t}L${t * 0.82} ${t}L${t} ${t * 0.82}Z" fill="${cor}"/>` +
    `<rect width="${t}" height="${t}" fill="none" stroke="#C9C3B6" stroke-width=".8"/></pattern></defs>` };
}
/** Casarão colonial de dois pavimentos (parede 680 cm + beiral) com fachada de azulejos ou pintada. */
export function casarao(x, w, { cor = '#F2C14E', azul = true, corAz = '#2D5DA8', portas = 3, corPorta = '#2F6E8E', telhado = '#B5533C' } = {}) {
  const H = 680, x0 = x - w / 2;
  let s = '';
  const az = azulejos(corAz);
  s += az.def;
  const parede = `M${f(x0)} 0V${-H}H${f(x0 + w)}V0Z`;
  s += forma(parede, azul ? `url(#${az.id})` : cor, OW);
  if (!azul) s += `<rect x="${f(x0)}" y="${-H}" width="${f(w)}" height="${H}" fill="url(#textura)" opacity=".25"/>`;
  // faixa entre pavimentos, cunhais e cimalha
  s += forma(`M${f(x0 - 8)} -330H${f(x0 + w + 8)}V-312H${f(x0 - 8)}Z`, '#F3EDE0', OW);
  s += forma(`M${f(x0 - 14)} ${-H}H${f(x0 + w + 14)}V${-H + 22}H${f(x0 - 14)}Z`, '#F3EDE0', OW);
  s += forma(`M${f(x0 - 30)} ${-H - 2}L${f(x0 + 10)} ${-H - 70}H${f(x0 + w - 10)}L${f(x0 + w + 30)} ${-H - 2}Z`, telhado, OW);
  for (let i = 0; i < 12; i++) s += `<path d="M${f(x0 + 10 + i * (w - 20) / 11)} ${-H - 68}V${-H - 4}" stroke="${shade(telhado, -0.25)}" stroke-width="2"/>`;
  s += forma(`M${f(x0)} 0V${-H}H${f(x0 + 14)}V0Z`, '#F3EDE0', OW) + forma(`M${f(x0 + w - 14)} 0V${-H}H${f(x0 + w)}V0Z`, '#F3EDE0', OW);
  // portas no térreo e janelas com sacada no sobrado
  for (let i = 0; i < portas; i++) {
    const xx = x0 + (i + 0.5) * w / portas;
    s += porta(xx, 0, 95, 210 + 40, corPorta);
    s += janelaSacada(xx, -320, 90, 170, corPorta);
  }
  s += forma(`M${f(x0 - 6)} 0V-18H${f(x0 + w + 6)}V0Z`, '#9C9387', OW);   // embasamento
  return s;
}
/** Casa térrea simples (parede 300 cm). */
export function casaSimples(x, w, { cor = '#E9A96B', telhado = '#A8483A', h = 300, reboco = false, porta: comPorta = true, janela = true, varal = false } = {}) {
  const x0 = x - w / 2;
  let s = cel(`M${f(x0)} 0V${-h}H${f(x0 + w)}V0Z`, cor, shade(cor, -0.18), { lx: -10, ly: 0, ow: OW });
  if (reboco) for (const [a, b, c] of [[0.15, -0.55, 40], [0.7, -0.3, 55], [0.45, -0.8, 30]]) s += `<path d="M${f(x0 + a * w)} ${f(b * h)}h${c}l-8 14h${-c + 14}z" fill="#B88B67" opacity=".7"/>`;
  s += `<rect x="${f(x0)}" y="${-h}" width="${f(w)}" height="${h}" fill="url(#textura)"/>` + `<path d="M${f(x0)} -16H${f(x0 + w)}" stroke="${shade(cor, -0.3)}" stroke-width="10" opacity=".35"/>`;
  const tel = `M${f(x0 - 25)} ${-h + 4}L${f(x)} ${-h - 110}L${f(x0 + w + 25)} ${-h + 4}Z`, ct = uid('tl');
  s += cel(tel, telhado, shade(telhado, -0.2), { lx: 18, ly: 0, ow: OW });
  let telhas = '';
  for (let i = 1; i < 6; i++) { const yy = -h - 110 + i * 22, k = i * 22 / 114, xa = x - (w / 2 + 25) * k, xb = x + (w / 2 + 25) * k;
    telhas += `M${f(xa)} ${yy}`; for (let xx = xa; xx < xb - 10; xx += 22) telhas += `q11 7 22 0`; }
  s += `<clipPath id="${ct}"><path d="${tel}"/></clipPath><path d="${telhas}" clip-path="url(#${ct})" fill="none" stroke="${shade(telhado, -0.35)}" stroke-width="2.2" opacity=".7"/>`;
  s += `<path d="M${f(x0 - 25)} ${-h + 4}H${f(x0 + w + 25)}" stroke="${OL}" stroke-width="3"/>` + `<rect x="${f(x0)}" y="${-h + 4}" width="${f(w)}" height="14" fill="#1c1720" opacity=".18"/>`;
  if (comPorta) s += forma(`M${f(x0 + w * 0.22 - 45)} 0V-210H${f(x0 + w * 0.22 + 45)}V0Z`, shade(cor, -0.45), OW) + circ(x0 + w * 0.22 + 28, -105, 3, '#E8C15A', 1);
  if (janela) { const jx = x0 + w * 0.68; s += forma(`M${f(jx - 50)} -105V-215H${f(jx + 50)}V-105Z`, '#5E7F95', OW) + `<path d="M${f(jx)} -105V-215M${f(jx - 50)} -160H${f(jx + 50)}" stroke="${OL}" stroke-width="2"/>`; }
  return s;
}
/** Palafita (casa de madeira sobre estacas). */
export function palafita(x, w, h = 280, cor = '#8C6A4A', t = 0) {
  const x0 = x - w / 2;
  let s = '';
  for (let i = 0; i < 5; i++) s += forma(`M${f(x0 + 10 + i * (w - 20) / 4 - 5)} 0V-140H${f(x0 + 10 + i * (w - 20) / 4 + 5)}V0Z`, '#5D4532', 1.6);
  s += cel(`M${f(x0)} -140V${-140 - h}H${f(x0 + w)}V-140Z`, cor, shade(cor, -0.2), { lx: -8, ly: 0, ow: OW });
  for (let i = 1; i < 8; i++) s += `<path d="M${f(x0 + i * w / 8)} -140V${-140 - h}" stroke="${shade(cor, -0.3)}" stroke-width="2"/>`;
  s += forma(`M${f(x0 - 20)} ${-140 - h + 4}L${f(x0 + w + 20)} ${-140 - h - 30}L${f(x0 + w + 20)} ${-140 - h + 10}L${f(x0 - 20)} ${-140 - h + 30}Z`, '#8E9AA6', OW);
  s += forma(`M${f(x + 10)} -140V-330H${f(x + 80)}V-140Z`, '#3B2B20', 1.6);
  return s;
}
/** Prédio alto envidraçado (luxo). */
export function predio(x, w, h, t = 0, { cor = '#5C7FA6', vidro = '#A9D3F0', noite = false, luz = 0.6, seed = 3 } = {}) {
  const x0 = x - w / 2, r = rng(seed);
  let s = cel(`M${f(x0)} 0V${-h}H${f(x0 + w)}V0Z`, cor, shade(cor, -0.2), { lx: -14, ly: 0, ow: OW });
  const cols = Math.max(2, Math.round(w / 55)), rows = Math.round(h / 300);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    let on = noite ? r() < luz : true; const vira = r();
    if (noite && vira < 0.1 && Math.sin(t * 0.9 + i * 3 + j * 5) > 0.3) on = !on;
    const c = noite ? (on ? '#FFD97A' : '#2B3550') : vidro;
    s += `<rect x="${f(x0 + 12 + j * (w - 24) / cols)}" y="${f(-h + 30 + i * 300)}" width="${f((w - 24) / cols - 12)}" height="200" fill="${c}" opacity="${noite && on ? 0.95 : 1}"/>`;
    if (!noite) s += `<path d="M${f(x0 + 16 + j * (w - 24) / cols)} ${f(-h + 40 + i * 300)}l40 0l-40 60z" fill="#FFFFFF" opacity=".35"/>`;
  }
  return s;
}
export function poste(x, h = 950, aceso = false) {
  let s = tubo([P(x, 0), P(x, -h), P(x + 60, -h - 10)], 12, '#59616B', OW);
  s += forma(`M${f(x + 46)} ${-h - 6}H${f(x + 92)}L${f(x + 84)} ${-h + 10}H${f(x + 54)}Z`, '#3B4149', OW);
  if (aceso) s += brilhoRadial(x + 69, -h + 14, 160, '#FFE3A0', 0.7) + elip(x + 69, -h + 11, 16, 5, '#FFF1C4', 0);
  return s;
}
/** Placa de rua / sinalização (texto Anton). */
export function placa(x, y, texto, { w = 240, h = 70, cor = '#2F7D4F', txtCor = '#FFFFFF', haste = true, tam = 38 } = {}) {
  let s = '';
  if (haste) s += tubo([P(x, 0), P(x, y)], 8, '#6B7079', OW);
  s += forma(`M${f(x - w / 2)} ${f(y - h)}H${f(x + w / 2)}V${f(y)}H${f(x - w / 2)}Z`, cor, OW);
  s += `<rect x="${f(x - w / 2 + 6)}" y="${f(y - h + 6)}" width="${f(w - 12)}" height="${f(h - 12)}" fill="none" stroke="${txtCor}" stroke-width="2.5" rx="3" opacity=".85"/>`;
  return s + txt(x, y - h / 2 + tam * 0.36, texto, tam, txtCor);
}

// ---------------------------------------------------------------- NATUREZA
export function palmeira(x, h = 700, t = 0, { cor = '#2F8F4E', tronco = '#9A7650', seed = 1, coco = true } = {}) {
  const curva = 40 * Math.sin(seed);
  const top = P(x + curva, -h);
  let s = tubo([P(x, 0), P(x + curva * 0.3, -h * 0.4), P(x + curva * 0.8, -h * 0.8), top], 26, tronco, OW);
  for (let i = 1; i < 12; i++) { const k = i / 12; s += `<path d="M${f(x + curva * k * k - 12)} ${f(-h * k)}l24 -4" stroke="${shade(tronco, -0.3)}" stroke-width="2.4"/>`; }
  const sway = wob(t, seed, 4);
  for (let i = 0; i < 7; i++) {
    const a = rad(-180 + i * 30 + sway + (i === 3 ? 0 : 0)), L = 210 + (i % 2) * 40;
    const tip = P(top.x + Math.cos(a) * L, top.y + Math.sin(a) * L * 0.55 + L * 0.35);
    const mid = P(top.x + Math.cos(a) * L * 0.55, top.y + Math.sin(a) * L * 0.55 - 40);
    const n = P(-(tip.y - top.y), tip.x - top.x); const nl = Math.hypot(n.x, n.y) || 1;
    const k = 26 / nl;
    s += forma(`M${f(top.x)} ${f(top.y)}Q${f(mid.x + n.x * k)} ${f(mid.y + n.y * k)} ${f(tip.x)} ${f(tip.y)}Q${f(mid.x - n.x * k * 0.2)} ${f(mid.y - n.y * k * 0.2)} ${f(top.x)} ${f(top.y)}Z`, i % 2 ? cor : shade(cor, 0.12), OW);
  }
  if (coco) for (const [dx, dy] of [[-14, 10], [12, 14], [0, 24]]) s += circ(top.x + dx, top.y + dy, 13, '#7A5634', OW);
  return s;
}
export function arbusto(x, s = 1, cor = '#3E9B57') {
  return nuvemOL([[-40, -20, 34], [0, -40, 42], [42, -22, 32], [0, -10, 40]].map(([a, b, r]) => [x + a * s, b * s, r * s]), cor);
}
export function nuvemOL(cs, cor) {
  let o = '', fl = '', hi = '';
  for (const [x, y, r] of cs) { o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${OL}" stroke="${OL}" stroke-width="${OW * 2}"/>`; fl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cor}"/>`;
    hi += `<circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.45)}" fill="${shade(cor, 0.15)}"/>`; }
  return o + fl + hi;
}
/** Mar com ondas animadas (de y0 até y0+h). */
export function mar(x0, w, y0, h, t, { cor = '#2C8FC9', claro = '#5BB8E6', espuma = '#F4FBFF' } = {}) {
  let s = gradV([[0, claro], [1, cor]], x0, y0, w, h);
  for (let i = 0; i < 5; i++) {
    const yy = y0 + 14 + i * h / 5, off = (t * (30 + i * 8) + i * 40) % 120;
    let d = `M${f(x0 - 120 + off)} ${f(yy)}`;
    for (let x = x0 - 120 + off; x < x0 + w + 120; x += 60) d += `q15 -9 30 0t30 0`;
    s += `<path d="${d}" fill="none" stroke="${espuma}" stroke-width="${2 + i * 0.6}" opacity="${0.35 + i * 0.1}" stroke-linecap="round"/>`;
  }
  return s;
}
/** Duna branca (morro suave). */
export function duna(x, w, h, cor = '#FBF6EA', sombra = '#E3D9C3') {
  const d = `M${f(x - w / 2)} 0C${f(x - w * 0.2)} ${f(-h * 1.05)} ${f(x + w * 0.15)} ${f(-h * 1.05)} ${f(x + w / 2)} 0Z`;
  return cel(d, cor, sombra, { lx: -w * 0.08, ly: 0, ow: OW }) + `<path d="M${f(x - w * 0.18)} ${f(-h * 0.55)}q${f(w * 0.1)} ${f(-h * 0.12)} ${f(w * 0.22)} ${f(-h * 0.04)}" fill="none" stroke="${sombra}" stroke-width="4" stroke-linecap="round"/>`;
}
export function lagoa(x, y, w, h, t, cor = '#3FC1C9', claro = '#8FE3E0') {
  const id = uid('lg');
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${cor}"/></linearGradient></defs>`;
  s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(h / 2)}" fill="url(#${id})" stroke="${OL}" stroke-width="${OW}"/>`;
  for (let i = 0; i < 3; i++) { const k = ((t * 0.35 + i / 3) % 1); s += `<ellipse cx="${f(x + (i - 1) * w * 0.18)}" cy="${f(y + (i - 1) * h * 0.1)}" rx="${f(w * 0.12 * (0.5 + k))}" ry="${f(h * 0.08 * (0.5 + k))}" fill="none" stroke="#E8FFFD" stroke-width="2.5" opacity="${f(0.7 * (1 - k))}"/>`; }
  return s;
}

// ---------------------------------------------------------------- OBJETOS
export function bandeirinhas(x0, x1, y, t, n = 14, cores = ['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0', '#F08BB0']) {
  let s = `<path d="M${f(x0)} ${f(y)}Q${f((x0 + x1) / 2)} ${f(y + 60)} ${f(x1)} ${f(y)}" fill="none" stroke="#5B4B3E" stroke-width="2"/>`;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, x = lerp(x0, x1, k), yy = y + 60 * 2 * k * (1 - k) * 2 * 0.5 + 60 * (1 - Math.pow(2 * k - 1, 2)) * 0.5;
    const sw = Math.sin(t * 4 + i) * 6;
    s += forma(`M${f(x - 14)} ${f(yy)}L${f(x + 14)} ${f(yy)}L${f(x + sw * 0.5)} ${f(yy + 34)}Z`, cores[i % cores.length], 1.6);
  }
  return s;
}
/** Boi de Bumba-meu-boi (com brincante por baixo; pernas do brincante animadas). */
export function boi(t, { danca = 1 } = {}) {
  const b = Math.sin(t * 7) * 6 * danca, rot = Math.sin(t * 3.5) * 6 * danca;
  let s = '';
  // pernas do brincante
  for (const sd of [-1, 1]) { const lift = Math.max(0, Math.sin(t * 7 + (sd > 0 ? Math.PI : 0))) * 10 * danca;
    s += tubo([P(sd * 18, -70), P(sd * 20, -6 - lift)], 11, '#2B2B33', OW) + elip(sd * 22, -4 - lift, 11, 6, '#1E1E25', OW); }
  let c = '';
  // saia (veludo bordado) com franja
  const saia = `M-110 -150Q0 -175 110 -150L125 -62Q0 -48 -125 -62Z`;
  c += cel(saia, '#7C2A86', '#5E1E66', { ow: OW });
  for (let i = 0; i < 12; i++) c += `<path d="M${f(-118 + i * 21.5)} -60l3 16" stroke="#F4C430" stroke-width="4" stroke-linecap="round"/>`;
  // corpo bordado
  const corpo = `M-120 -150C-120 -235 120 -235 120 -150Q0 -132 -120 -150Z`;
  c += cel(corpo, '#1B1B2E', '#0F0F1C', { ow: OW });
  const r = rng(11);
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI, rr = r() * 100; const x = Math.cos(a) * rr, y = -152 - Math.sin(a) * rr * 0.62;
    c += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5 + r() * 2.5)}" fill="${['#F4C430', '#E2463C', '#2FA35A', '#EDEDED', '#2D7FD0'][i % 5]}" opacity="${f(0.75 + 0.25 * Math.sin(t * 9 + i))}"/>`; }
  c += `<path d="M-60 -205Q0 -170 60 -205" fill="none" stroke="#F4C430" stroke-width="4"/>` + `<path d="M0 -215l7 15 16 1-12 10 4 16-15-9-15 9 4-16-12-10 16-1z" fill="#F4C430" stroke="${OL}" stroke-width="1.5"/>`;
  // cabeça do boi
  let h = '';
  h += forma(`M-34 -40Q-10 -66 0 -66Q10 -66 34 -40`, 'none', 0);
  h += tubo([P(-26, -48), P(-54, -70), P(-50, -88)], 9, '#F3EDE0', OW) + tubo([P(26, -48), P(54, -70), P(50, -88)], 9, '#F3EDE0', OW);
  h += cel(`M-34 -50Q-38 -10 -22 12Q0 24 22 12Q38 -10 34 -50Q0 -66 -34 -50Z`, '#1B1B2E', '#0F0F1C', { ow: OW });
  h += elip(0, 8, 20, 12, '#D98BA0', OW) + circ(-7, 8, 3, OL, 0) + circ(7, 8, 3, OL, 0);
  h += elip(-15, -24, 8, 9, '#fff', OW) + elip(15, -24, 8, 9, '#fff', OW) + circ(-14, -22, 4, OL, 0) + circ(16, -22, 4, OL, 0);
  h += `<path d="M-12 -50l12 -10 12 10-12 6z" fill="#F4C430" stroke="${OL}" stroke-width="1.5"/>`;
  for (let i = 0; i < 6; i++) h += `<path d="M${-30 + i * 12} -54q${Math.sin(t * 6 + i) * 6} 30 ${Math.sin(t * 5 + i) * 4} 60" stroke="${['#E2463C', '#F4C430', '#2FA35A', '#2D7FD0', '#F08BB0', '#fff'][i]}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  c += g(`translate(130 -165) rotate(${f(-10 + rot)})`, h);
  // rabo
  c += `<path d="M-118 -170q-30 ${f(-10 + Math.sin(t * 6) * 15)} -36 30" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  s += g(`translate(0 ${f(-Math.abs(b))}) rotate(${f(rot * 0.4)} 0 -120)`, c);
  return s;
}
export function prato(x, y, s = 1) {
  return g(tr(x, y, s), elip(0, 0, 120, 34, '#F4F1EA', OW) + elip(0, -2, 92, 24, '#E8E3D8', 1.2));
}
/** Arroz de cuxá: arroz com o molho verde de vinagreira (cuxá) por cima. */
export function arrozCuxa(x, y, s = 1) {
  let o = nuvemOL([[-40, -10, 22], [-12, -18, 26], [18, -14, 24], [40, -6, 18], [0, -4, 26]], '#F8F4E6');
  const r = rng(5);
  for (let i = 0; i < 30; i++) o += `<ellipse cx="${f(-45 + r() * 90)}" cy="${f(-30 + r() * 26)}" rx="3" ry="1.6" fill="#E4DCC6" transform="rotate(${f(r() * 180)} ${f(-45 + r() * 90)} ${f(-30 + r() * 26)})"/>`;
  o += forma(`M-34 -26Q-10 -44 18 -34Q38 -26 30 -12Q0 -2 -30 -12Q-42 -18 -34 -26Z`, '#4E8A3A', 1.6);
  for (let i = 0; i < 10; i++) o += circ(-24 + r() * 46, -30 + r() * 16, 2.4, '#7DB356', 0);
  return g(tr(x, y, s), o);
}
export function peixeFrito(x, y, s = 1, ang = 0) {
  let o = forma(`M-70 0Q-40 -34 20 -26Q60 -18 70 0Q60 18 20 26Q-40 34 -70 0Z`, '#D98B2B', OW);
  o += forma(`M-70 0L-104 -26Q-96 0 -104 26Z`, '#C77A22', OW);
  for (let i = 0; i < 4; i++) o += `<path d="M${-30 + i * 18} -18q8 18 0 36" stroke="#A85E1A" stroke-width="2.5" fill="none"/>`;
  o += circ(46, -6, 6, '#fff', 1.4) + circ(47, -6, 3, OL, 0) + `<path d="M62 8q-8 4 -14 0" stroke="${OL}" stroke-width="2" fill="none"/>`;
  o += elip(-10, -14, 26, 5, '#F2C068', 0, 'opacity=".7"');
  return g(tr(x, y, s, ang), o);
}
export function vapor(x, y, t, n = 3, op = 0.6) {
  let s = '';
  for (let i = 0; i < n; i++) { const k = (t * 0.5 + i / n) % 1, xx = x + (i - (n - 1) / 2) * 26 + Math.sin(t * 2 + i) * 6;
    s += `<path d="M${f(xx)} ${f(y - k * 70)}q10 -12 0 -24t0 -24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${f(op * Math.sin(Math.PI * k))}"/>`; }
  return s;
}
/** Paredão de som de festa de reggae (radiola). */
export function radiola(x, w, h, t, batida = 0) {
  let s = cel(`M${f(x - w / 2)} 0V${f(-h)}H${f(x + w / 2)}V0Z`, '#2B2B36', '#1D1D26', { ow: OW });
  const cols = 3, rows = 4, cw = w / cols, ch = (h - 40) / rows;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const cx = x - w / 2 + (j + 0.5) * cw, cy = -h + 30 + (i + 0.5) * ch, rr = Math.min(cw, ch) * 0.38 * (1 + batida * 0.08);
    s += circ(cx, cy, rr, '#4A4A5A', OW) + circ(cx, cy, rr * 0.55, '#15151C', 1.4) + circ(cx, cy, rr * 0.18, '#7A7A8E', 0);
  }
  const luz = ['#E2463C', '#F4C430', '#2FA35A'];
  for (let i = 0; i < 9; i++) s += `<rect x="${f(x - w / 2 + 10 + i * (w - 20) / 9)}" y="${f(-h + 8)}" width="${f((w - 20) / 9 - 6)}" height="14" rx="3" fill="${luz[i % 3]}" opacity="${f(0.45 + 0.55 * Math.max(0, Math.sin(t * 8 + i)))}"/>`;
  return s;
}
export function notaMusical(x, y, s = 1, cor = '#F4C430') {
  return g(tr(x, y, s), forma(`M0 0V-46L26 -54V-8`, 'none', 0) + `<path d="M0 0V-46L26 -54V-8" fill="none" stroke="${OL}" stroke-width="10" stroke-linejoin="round"/><path d="M0 0V-46L26 -54V-8" fill="none" stroke="${cor}" stroke-width="5" stroke-linejoin="round"/>` + elip(-8, 0, 11, 8, cor, OW) + elip(18, -8, 11, 8, cor, OW));
}
export function moeda(x, y, r = 14, ang = 0) {
  const sx = Math.abs(Math.cos(ang)) * 0.9 + 0.1;
  return g(`translate(${f(x)} ${f(y)}) scale(${sx.toFixed(3)} 1)`, circ(0, 0, r, '#F4C430', OW) + circ(0, 0, r * 0.7, 'none', 1.4) + txt(0, r * 0.42, '$', r * 1.1, '#B88A12'));
}
export function carteira(x, y, abre = 0, s = 1) {
  let o = forma(`M-50 -30H50V34H-50Z`, '#6B4428', OW) + forma(`M-50 -30H50L50 ${f(-30 - abre * 30)}H-50Z`, '#835634', OW);
  o += forma(`M10 -6H54V20H10Z`, '#835634', OW) + circ(22, 7, 4, '#E8C15A', 1.2);
  return g(tr(x, y, s), o);
}
export function papelCV(x, y, s = 1, ang = 0) {
  let o = forma(`M-36 -48H36V48H-36Z`, '#FFFFFF', OW) + txt(0, -28, 'CURRÍCULO', 11, '#33507C', { font: 'Inter', peso: 800 });
  for (let i = 0; i < 6; i++) o += `<path d="M-26 ${-12 + i * 10}H${i % 2 ? 14 : 26}" stroke="#B9C3D1" stroke-width="3"/>`;
  return g(tr(x, y, s, ang), o);
}
export function canoa(x, y, w = 360, cor = '#A35B32') {
  return forma(`M${f(x - w / 2)} ${f(y - 30)}Q${f(x)} ${f(y + 50)} ${f(x + w / 2)} ${f(y - 30)}Q${f(x)} ${f(y - 10)} ${f(x - w / 2)} ${f(y - 30)}Z`, cor, OW) +
    `<path d="M${f(x - w / 2 + 30)} ${f(y - 20)}Q${f(x)} ${f(y + 18)} ${f(x + w / 2 - 30)} ${f(y - 20)}" fill="none" stroke="${shade(cor, -0.3)}" stroke-width="3"/>`;
}
export function mandioca(x, s = 1, t = 0, seed = 1) {
  let o = tubo([P(0, 0), P(0, -70)], 4, '#7B5A3A', 1.4);
  for (let i = 0; i < 7; i++) { const a = rad(-90 + (i - 3) * 30 + wob(t, seed + i, 5)), L = 50;
    const tip = P(Math.cos(a) * L, -70 + Math.sin(a) * L);
    o += forma(`M0 -70Q${f(tip.x * 0.5 - 8)} ${f(-70 + (tip.y + 70) * 0.5)} ${f(tip.x)} ${f(tip.y)}Q${f(tip.x * 0.5 + 8)} ${f(-70 + (tip.y + 70) * 0.5)} 0 -70Z`, i % 2 ? '#3E9B57' : '#4FB168', 1.2); }
  return g(tr(x, 0, s), o);
}
/** Mapa do Brasil (contorno aproximado) com o Maranhão destacado. Coordenadas lon/lat → cm. */
const BR = [[-69.9, 1.1], [-67.5, 2.0], [-66.9, 1.2], [-64.0, 1.9], [-63.4, 3.9], [-60.7, 5.2], [-60.0, 5.2], [-59.6, 4.0], [-58.0, 1.9], [-56.0, 2.0], [-54.0, 2.3], [-52.0, 3.6], [-51.3, 4.2], [-50.0, 1.8], [-49.9, 0.0], [-48.5, -0.8], [-47.0, -0.7], [-44.5, -2.3], [-42.0, -2.8], [-39.0, -3.0], [-37.0, -4.8], [-35.3, -5.3], [-34.8, -7.2], [-35.2, -9.0], [-37.0, -11.0], [-38.6, -13.0], [-39.0, -16.0], [-39.6, -19.5], [-41.0, -22.0], [-43.2, -23.0], [-46.0, -24.0], [-48.5, -26.0], [-48.6, -28.5], [-50.2, -30.5], [-51.5, -32.0], [-53.4, -33.7], [-53.5, -32.0], [-55.7, -30.8], [-57.6, -30.2], [-56.0, -28.0], [-54.6, -26.0], [-54.3, -24.0], [-55.6, -22.6], [-57.8, -22.1], [-58.0, -20.0], [-57.5, -18.0], [-58.4, -16.3], [-60.2, -15.0], [-60.5, -13.5], [-62.0, -13.0], [-65.0, -11.5], [-65.4, -10.0], [-68.0, -10.8], [-70.5, -11.0], [-70.6, -9.5], [-73.0, -9.0], [-73.9, -7.4], [-72.8, -5.2], [-70.0, -4.2], [-69.4, -1.2]];
const MA = [[-46.1, -1.0], [-45.0, -1.4], [-44.4, -2.4], [-43.5, -2.4], [-42.2, -2.7], [-41.8, -2.9], [-42.5, -3.8], [-42.9, -5.0], [-43.4, -6.2], [-44.8, -7.6], [-45.5, -8.7], [-45.9, -10.2], [-46.6, -9.6], [-46.9, -8.0], [-47.5, -7.0], [-47.5, -6.0], [-48.3, -5.3], [-48.0, -4.5], [-47.2, -3.4], [-46.6, -2.3]];
export const geo = (lon, lat, k = 10) => P((lon + 54) * k, -(lat + 14) * k);
export const SAO_LUIS = [-44.3, -2.53];
export function mapaBrasil(k, { corBR = '#7CC68A', corMA = '#F4C430', destaque = 1, outros = 0, t = 0, corBorda = OL } = {}) {
  const br = suave(BR.map(([a, b]) => geo(a, b, k)), true, 0.6), ma = suave(MA.map(([a, b]) => geo(a, b, k)), true, 0.6);
  let s = `<path d="${br}" fill="${OL}" transform="translate(${f(k * 0.6)} ${f(k * 0.8)})" opacity=".25"/>`;
  s += cel(br, corBR, shade(corBR, -0.15), { lx: -k * 0.5, ly: -k * 0.4, ow: OW * k / 6 });
  // divisas estaduais sugeridas (linhas suaves e genéricas)
  if (outros) for (const l of [[[-60, -10], [-50, -9.5]], [[-50, -9.5], [-46, -13]], [[-56, -16], [-50, -18]], [[-50, -18], [-44, -20]], [[-54, -4], [-52, -10]], [[-40, -9], [-42, -14]], [[-52, -22], [-48, -24]]])
    s += `<path d="M${f(geo(...l[0], k).x)} ${f(geo(...l[0], k).y)}L${f(geo(...l[1], k).x)} ${f(geo(...l[1], k).y)}" stroke="${shade(corBR, -0.3)}" stroke-width="${f(k * 0.18)}" stroke-dasharray="${f(k * 0.6)} ${f(k * 0.4)}" opacity="${outros}"/>`;
  s += `<g opacity="${destaque}">` + cel(ma, corMA, shade(corMA, -0.18), { lx: -k * 0.3, ly: -k * 0.3, ow: OW * k / 6 }) + `</g>`;
  return s;
}
export function pin(x, y, s = 1, cor = '#E2463C') {
  return g(tr(x, y, s), `<ellipse cx="0" cy="2" rx="12" ry="4" fill="${OL}" opacity=".3"/>` + forma(`M0 0C-10 -18 -26 -30 -26 -48A26 26 0 1 1 26 -48C26 -30 10 -18 0 0Z`, cor, OW) + circ(0, -48, 10, '#fff', OW));
}
/** Navio (nau) com bandeira opcional. */
export function nau(x, y, t, bandeira = 'fr', s = 1) {
  const bal = Math.sin(t * 1.6) * 3;
  let o = forma(`M-210 -40H200L170 40H-180Z`, '#7A4E2E', OW) + `<path d="M-200 -14H188" stroke="#5E3B22" stroke-width="4"/>`;
  for (let i = 0; i < 5; i++) o += circ(-120 + i * 60, -18, 7, '#3B2A1E', 1.4);
  o += forma(`M-210 -40L-236 -90H-150L-150 -40Z`, '#8A5A35', OW);
  for (const mx of [-60, 60]) {
    o += tubo([P(mx, -40), P(mx, -330)], 8, '#5E3B22', OW);
    o += forma(`M${mx - 95} -300Q${mx} ${-280 + bal * 4} ${mx + 95} -300L${mx + 105} -150Q${mx} ${-120 + bal * 5} ${mx - 105} -150Z`, '#F3EDE0', OW);
  }
  o += g(`translate(60 -330)`, bandeiraHist(bandeira, t, 0.7));
  return g(`translate(${f(x)} ${f(y)}) rotate(${f(bal * 0.6)}) scale(${s})`, o);
}
/** Bandeiras históricas simplificadas: 'fr' (branca com lírios dourados), 'pt' (branca com escudo). */
export function bandeiraHist(tipo, t, s = 1) {
  const w1 = Math.sin(t * 5) * 8, w2 = Math.sin(t * 5 + 1.5) * 8;
  const d = `M0 0Q50 ${f(w1)} 100 0Q150 ${f(-w2)} 180 ${f(w2 * 0.6)}V110Q150 ${f(110 - w2)} 100 110Q50 ${f(110 + w1)} 0 110Z`;
  let o = tubo([P(0, -8), P(0, 260)], 7, '#5E3B22', OW) + forma(d, '#F7F4EC', OW);
  if (tipo === 'fr') for (const [x, y] of [[50, 34], [130, 34], [90, 78]]) o += g(tr(x, y + Math.sin(t * 5 + x) * 3, 1), `<path d="M0 -18C-6 -8 -6 0 0 8C6 0 6 -8 0 -18ZM-4 2C-16 -4 -20 6 -12 10M4 2C16 -4 20 6 12 10M-10 10H10" fill="#E3B23C" stroke="${OL}" stroke-width="1.6"/>`);
  else o += forma(`M70 24H110V66Q90 86 70 66Z`, '#C8302A', 1.8) + forma(`M76 30H104V64Q90 76 76 64Z`, '#F7F4EC', 1.4) + [[90, 38], [82, 50], [98, 50], [90, 62], [90, 50]].map(([x, y]) => `<rect x="${x - 3.5}" y="${y - 4.5}" width="7" height="9" fill="#2D4FA0"/>`).join('');
  return g(`scale(${s})`, o);
}

// ---------------------------------------------------------------- HUD diegético (estilo das referências)
export function etiqueta(x, y, texto, { tam = 30, cor = '#1C1A2A', txtCor = '#FFFFFF', borda = '#8C93A8', icone = null } = {}) {
  const w = texto.length * tam * 0.5 + tam * (icone ? 1.6 : 1.1), h = tam * 1.5;
  let s = `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.3)}" fill="${cor}" stroke="${OL}" stroke-width="3"/>`;
  s += `<rect x="${f(x - w / 2 + 4)}" y="${f(y - h + 4)}" width="${f(w - 8)}" height="${f(h - 8)}" rx="${f(h * 0.25)}" fill="none" stroke="${borda}" stroke-width="2.4"/>`;
  if (icone) s += g(tr(x - w / 2 + tam * 0.8, y - h / 2, tam / 30), icone);
  return s + txt(x + (icone ? tam * 0.3 : 0), y - h / 2 + tam * 0.37, texto, tam, txtCor);
}
export const iconePin = `<path d="M0 12C-5 4 -11 -1 -11 -6A11 11 0 1 1 11 -6C11 -1 5 4 0 12Z" fill="#E2463C" stroke="#1c1720" stroke-width="2"/><circle cx="0" cy="-6" r="4" fill="#fff"/>`;

export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
  const m = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [m(r), m(gg), m(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
