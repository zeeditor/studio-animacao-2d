// Pintores de detalhe para enriquecer os cenários (v3): texturas de chão, vegetação de primeiro plano,
// mobiliário urbano, fauna e efeitos atmosféricos. Todos determinísticos (semente + tempo).
import { P, lerp, clamp, f, closedPath, rng } from './util.js';
import { OL, forma, circ, elip, tubo } from './personagem.js';

/** textura de chão em perspectiva: manchas, pedrinhas e riscos menores perto do horizonte (y0) */
export function texturaChao(x0, x1, y0, y1, seed, { cor = '#000', op = 0.12, n = 90, pedras = '#8a7553', tufos = null } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const u = Math.pow(r(), 0.8), y = lerp(y0, y1, u), k = 0.3 + u * 1.2, x = lerp(x0, x1, r());
    const tipo = r();
    if (tipo < 0.45) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f((30 + r() * 70) * k)}" ry="${f((5 + r() * 9) * k)}" fill="${cor}" opacity="${f(op * (0.5 + r()))}"/>`;
    else if (tipo < 0.75) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f((5 + r() * 8) * k)}" ry="${f((3 + r() * 4) * k)}" fill="${pedras}" stroke="${OL}" stroke-width="${f(2 * k)}" opacity=".85"/>`;
    else s += `<path d="M${f(x)} ${f(y)}h${f((20 + r() * 40) * k)}" stroke="${cor}" stroke-width="${f(3 * k)}" stroke-linecap="round" opacity="${f(op * 1.4)}"/>`;
    if (tufos && r() < 0.35) s += `<path d="M${f(x - 8 * k)} ${f(y)}l${f(-4 * k)} ${f(-18 * k)}M${f(x)} ${f(y)}l${f(1 * k)} ${f(-24 * k)}M${f(x + 8 * k)} ${f(y)}l${f(6 * k)} ${f(-16 * k)}" stroke="${tufos}" stroke-width="${f(3.5 * k)}" stroke-linecap="round"/>`;
  }
  return s;
}
/** cupinzeiro (montículo de terra típico do lavrado) */
export function cupinzeiro(x, y, h, seed = 1) {
  const r = rng(seed), w = h * 0.55;
  const pts = [P(x - w, y), P(x - w * 0.75, y - h * 0.45), P(x - w * 0.35, y - h * 0.9), P(x + w * 0.05, y - h), P(x + w * 0.4, y - h * 0.72), P(x + w * 0.7, y - h * 0.4), P(x + w * 0.9, y)];
  let s = forma(closedPath(pts, 0.7), '#b0703f', Math.max(3, h * 0.04));
  s += `<path d="M${f(x + w * 0.15)} ${f(y - h * 0.95)}Q${f(x + w * 0.55)} ${f(y - h * 0.5)} ${f(x + w * 0.75)} ${f(y - 2)}L${f(x + w * 0.88)} ${f(y - 2)}Q${f(x + w * 0.65)} ${f(y - h * 0.5)} ${f(x + w * 0.3)} ${f(y - h * 0.88)}z" fill="#7d4a28" opacity=".55"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${f(x + (r() - 0.6) * w)}" cy="${f(y - h * (0.15 + r() * 0.6))}" r="${f(h * 0.035)}" fill="#6e3f22" opacity=".7"/>`;
  return s + `<ellipse cx="${f(x)}" cy="${f(y + 2)}" rx="${f(w * 1.2)}" ry="${f(h * 0.08)}" fill="#000" opacity=".15"/>`;
}
/** cerca de arame com mourões de madeira (fazendas do lavrado) */
export function cercaArame(x0, x1, y, h, passo, { cor = '#7b5a3c', ow = 4 } = {}) {
  let s = '';
  for (let k = 0; k < 3; k++) s += `<path d="M${f(x0)} ${f(y - h * (0.35 + k * 0.25))}H${f(x1)}" stroke="#5b5b5b" stroke-width="${f(Math.max(1.5, ow * 0.5))}" opacity=".8"/>`;
  for (let x = x0; x <= x1; x += passo) s += `<rect x="${f(x - h * 0.05)}" y="${f(y - h)}" width="${f(h * 0.1)}" height="${f(h)}" fill="${cor}" stroke="${OL}" stroke-width="${ow}"/>`;
  return s;
}
/** cerca de madeira (ripas) */
export function cercaRipas(x0, x1, y, h, { cor = '#c99b6a', corS = '#a77b4d', ow = 5, larg = 34, vao = 14 } = {}) {
  let s = `<rect x="${f(x0)}" y="${f(y - h * 0.78)}" width="${f(x1 - x0)}" height="${f(h * 0.1)}" fill="${corS}" stroke="${OL}" stroke-width="${ow}"/><rect x="${f(x0)}" y="${f(y - h * 0.32)}" width="${f(x1 - x0)}" height="${f(h * 0.1)}" fill="${corS}" stroke="${OL}" stroke-width="${ow}"/>`;
  for (let x = x0; x < x1; x += larg + vao) s += forma(`M${f(x)} ${f(y)}V${f(y - h * 0.9)}L${f(x + larg / 2)} ${f(y - h)}L${f(x + larg)} ${f(y - h * 0.9)}V${f(y)}z`, cor, ow);
  return s;
}
/** muro baixo com reboco e pingadeira */
export function muro(x0, x1, y, h, cor = '#efe3c8', corS = '#d4c39f', ow = 5) {
  let s = forma(`M${f(x0)} ${f(y)}V${f(y - h)}H${f(x1)}V${f(y)}z`, cor, ow);
  s += `<rect x="${f(x0 - 8)}" y="${f(y - h - 12)}" width="${f(x1 - x0 + 16)}" height="16" fill="${corS}" stroke="${OL}" stroke-width="${ow}"/>`;
  s += `<rect x="${f(x0)}" y="${f(y - h * 0.18)}" width="${f(x1 - x0)}" height="${f(h * 0.18)}" fill="${corS}" opacity=".6"/>`;
  return s;
}
/** poste de concreto com luminária e fios */
export function poste(x, y, h, { ow = 5, luz = 0, cor = '#9aa0a6' } = {}) {
  let s = forma(`M${f(x - h * 0.018)} ${f(y)}L${f(x - h * 0.012)} ${f(y - h)}H${f(x + h * 0.012)}L${f(x + h * 0.018)} ${f(y)}z`, cor, ow);
  s += `<path d="M${f(x + h * 0.004)} ${f(y)}L${f(x + h * 0.003)} ${f(y - h)}H${f(x + h * 0.012)}L${f(x + h * 0.018)} ${f(y)}z" fill="#000" opacity=".18"/>`;
  s += `<rect x="${f(x - h * 0.08)}" y="${f(y - h * 0.9)}" width="${f(h * 0.16)}" height="${f(h * 0.018)}" fill="#6b7076" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
  s += `<path d="M${f(x)} ${f(y - h * 0.8)}q${f(h * 0.1)} ${f(-h * 0.06)} ${f(h * 0.2)} ${f(-h * 0.03)}" stroke="${cor}" stroke-width="${f(h * 0.018)}" fill="none" stroke-linecap="round"/>`;
  s += forma(`M${f(x + h * 0.16)} ${f(y - h * 0.84)}h${f(h * 0.08)}l${f(-h * 0.015)} ${f(h * 0.025)}h${f(-h * 0.05)}z`, '#5b6066', ow * 0.7);
  if (luz) s += `<circle cx="${f(x + h * 0.2)}" cy="${f(y - h * 0.805)}" r="${f(h * 0.12)}" fill="#ffe7a0" opacity="${f(0.25 * luz)}"/>`;
  return s;
}
/** fios entre dois pontos (catenária) */
export function fios(a, b, n = 3, flecha = 40, cor = '#2a2a2a', w = 2.5) {
  let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${f(a.x)} ${f(a.y + i * 10)}Q${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2 + flecha + i * 8)} ${f(b.x)} ${f(b.y + i * 10)}" stroke="${cor}" stroke-width="${w}" fill="none" opacity=".75"/>`;
  return s;
}
/** banco de praça */
export function banco(x, y, s = 1, cor = '#a8683f') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` +
    `<rect x="-120" y="-60" width="16" height="60" fill="#3b3f46" stroke="${OL}" stroke-width="4"/><rect x="104" y="-60" width="16" height="60" fill="#3b3f46" stroke="${OL}" stroke-width="4"/>` +
    forma('M-140 -72H140V-56H-140z', cor, 5) + forma('M-136 -140H136V-124H-136z', cor, 5) + forma('M-136 -112H136V-96H-136z', cor, 5) +
    `<path d="M-116 -140V-72M116 -140V-72" stroke="#3b3f46" stroke-width="8"/></g>`;
}
/** lixeira */
export function lixeira(x, y, s = 1, cor = '#2f8f5b') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + forma('M-34 0L-40 -110H40L34 0z', cor, 5) + forma('M-46 -122H46V-106H-46z', '#3b3f46', 5) + `<path d="M-14 -90V-20M14 -90V-20" stroke="#000" stroke-width="4" opacity=".25"/><rect x="-6" y="-8" width="12" height="8" fill="#3b3f46"/></g>`;
}
/** vaso com planta */
export function vaso(x, y, s = 1, t = 0, seed = 1, cor = '#c0673a', folha = '#3f8f4f') {
  const r = rng(seed); let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">`;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.32 + Math.sin(t * 1.6 + i + seed) * 0.05, L = 70 + r() * 50;
    const tx = Math.cos(a) * L, ty = -40 + Math.sin(a) * L;
    o += `<path d="M0 -40Q${f(tx * 0.3 - 14)} ${f(-40 + ty * 0.6 + 40)} ${f(tx)} ${f(ty)}Q${f(tx * 0.3 + 14)} ${f(-40 + ty * 0.5 + 30)} 0 -40z" fill="${i % 2 ? folha : '#2f7340'}" stroke="${OL}" stroke-width="4"/>`;
  }
  return o + forma('M-42 -46H42L32 0H-32z', cor, 5) + `<rect x="-46" y="-56" width="92" height="14" rx="4" fill="${cor}" stroke="${OL}" stroke-width="5"/></g>`;
}
/** arbusto arredondado */
export function arbusto(x, y, w, t = 0, seed = 1, cores = ['#4f9a45', '#3f7f38', '#5fae52'], ow = 5) {
  const r = rng(seed); let s = '';
  const n = 5, sw = Math.sin(t * 1.4 + seed) * 2;
  for (let i = 0; i < n; i++) {
    const cx = x + (i / (n - 1) - 0.5) * w * 0.8 + sw, rr = w * (0.18 + r() * 0.1), cy = y - rr * (0.7 + (i % 2) * 0.4);
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rr)}" fill="${cores[i % 3]}" stroke="${OL}" stroke-width="${ow}"/>`;
  }
  for (let i = 0; i < 6; i++) s += `<circle cx="${f(x + (r() - 0.5) * w * 0.7)}" cy="${f(y - w * (0.1 + r() * 0.3))}" r="${f(w * 0.025)}" fill="#fff" opacity=".25"/>`;
  return s + `<rect x="${f(x - w * 0.5)}" y="${f(y - 2)}" width="${f(w)}" height="6" fill="${cores[1]}"/>`;
}
/** flores pequenas espalhadas */
export function flores(x0, x1, y, n, t, seed, cores = ['#f6c945', '#ffffff', '#e8613a', '#c77dff']) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), yy = y + (r() - 0.5) * 30, h = 18 + r() * 26, sw = Math.sin(t * 2 + x * 0.02) * 4, c = cores[i % cores.length];
    s += `<path d="M${f(x)} ${f(yy)}q${f(sw)} ${f(-h * 0.5)} ${f(sw)} ${f(-h)}" stroke="#4f7f35" stroke-width="3.5" fill="none"/>`;
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; s += `<circle cx="${f(x + sw + Math.cos(a) * 6)}" cy="${f(yy - h + Math.sin(a) * 6)}" r="5" fill="${c}" stroke="${OL}" stroke-width="1.5"/>`; }
    s += `<circle cx="${f(x + sw)}" cy="${f(yy - h)}" r="3.6" fill="#7a4e2c"/>`;
  }
  return s;
}
/** samambaia (folha composta pendente) */
export function samambaia(x, y, s, t, seed = 1, cor = '#2f8a4a', corS = '#1f6b37') {
  const r = rng(seed); let o = '';
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k - 2.5) * 0.42 + Math.sin(t * 1.3 + k + seed) * 0.05, L = (140 + r() * 70) * s;
    const tip = P(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.8 + L * 0.25);
    const mid = P(x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.62);
    o += `<path d="M${f(x)} ${f(y)}Q${f(mid.x)} ${f(mid.y)} ${f(tip.x)} ${f(tip.y)}" stroke="${corS}" stroke-width="${f(5 * s)}" fill="none"/>`;
    for (let j = 1; j < 9; j++) {
      const u = j / 9, px = lerp(lerp(x, mid.x, u), lerp(mid.x, tip.x, u), u), py = lerp(lerp(y, mid.y, u), lerp(mid.y, tip.y, u), u);
      const fl = (1 - u * 0.7) * 30 * s;
      o += `<ellipse cx="${f(px - fl * 0.4)}" cy="${f(py - fl * 0.15)}" rx="${f(fl * 0.5)}" ry="${f(fl * 0.2)}" fill="${(j + k) % 2 ? cor : corS}" transform="rotate(${f(a * 57 - 30)} ${f(px)} ${f(py)})"/>`;
      o += `<ellipse cx="${f(px + fl * 0.4)}" cy="${f(py - fl * 0.15)}" rx="${f(fl * 0.5)}" ry="${f(fl * 0.2)}" fill="${(j + k) % 2 ? corS : cor}" transform="rotate(${f(a * 57 + 30)} ${f(px)} ${f(py)})"/>`;
    }
  }
  return o;
}
/** folha grande de primeiro plano (tipo bananeira/costela-de-adão), pivô na base */
export function folhaGrande(x, y, L, ang, t, seed = 1, cor = '#2c7a3e', corS = '#1d5a2c', ow = 6) {
  const a = ang + Math.sin(t * 1.1 + seed) * 2.5;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">` +
    forma(`M0 0Q${f(-L * 0.32)} ${f(-L * 0.45)} 0 ${f(-L)}Q${f(L * 0.32)} ${f(-L * 0.45)} 0 0z`, cor, ow) +
    `<path d="M0 0V${f(-L * 0.95)}" stroke="${corS}" stroke-width="${f(ow * 0.9)}"/>` +
    [0.25, 0.42, 0.58, 0.74].map(u => `<path d="M0 ${f(-L * u)}l${f(-L * 0.2)} ${f(-L * 0.08)}M0 ${f(-L * u)}l${f(L * 0.2)} ${f(-L * 0.08)}" stroke="${corS}" stroke-width="${f(ow * 0.5)}"/>`).join('') + `</g>`;
}
/** bananeira */
export function bananeira(x, y, h, t, seed = 1) {
  let s = tubo([P(x, y), P(x + 4, y - h * 0.55)], h * 0.09, '#8aa04a', 5);
  for (let i = 0; i < 6; i++) s += folhaGrande(x + 4, y - h * 0.52, h * 0.55, -80 + i * 32, t, seed + i, i % 2 ? '#4f9a3e' : '#3f8432', '#2f6a27', 5);
  return s;
}
/** borboleta batendo asas ao longo de uma trajetória */
export function borboleta(x, y, s, t, cor = '#f6c945', seed = 1) {
  const bat = Math.abs(Math.sin(t * 16 + seed));
  const px = x + Math.sin(t * 0.9 + seed) * 60, py = y + Math.sin(t * 1.7 + seed * 2) * 30;
  return `<g transform="translate(${f(px)} ${f(py)}) scale(${f(s)}) rotate(${f(Math.sin(t * 2 + seed) * 15)})">` +
    `<g transform="scale(${f(0.25 + 0.75 * bat)} 1)"><path d="M0 0C-30 -40 -60 -20 -40 6C-56 24 -30 40 0 8z" fill="${cor}" stroke="${OL}" stroke-width="4"/><path d="M0 0C30 -40 60 -20 40 6C56 24 30 40 0 8z" fill="${cor}" stroke="${OL}" stroke-width="4"/></g>` +
    `<path d="M0 -10V16" stroke="${OL}" stroke-width="6" stroke-linecap="round"/></g>`;
}
/** bando de aves (silhuetas em V batendo asas) */
export function aves(t, n, x0, y0, { vel = 60, esp = 70, s = 1, seed = 1, cor = OL, larg = 1400 } = {}) {
  const r = rng(seed); let o = '';
  for (let i = 0; i < n; i++) {
    const dx = r() * esp * 3, dy = (r() - 0.5) * esp, x = ((x0 + dx + t * vel) % larg + larg) % larg - 150, y = y0 + dy + Math.sin(t * 1.5 + i) * 8;
    const w = Math.sin(t * 9 + i * 1.7) * 10 * s, a = 20 * s;
    o += `<path d="M${f(x - a)} ${f(y - w)}Q${f(x - a * 0.4)} ${f(y - 8 * s)} ${f(x)} ${f(y)}Q${f(x + a * 0.4)} ${f(y - 8 * s)} ${f(x + a)} ${f(y - w)}" stroke="${cor}" stroke-width="${f(4.5 * s)}" fill="none" stroke-linecap="round"/>`;
  }
  return o;
}
/** partículas em suspensão (poeira dourada, pólen) */
export function particulas(t, n, seed, { x0 = 0, y0 = 0, w = 1080, h = 1920, cor = '#fff6c8', op = 0.5, r0 = 2, r1 = 6, vx = 12, vy = -8 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const bx = r() * w, by = r() * h, rr = r0 + r() * (r1 - r0), ph = r() * 6.28;
    const x = x0 + ((bx + t * vx * (0.5 + r()) + Math.sin(t * 0.8 + ph) * 18) % w + w) % w;
    const y = y0 + ((by + t * vy * (0.5 + r())) % h + h) % h;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${cor}" opacity="${f(op * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + ph))))}"/>`;
  }
  return s;
}
/** feixes de luz diagonais (god rays) */
export function raios(x, y, ang, n, comp, t, { cor = '#fff8d8', op = 0.12, larg = 70, esp = 120 } = {}) {
  let s = '';
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * esp, w = larg * (0.6 + 0.4 * Math.sin(i * 2.3)), ww = w * 2.6;
    const ax = x + nx * o, ay = y + ny * o, bx = ax + dx * comp, by = ay + dy * comp;
    s += `<path d="M${f(ax - nx * w / 2)} ${f(ay - ny * w / 2)}L${f(ax + nx * w / 2)} ${f(ay + ny * w / 2)}L${f(bx + nx * ww / 2)} ${f(by + ny * ww / 2)}L${f(bx - nx * ww / 2)} ${f(by - ny * ww / 2)}z" fill="${cor}" opacity="${f(op * (0.6 + 0.4 * Math.sin(t * 1.2 + i * 1.9)))}"/>`;
  }
  return s;
}
/** varal com roupas balançando */
export function varal(x0, x1, y, t, cores = ['#e74c3c', '#2980b9', '#f6c945', '#f4f1ea', '#27ae60']) {
  let s = `<path d="M${f(x0)} ${f(y)}Q${f((x0 + x1) / 2)} ${f(y + 30)} ${f(x1)} ${f(y)}" stroke="#3b3f46" stroke-width="3" fill="none"/>`;
  const n = cores.length;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.7) / (n + 0.4), x = lerp(x0, x1, u), yy = y + Math.sin(u * Math.PI) * 30 * 0.98, sw = Math.sin(t * 2.4 + i) * 6;
    const w = 46 + (i % 2) * 14, h = 54 + (i % 3) * 16;
    s += `<g transform="rotate(${f(sw)} ${f(x)} ${f(yy)})">` + forma(i % 2 ? `M${f(x - w / 2)} ${f(yy)}H${f(x + w / 2)}L${f(x + w / 2 + 8)} ${f(yy + h)}H${f(x - w / 2 - 8)}z` : `M${f(x - w / 2)} ${f(yy)}H${f(x + w / 2)}V${f(yy + h)}H${f(x + 6)}V${f(yy + h * 0.45)}H${f(x - 6)}V${f(yy + h)}H${f(x - w / 2)}z`, cores[i], 3.5) + `</g>`;
    s += `<rect x="${f(x - 4)}" y="${f(yy - 8)}" width="8" height="14" fill="#c9a07a" stroke="${OL}" stroke-width="2"/>`;
  }
  return s;
}
/** reflexo/brilho no chão molhado ou piso encerado */
export function reflexo(x, y, w, h, cor, op = 0.25) {
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(h)}" fill="${cor}" opacity="${f(op)}"/>`;
}
/** quadro na parede (moldura + ilustração simples) */
export function quadro(x, y, w, h, tipo = 0, cor = '#8a5a36') {
  let s = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="6" fill="${cor}" stroke="${OL}" stroke-width="5"/><rect x="${f(x + 12)}" y="${f(y + 12)}" width="${f(w - 24)}" height="${f(h - 24)}" fill="#f6efe2"/>`;
  const cx = x + w / 2, by = y + h - 14;
  if (tipo === 0) s += `<path d="M${f(x + 14)} ${f(by)}L${f(cx - w * 0.15)} ${f(by - h * 0.45)}L${f(cx + w * 0.05)} ${f(by - h * 0.2)}L${f(cx + w * 0.22)} ${f(by - h * 0.4)}L${f(x + w - 14)} ${f(by)}z" fill="#7a9a6a"/><circle cx="${f(x + w * 0.75)}" cy="${f(y + h * 0.32)}" r="${f(h * 0.1)}" fill="#f6c945"/>`;
  else if (tipo === 1) s += `<circle cx="${f(cx - w * 0.15)}" cy="${f(y + h * 0.45)}" r="${f(h * 0.15)}" fill="#a8683f"/><circle cx="${f(cx + w * 0.15)}" cy="${f(y + h * 0.42)}" r="${f(h * 0.17)}" fill="#9c5f3c"/><path d="M${f(x + 14)} ${f(by)}Q${f(cx)} ${f(y + h * 0.55)} ${f(x + w - 14)} ${f(by)}z" fill="#2a9d8f"/>`;
  else s += `<path d="M${f(x + 14)} ${f(by)}Q${f(cx)} ${f(y + h * 0.2)} ${f(x + w - 14)} ${f(by)}" fill="#e8613a"/>`;
  return s;
}
/** rede de dormir enrolada pendurada em ganchos (casas de Roraima) */
export function redeEnrolada(x0, x1, y, t, cor = '#e8613a', cor2 = '#f6c945') {
  const sw = Math.sin(t * 1.2) * 4, a = x0 + 60, b = x1 - 60, ya = y + 70;
  let s = `<circle cx="${f(x0)}" cy="${f(y)}" r="10" fill="#5b5b5b" stroke="${OL}" stroke-width="3"/><circle cx="${f(x1)}" cy="${f(y)}" r="10" fill="#5b5b5b" stroke="${OL}" stroke-width="3"/>`;
  for (let k = -2; k <= 2; k++) s += `<path d="M${f(x0)} ${f(y)}L${f(a)} ${f(ya + k * 9)}M${f(x1)} ${f(y)}L${f(b)} ${f(ya + k * 9)}" stroke="#e9dcc2" stroke-width="3"/>`;
  const my = ya + 110 + sw, d = `M${f(a)} ${f(ya - 24)}Q${f((a + b) / 2)} ${f(my - 10)} ${f(b)} ${f(ya - 24)}L${f(b)} ${f(ya + 24)}Q${f((a + b) / 2)} ${f(my + 70)} ${f(a)} ${f(ya + 24)}z`;
  s += forma(d, cor, 5);
  [[-10, cor2], [10, '#2a9d8f'], [28, cor2]].forEach(([o, c]) => { s += `<path d="M${f(a)} ${f(ya + o * 0.6)}Q${f((a + b) / 2)} ${f(my + 20 + o)} ${f(b)} ${f(ya + o * 0.6)}" stroke="${c}" stroke-width="7" fill="none"/>`; });
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = lerp(a, b, u), yy = ya + 24 + (my + 70 - ya - 24) * 2 * u * (1 - u) * 1.0; s += `<path d="M${f(x)} ${f(yy)}l${f(Math.sin(t * 2 + i) * 3)} ${f(30 + (i % 2) * 10)}" stroke="${cor2}" stroke-width="5" stroke-linecap="round"/>`; }
  return s;
}
/** bokeh (luzes desfocadas de fundo) */
export function bokeh(n, seed, t, { x0 = 0, y0 = 0, w = 1080, h = 1920, cores = ['#ffd38a', '#ffb06b', '#fff1c4'], op = 0.35, r0 = 30, r1 = 90 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w + Math.sin(t * 0.4 + i) * 12, y = y0 + r() * h, rr = r0 + r() * (r1 - r0);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${cores[i % cores.length]}" opacity="${f(op * (0.5 + 0.5 * r()))}"/>`;
  }
  return s;
}
/** sombra de nuvem passando sobre o chão (vista aérea) */
export function sombraNuvem(cx, cy, s, op = 0.15) {
  return `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(s)})" opacity="${f(op)}"><ellipse cx="0" cy="0" rx="260" ry="120" fill="#1a2a3a"/><ellipse cx="180" cy="-40" rx="160" ry="100" fill="#1a2a3a"/><ellipse cx="-200" cy="30" rx="140" ry="80" fill="#1a2a3a"/></g>`;
}
/** janela com cortina e luz interna */
export function janela(x, y, w, h, { vidro = '#9fd0e6', cortina = '#f4d6a0', luz = 0, ow = 5, grade = false } = {}) {
  let s = `<rect x="${f(x - 6)}" y="${f(y + h - 4)}" width="${f(w + 12)}" height="12" fill="#d8cdb8" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${luz ? '#ffe29a' : vidro}" stroke="${OL}" stroke-width="${ow}"/>`;
  if (!luz) s += `<path d="M${f(x + w * 0.15)} ${f(y + h * 0.8)}L${f(x + w * 0.55)} ${f(y + h * 0.15)}" stroke="#fff" stroke-width="${f(w * 0.08)}" opacity=".45"/>`;
  s += `<path d="M${f(x)} ${f(y)}Q${f(x + w * 0.22)} ${f(y + h * 0.5)} ${f(x + w * 0.12)} ${f(y + h)}H${f(x)}z" fill="${cortina}" stroke="${OL}" stroke-width="${ow * 0.6}"/>`;
  s += `<path d="M${f(x + w)} ${f(y)}Q${f(x + w * 0.78)} ${f(y + h * 0.5)} ${f(x + w * 0.88)} ${f(y + h)}H${f(x + w)}z" fill="${cortina}" stroke="${OL}" stroke-width="${ow * 0.6}"/>`;
  if (grade) for (let i = 1; i < 4; i++) s += `<path d="M${f(x + (i * w) / 4)} ${f(y)}V${f(y + h)}" stroke="#3b3f46" stroke-width="3"/>`;
  return s;
}
/** ar-condicionado de janela/parede */
export function arCond(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + forma('M-40 -26H40V26H-40z', '#eef0ee', 4) + `<path d="M-30 -12H30M-30 0H30M-30 12H30" stroke="#9aa0a6" stroke-width="3"/></g>`;
}
/** caixa d'água no telhado */
export function caixaDagua(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + forma('M-50 0V-70Q-50 -84 0 -84Q50 -84 50 -70V0z', '#3a78b5', 5) + elip(0, -78, 50, 10, '#5b9bd5', 4) + `</g>`;
}
/** pequena cerca-viva + canteiro */
export function canteiro(x0, x1, y, t, seed = 1) {
  let s = `<rect x="${f(x0)}" y="${f(y - 16)}" width="${f(x1 - x0)}" height="22" rx="6" fill="#a99b84" stroke="${OL}" stroke-width="4"/>`;
  const n = Math.max(2, Math.round((x1 - x0) / 120));
  for (let i = 0; i < n; i++) s += arbusto(lerp(x0 + 60, x1 - 60, n > 1 ? i / (n - 1) : 0.5), y - 14, 120, t, seed + i);
  return s;
}
/** fumaça subindo (fogueira, chaminé) */
export function fumaca(x, y, t, s = 1, cor = '#d9d4cc', op = 0.5, seed = 1) {
  let o = '';
  for (let i = 0; i < 6; i++) {
    const u = ((t * 0.35 + i / 6 + seed * 0.13) % 1);
    o += `<circle cx="${f(x + Math.sin(u * 5 + i) * 26 * s + u * 40 * s)}" cy="${f(y - u * 320 * s)}" r="${f((18 + u * 50) * s)}" fill="${cor}" opacity="${f(op * (1 - u))}"/>`;
  }
  return o;
}
/** fogueira com chamas animadas */
export function fogueira(x, y, s, t) {
  let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">`;
  o += C_lenha();
  const fl = k => 1 + Math.sin(t * 13 + k) * 0.12 + Math.sin(t * 21 + k * 2) * 0.06;
  o += `<circle cx="0" cy="-40" r="110" fill="#ffb347" opacity="${f(0.18 + Math.sin(t * 9) * 0.04)}"/>`;
  o += forma(`M-40 -10Q-50 ${f(-70 * fl(1))} 0 ${f(-120 * fl(2))}Q50 ${f(-70 * fl(3))} 40 -10z`, '#f39c12', 4);
  o += `<path d="M-22 -12Q-26 ${f(-50 * fl(4))} 0 ${f(-82 * fl(5))}Q26 ${f(-50 * fl(6))} 22 -12z" fill="#f6e05e"/>`;
  return o + '</g>';
}
function C_lenha() {
  return forma('M-70 0L60 -26L70 -8L-60 18z', '#6b4a2e', 4) + forma('M-60 -26L70 0L60 18L-70 -8z', '#7b5a3c', 4);
}
/** canoa no rio */
export function canoa(x, y, s, t, cor = '#7b4f2c') {
  const b = Math.sin(t * 2) * 3;
  return `<g transform="translate(${f(x)} ${f(y + b)}) scale(${f(s)}) rotate(${f(Math.sin(t * 1.6) * 1.5)})">` + forma('M-160 -20Q0 10 160 -20Q140 30 0 34Q-140 30 -160 -20z', cor, 5) + `<path d="M-140 -10Q0 16 140 -10" stroke="#4f321c" stroke-width="5" fill="none"/>` + tubo([P(-40, -10), P(40, -60)], 6, '#a8794c', 3) + `</g>`;
}
/** toco de árvore cortada */
export function toco(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + forma('M-36 0V-50H36V0z', '#6b4a2e', 5) + elip(0, -50, 36, 12, '#c9a26e', 5) + `<ellipse cx="0" cy="-50" rx="18" ry="6" fill="none" stroke="#8a6a44" stroke-width="3"/></g>`;
}
/** placa de estrada sem texto (seta) */
export function placaSeta(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="-6" y="-200" width="12" height="200" fill="#9aa0a6" stroke="${OL}" stroke-width="4"/>` + forma('M-70 -250H70V-170H-70z', '#1f7a46', 5) + `<path d="M-40 -210H30M10 -232L34 -210L10 -188" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
/** bicicleta encostada */
export function bicicleta(x, y, s = 1, cor = '#2980b9') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + `<circle cx="-70" cy="-46" r="46" fill="none" stroke="${OL}" stroke-width="7"/><circle cx="70" cy="-46" r="46" fill="none" stroke="${OL}" stroke-width="7"/>` +
    `<path d="M-70 -46L-20 -110H50L70 -46M-20 -110L0 -46L50 -110M0 -46L-70 -46M50 -110L46 -130H70M-20 -110L-28 -124" stroke="${cor}" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M-44 -126H-10" stroke="${OL}" stroke-width="10" stroke-linecap="round"/></g>`;
}
/** luminária de teto tubular (ambientes internos) */
export function luzTeto(x, y, w, op = 1) {
  return `<rect x="${f(x - w / 2)}" y="${f(y)}" width="${f(w)}" height="18" rx="8" fill="#f8fbff" stroke="${OL}" stroke-width="4"/><path d="M${f(x - w / 2)} ${f(y + 18)}L${f(x - w)} ${f(y + 260)}H${f(x + w)}L${f(x + w / 2)} ${f(y + 18)}z" fill="#f8fbff" opacity="${f(0.12 * op)}"/>`;
}
/** piso em perspectiva (juntas convergindo para o ponto de fuga) */
export function piso(x0, x1, y0, y1, vx, nCol, nLin, cor, op = 0.5, w = 4) {
  let s = '';
  for (let i = 0; i <= nCol; i++) { const xb = lerp(x0 - (x1 - x0) * 0.5, x1 + (x1 - x0) * 0.5, i / nCol), xt = lerp(vx, xb, 0.18); s += `<path d="M${f(lerp(xt, xb, 0))} ${f(y0)}L${f(xb)} ${f(y1)}" stroke="${cor}" stroke-width="${w}" opacity="${op}"/>`; }
  for (let j = 1; j <= nLin; j++) { const y = y0 + (y1 - y0) * Math.pow(j / nLin, 1.8); s += `<path d="M${f(x0)} ${f(y)}H${f(x1)}" stroke="${cor}" stroke-width="${w}" opacity="${op}"/>`; }
  return s;
}
