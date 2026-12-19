// Pintores de cenário (SVG procedural, estilo cartoon chapado com contorno escuro e luz motivada).
import { P, lerp, clamp, f, closedPath, openPath, rng, noise1 } from './util.js';
import { OL, forma, circ, elip, tubo } from './personagem.js';
import * as D from './detalhes.js';

let gid = 0;
export const gidReset = () => { gid = 0; };
const id = p => `${p}${gid++}`;

export function gradV(stops, x = 0, y = 0, w = 1080, h = 1920, extra = '') {
  const g = id('g');
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` +
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="url(#${g})" ${extra}/>`;
}
export function radial(cx, cy, r, stops, extra = '') {
  const g = id('r');
  return `<defs><radialGradient id="${g}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" gradientUnits="userSpaceOnUse">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient></defs>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${g})" ${extra}/>`;
}
/** textura de granulação sutil (pontos com semente) */
export function grao(seed, n = 260, w = 1080, h = 1920, cor = '#000', op = 0.05) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(1 + r() * 2.2)}" fill="${cor}" opacity="${f(op * (0.5 + r()))}"/>`;
  return s;
}
export function nuvem(x, y, s, cor = '#fff', op = 1, ow = 0) {
  const d = `M${f(x - 120 * s)} ${f(y + 20 * s)}a${f(50 * s)} ${f(50 * s)} 0 0 1 ${f(40 * s)} ${f(-70 * s)}a${f(70 * s)} ${f(70 * s)} 0 0 1 ${f(120 * s)} ${f(-20 * s)}a${f(55 * s)} ${f(55 * s)} 0 0 1 ${f(95 * s)} ${f(40 * s)}a${f(40 * s)} ${f(40 * s)} 0 0 1 ${f(-15 * s)} ${f(70 * s)}z`;
  return `<path d="${d}" fill="${cor}" opacity="${op}" ${ow ? `stroke="${OL}" stroke-width="${ow}"` : ''}/>`;
}
export function sol(x, y, r, cor = '#ffe9a8', glow = '#ffd36b') {
  return radial(x, y, r * 3.2, [[0, glow, 0.55], [1, glow, 0]]) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cor}"/>`;
}
/** buriti (palmeira-símbolo das veredas do lavrado) */
export function buriti(x, y, h, t = 0, seed = 1, cor = '#3f7d3a', corS = '#2d5e2a', ow = 5) {
  const r = rng(seed), sway = Math.sin(t * 1.3 + seed) * 0.05;
  const top = P(x + h * sway * 0.5, y - h);
  let s = tubo([P(x, y), P(x + h * sway * 0.25, y - h * 0.5), top], h * 0.06, '#8b6a4a', ow);
  for (let i = 0; i < 9; i++) s += `<path d="M${f(x - h * 0.03)} ${f(y - h * (0.15 + i * 0.09))}h${f(h * 0.06)}" stroke="${OL}" stroke-width="2.5" opacity=".45"/>`;
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * (0.05 + i * 0.09) + Math.sin(t * 1.7 + i + seed) * 0.04;
    const L = h * (0.32 + r() * 0.08);
    const tip = P(top.x + Math.cos(a) * L, top.y + Math.sin(a) * L * 0.75 + L * 0.18);
    const mid = P(top.x + Math.cos(a) * L * 0.5, top.y + Math.sin(a) * L * 0.5 - L * 0.04);
    // folha em leque
    const w = h * 0.07;
    s += `<path d="M${f(top.x)} ${f(top.y)}Q${f(mid.x - w * Math.sin(a))} ${f(mid.y - w)} ${f(tip.x)} ${f(tip.y)}Q${f(mid.x + w * Math.sin(a))} ${f(mid.y + w)} ${f(top.x)} ${f(top.y)}z" fill="${i % 2 ? cor : corS}" stroke="${OL}" stroke-width="${ow * 0.8}" stroke-linejoin="round"/>`;
  }
  return s + `<circle cx="${f(top.x)}" cy="${f(top.y)}" r="${f(h * 0.05)}" fill="#7a4e2c" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
}
/** árvore do lavrado (caimbé), copa baixa e torta */
export function caimbe(x, y, h, t = 0, seed = 2, cor = '#6c8f3a', corS = '#4f6e2a', ow = 5) {
  const sway = Math.sin(t * 1.1 + seed) * 3;
  let s = tubo([P(x, y), P(x - h * 0.08, y - h * 0.4), P(x + h * 0.05, y - h * 0.7)], h * 0.07, '#7b5a3c', ow);
  s += tubo([P(x - h * 0.05, y - h * 0.45), P(x - h * 0.3, y - h * 0.68)], h * 0.04, '#7b5a3c', ow);
  const c = [[-0.3, -0.75, 0.24], [0.05, -0.85, 0.3], [0.32, -0.72, 0.22], [-0.05, -0.68, 0.26]];
  s += c.map(([dx, dy, rr], i) => `<ellipse cx="${f(x + dx * h + sway)}" cy="${f(y + dy * h)}" rx="${f(rr * h * 1.3)}" ry="${f(rr * h * 0.8)}" fill="${i % 2 ? cor : corS}" stroke="${OL}" stroke-width="${ow}"/>`).join('');
  return s;
}
/** árvore de floresta densa (copa arredondada) */
export function arvoreFloresta(x, y, h, t, seed, cores = ['#1f6b3a', '#185a30', '#2a8048'], ow = 5) {
  const r = rng(seed), sway = Math.sin(t * 0.9 + seed) * 4;
  let s = tubo([P(x, y), P(x + sway * 0.3, y - h * 0.65)], h * 0.08, '#4b3526', ow);
  for (let i = 0; i < 5; i++) {
    const dx = (r() - 0.5) * h * 0.5, dy = -h * (0.6 + r() * 0.35), rr = h * (0.18 + r() * 0.12);
    s += `<circle cx="${f(x + dx + sway)}" cy="${f(y + dy)}" r="${f(rr)}" fill="${cores[i % 3]}" stroke="${OL}" stroke-width="${ow}"/>`;
  }
  return s;
}
/** tufos de capim com vento */
export function capim(x0, x1, y, n, t, seed, cor = '#c9b45a', corS = '#a8933f', alt = 40, vento = 1) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), h = alt * (0.6 + r() * 0.8), w = Math.sin(t * 2.2 + x * 0.01) * 10 * vento;
    s += `<path d="M${f(x - 7)} ${f(y)}Q${f(x - 4 + w * 0.5)} ${f(y - h * 0.6)} ${f(x + w - 6)} ${f(y - h)}M${f(x)} ${f(y)}Q${f(x + w * 0.4)} ${f(y - h * 0.7)} ${f(x + w + 2)} ${f(y - h * 1.15)}M${f(x + 7)} ${f(y)}Q${f(x + 6 + w * 0.5)} ${f(y - h * 0.5)} ${f(x + w + 12)} ${f(y - h * 0.85)}" stroke="${i % 3 ? cor : corS}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
/** Monte Roraima — tepui (paredão de topo plano) com estrias e cachoeiras animadas */
export function tepui(cx, by, w, h, t, { cachoeiras = 3, cor = '#7a6a73', corS = '#5d4f59', corL = '#9a8a8f', topo = '#5f8f55', ow = 6, agua = 1 } = {}) {
  const pts = [P(cx - w * 0.55, by), P(cx - w * 0.47, by - h * 0.55), P(cx - w * 0.44, by - h * 0.92), P(cx - w * 0.38, by - h), P(cx - w * 0.1, by - h * 1.02),
    P(cx + w * 0.2, by - h * 0.99), P(cx + w * 0.4, by - h * 1.0), P(cx + w * 0.46, by - h * 0.9), P(cx + w * 0.5, by - h * 0.5), P(cx + w * 0.58, by)];
  const d = closedPath(pts, 0.25);
  const c = id('tp');
  let s = `<clipPath id="${c}"><path d="${d}"/></clipPath>` + forma(d, cor, ow);
  s += `<g clip-path="url(#${c})">`;
  // estrias verticais (camadas de arenito)
  for (let i = 0; i < 26; i++) {
    const x = cx - w * 0.55 + (i / 25) * w * 1.13;
    s += `<path d="M${f(x)} ${f(by - h * 1.05)}L${f(x + Math.sin(i * 7.3) * 14)} ${f(by)}" stroke="${i % 3 ? corS : corL}" stroke-width="${f(6 + (i % 4) * 3)}" opacity=".55"/>`;
  }
  s += `<path d="M${f(cx - w * 0.6)} ${f(by - h * 0.97)}H${f(cx + w * 0.6)}V${f(by - h * 1.1)}H${f(cx - w * 0.6)}z" fill="${topo}"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${f(cx - w * 0.6)} ${f(by - h * (0.75 - i * 0.18))}Q${f(cx)} ${f(by - h * (0.73 - i * 0.18))} ${f(cx + w * 0.6)} ${f(by - h * (0.76 - i * 0.18))}" stroke="${corS}" stroke-width="5" fill="none" opacity=".5"/>`;
  // sombra lateral (luz vem da esquerda)
  s += `<path d="M${f(cx + w * 0.2)} ${f(by - h * 1.1)}L${f(cx + w * 0.62)} ${f(by - h * 1.1)}L${f(cx + w * 0.62)} ${f(by)}L${f(cx + w * 0.3)} ${f(by)}z" fill="#2d2033" opacity=".25"/>`;
  s += `</g>` + forma(d, 'none', ow);
  // cachoeiras
  const xs = [-0.32, 0.05, 0.33, -0.12, 0.22].slice(0, cachoeiras);
  xs.forEach((k, i) => {
    const x = cx + w * k, y0 = by - h * 0.98, y1 = by - h * 0.05;
    const ww = 16 + (i % 2) * 8;
    s += `<path d="M${f(x - ww / 2)} ${f(y0)}Q${f(x - ww)} ${f((y0 + y1) / 2)} ${f(x - ww * 0.7)} ${f(y1)}L${f(x + ww * 0.7)} ${f(y1)}Q${f(x + ww)} ${f((y0 + y1) / 2)} ${f(x + ww / 2)} ${f(y0)}z" fill="#e9f6fb" opacity="${0.92 * agua}" stroke="${OL}" stroke-width="3"/>`;
    for (let j = 0; j < 6; j++) {
      const yy = y0 + (((t * 420 + j * 140 + i * 57) % (y1 - y0)));
      s += `<path d="M${f(x - ww * 0.3)} ${f(yy)}v${f(46)}M${f(x + ww * 0.2)} ${f(yy + 30)}v${f(38)}" stroke="#9fd3e6" stroke-width="4" stroke-linecap="round" opacity="${0.9 * agua}"/>`;
    }
    s += `<ellipse cx="${f(x)}" cy="${f(y1)}" rx="${f(ww * 2.4)}" ry="${f(ww * 0.9)}" fill="#fff" opacity="${(0.55 + Math.sin(t * 6 + i) * 0.1) * agua}"/>`;
  });
  return s;
}
/** névoa/nuvem baixa em faixas */
export function neblina(y, t, op = 0.6, seed = 3, w = 1080) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < 7; i++) {
    const x = ((r() * w + t * (18 + r() * 20)) % (w + 600)) - 300, rx = 220 + r() * 180;
    s += `<ellipse cx="${f(x)}" cy="${f(y + (r() - 0.5) * 80)}" rx="${f(rx)}" ry="${f(rx * 0.22)}" fill="#fff" opacity="${f(op * (0.5 + r() * 0.5))}"/>`;
  }
  return s;
}
/** prédio baixo de cidade (Boa Vista: arquitetura térrea/2 andares, cores claras) */
export function predio(x, by, w, h, cor, corS, { janelas = true, placa = null, toldo = null, seed = 1, ow = 5, porta = null } = {}) {
  let s = forma(`M${f(x)} ${f(by)}V${f(by - h)}H${f(x + w)}V${f(by)}z`, cor, ow);
  s += `<rect x="${f(x + w * 0.72)}" y="${f(by - h)}" width="${f(w * 0.28)}" height="${f(h)}" fill="${corS}" opacity=".45"/>`;
  s += `<rect x="${f(x - 6)}" y="${f(by - h - 14)}" width="${f(w + 12)}" height="18" fill="${corS}" stroke="${OL}" stroke-width="${ow}"/>`;
  if (janelas) {
    const r = rng(seed); const cols = Math.max(1, Math.floor(w / 110)), rows = Math.max(1, Math.floor((h - 60) / 150));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const wx = x + (i + 0.5) * (w / cols) - 28, wy = by - h + 40 + j * 150;
      if (porta && j === rows - 1 && i === Math.floor(cols / 2)) continue;
      const cort = ['#f4d6a0', '#e8a0a0', '#a8d0b0', '#f4f1ea', '#c9b8e8'][Math.floor(r() * 5)];
      s += D.janela(wx - 6, wy, 68, 78, { cortina: cort, luz: r() > 0.85 ? 1 : 0, ow: ow * 0.8, grade: r() > 0.7 });
      const q = r();
      if (q > 0.78) s += D.arCond(wx + 30, wy - 26, 0.7);
      else if (q < 0.16 && j < rows - 1) s += `<rect x="${f(wx - 14)}" y="${f(wy + 74)}" width="96" height="12" fill="#8a8f96" stroke="${OL}" stroke-width="3"/>` + D.vaso(wx + 30, wy + 76, 0.45, 0, seed * 7 + i + j, '#c0673a');
    }
  }
  // textura do reboco + rodapé
  { const r2 = rng(seed + 99); for (let i = 0; i < 6; i++) s += `<ellipse cx="${f(x + r2() * w)}" cy="${f(by - r2() * h)}" rx="${f(20 + r2() * 40)}" ry="${f(6 + r2() * 10)}" fill="#000" opacity=".04"/>`; }
  s += `<rect x="${f(x)}" y="${f(by - 26)}" width="${f(w)}" height="26" fill="${corS}" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
  if (h > 500 && seed % 2) s += D.caixaDagua(x + w * 0.25, by - h - 14, 0.9);
  if (porta) s += `<rect x="${f(x + w / 2 - porta.w / 2)}" y="${f(by - porta.h)}" width="${f(porta.w)}" height="${f(porta.h)}" fill="${porta.cor || '#6b4a35'}" stroke="${OL}" stroke-width="${ow}"/><circle cx="${f(x + w / 2 + porta.w * 0.32)}" cy="${f(by - porta.h * 0.48)}" r="5" fill="#f2c14e"/>`;
  if (toldo) {
    const ty = by - (porta ? porta.h + 26 : h * 0.55);
    for (let i = 0; i < 8; i++) s += `<path d="M${f(x + (i * w) / 8)} ${f(ty)}h${f(w / 8)}l${f(-4)} ${f(40)}q${f(-w / 16 + 2)} ${f(16)} ${f(-w / 8 + 8)} 0z" fill="${i % 2 ? toldo[0] : toldo[1]}" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
  }
  if (placa) {
    const pw = Math.min(w * 0.86, placa.texto.length * placa.tam * 0.62 + 50);
    s += `<rect x="${f(x + w / 2 - pw / 2)}" y="${f(by - h + 14)}" width="${f(pw)}" height="${f(placa.tam * 1.45)}" rx="10" fill="${placa.fundo}" stroke="${OL}" stroke-width="${ow}"/>` +
      `<text x="${f(x + w / 2)}" y="${f(by - h + 14 + placa.tam * 1.08)}" text-anchor="middle" font-family="Anton" font-size="${placa.tam}" fill="${placa.cor}" letter-spacing="2">${placa.texto}</text>`;
  }
  return s;
}
/** carro lateral simples */
export function carro(x, y, s, cor, flip = 1, t = 0) {
  const wob = Math.sin(t * 20) * 1.2;
  return `<g transform="translate(${f(x)} ${f(y + wob)}) scale(${f(s * flip)} ${f(s)})">` +
    forma(`M-180 -30Q-182 -78 -130 -84L-80 -86Q-50 -140 20 -142L80 -140Q120 -136 150 -86L175 -80Q190 -60 186 -30z`, cor, 6) +
    forma(`M-62 -90Q-40 -128 10 -130L40 -130L40 -90z`, '#bfe3f2', 5) + forma(`M56 -90L56 -130L78 -128Q104 -122 122 -90z`, '#bfe3f2', 5) +
    `<path d="M-182 -46h368" stroke="${OL}" stroke-width="4" opacity=".4"/>` +
    circ(-110, -26, 32, '#2b2b2b', 6) + circ(-110, -26, 13, '#c9c9c9', 4) + circ(110, -26, 32, '#2b2b2b', 6) + circ(110, -26, 13, '#c9c9c9', 4) +
    `<rect x="160" y="-74" width="22" height="12" rx="4" fill="#ffe58a" stroke="${OL}" stroke-width="3"/></g>`;
}
/** caminhão de carga lateral */
export function caminhao(x, y, s, flip = 1, t = 0) {
  const wob = Math.sin(t * 18) * 1.5;
  return `<g transform="translate(${f(x)} ${f(y + wob)}) scale(${f(s * flip)} ${f(s)})">` +
    forma(`M-330 -40V-270H120V-40z`, '#ecebe6', 6) + `<rect x="-330" y="-270" width="450" height="40" fill="#d6544b" stroke="${OL}" stroke-width="6"/>` +
    `<text x="-105" y="-130" text-anchor="middle" font-family="Anton" font-size="56" fill="#3c4a5c" letter-spacing="3">CARGA</text>` +
    forma(`M130 -40V-200Q132 -214 150 -214H228Q262 -212 282 -150L300 -110V-40z`, '#2f6fae', 6) + forma(`M160 -196H226Q248 -192 262 -150H160z`, '#bfe3f2', 5) +
    circ(-250, -34, 40, '#2b2b2b', 6) + circ(-250, -34, 15, '#bbb', 4) + circ(-150, -34, 40, '#2b2b2b', 6) + circ(-150, -34, 15, '#bbb', 4) + circ(220, -34, 40, '#2b2b2b', 6) + circ(220, -34, 15, '#bbb', 4) +
    `</g>`;
}
/** etiqueta diegética no estilo das referências (caixa escura arredondada com texto claro) */
export function etiqueta(x, y, texto, { tam = 54, fundo = '#1e2430', cor = '#f4f1ea', borda = '#c9ced8', esc = 1, rot = 0, op = 1, icone = '' } = {}) {
  const w = texto.length * tam * 0.5 + 56 + (icone ? tam * 0.9 : 0), h = tam * 1.5;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(esc)})" opacity="${f(op)}">` +
    `<rect x="${f(-w / 2 - 6)}" y="${f(-h / 2 - 6)}" width="${f(w + 12)}" height="${f(h + 12)}" rx="${f(h * 0.32 + 6)}" fill="${OL}"/>` +
    `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.32)}" fill="${fundo}" stroke="${borda}" stroke-width="5"/>` +
    (icone ? `<text x="${f(-w / 2 + 28 + tam * 0.35)}" y="${f(tam * 0.36)}" text-anchor="middle" font-size="${f(tam * 0.85)}">${icone}</text>` : '') +
    `<text x="${f(icone ? tam * 0.45 : 0)}" y="${f(tam * 0.36)}" text-anchor="middle" font-family="Anton" font-size="${tam}" fill="${cor}" letter-spacing="2">${texto}</text></g>`;
}
/** pino de mapa */
export function pino(x, y, s, cor = '#e74c3c') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">` + forma(`M0 0C-10 -20 -34 -40 -34 -64A34 34 0 1 1 34 -64C34 -40 10 -20 0 0z`, cor, 6) + `<circle cx="0" cy="-64" r="13" fill="#fff" stroke="${OL}" stroke-width="4"/></g>`;
}
/** ícone de pessoa (densidade populacional) */
export function bonequinho(x, y, s, cor = '#3c4a5c') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><circle cx="0" cy="-30" r="9" fill="${cor}"/><path d="M-10 0V-14Q-10 -20 0 -20Q10 -20 10 -14V0z" fill="${cor}"/></g>`;
}
/** peixe (comida / rio) */
export function peixe(x, y, s, cor = '#d9a441', ang = 0, morto = false) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(s)})">` +
    forma(`M-70 0Q-20 -42 40 -18L70 -40L64 0L70 40L40 18Q-20 42 -70 0z`, cor, 5) +
    (morto ? `<path d="M-48 -10l12 12M-36 -10l-12 12" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="-42" cy="-5" r="7" fill="#fff" stroke="${OL}" stroke-width="3"/><circle cx="-41" cy="-5" r="3" fill="${OL}"/>`) +
    `<path d="M-15 -22q10 22 0 44M5 -20q10 20 0 40" stroke="${OL}" stroke-width="3" fill="none" opacity=".5"/></g>`;
}
/** ondas de água */
export function ondas(x0, x1, y, t, cor = '#ffffff', op = 0.5, amp = 6, passo = 90, vel = 40) {
  let s = '';
  for (let x = x0 - passo + ((t * vel) % passo); x < x1; x += passo)
    s += `<path d="M${f(x)} ${f(y)}q${f(passo * 0.25)} ${f(-amp)} ${f(passo * 0.5)} 0" stroke="${cor}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${op}"/>`;
  return s;
}
/** casa térrea (escala em px; altura parede em px) */
export function casa(x, by, w, hp, cor, corS, telhado = '#b5553c', { porta = null, janela = true, ow = 5 } = {}) {
  let s = forma(`M${f(x)} ${f(by)}V${f(by - hp)}H${f(x + w)}V${f(by)}z`, cor, ow);
  s += `<rect x="${f(x + w * 0.75)}" y="${f(by - hp)}" width="${f(w * 0.25)}" height="${f(hp)}" fill="${corS}" opacity=".4"/>`;
  s += `<rect x="${f(x)}" y="${f(by - hp * 0.12)}" width="${f(w)}" height="${f(hp * 0.12)}" fill="${corS}" opacity=".7"/>`;
  s += `<rect x="${f(x)}" y="${f(by - hp)}" width="${f(w)}" height="${f(hp * 0.08)}" fill="#000" opacity=".12"/>`;
  const tp = `M${f(x - 30)} ${f(by - hp)}L${f(x + w * 0.5)} ${f(by - hp - hp * 0.42)}L${f(x + w + 30)} ${f(by - hp)}z`, tc = id('tc');
  s += forma(tp, telhado, ow) + `<clipPath id="${tc}"><path d="${tp}"/></clipPath><g clip-path="url(#${tc})">`;
  for (let i = 1; i < 6; i++) s += `<path d="M${f(x - 40)} ${f(by - hp - hp * 0.42 * i / 6)}H${f(x + w + 40)}" stroke="#000" stroke-width="${f(Math.max(2, hp * 0.012))}" opacity=".18"/>`;
  for (let i = 0; i < 18; i++) s += `<path d="M${f(x - 30 + i * (w + 60) / 18)} ${f(by - hp - hp * 0.5)}V${f(by - hp)}" stroke="#000" stroke-width="2" opacity=".08"/>`;
  s += `<path d="M${f(x + w * 0.5)} ${f(by - hp - hp * 0.42)}L${f(x + w + 30)} ${f(by - hp)}H${f(x + w * 0.5)}z" fill="#000" opacity=".12"/></g>` + forma(tp, 'none', ow);
  if (porta) s += `<rect x="${f(x + w * 0.2)}" y="${f(by - porta.h)}" width="${f(porta.w)}" height="${f(porta.h)}" fill="#7a4f36" stroke="${OL}" stroke-width="${ow}"/><circle cx="${f(x + w * 0.2 + porta.w * 0.8)}" cy="${f(by - porta.h * 0.5)}" r="5" fill="#f2c14e"/>`;
  if (porta) s += `<rect x="${f(x + w * 0.2 - 14)}" y="${f(by - 8)}" width="${f(porta.w + 28)}" height="14" fill="#cfc2a8" stroke="${OL}" stroke-width="${ow * 0.8}"/>`;
  if (janela) {
    s += D.janela(x + w * 0.58, by - hp * 0.72, w * 0.26, hp * 0.3, { ow, grade: true });
    s += `<rect x="${f(x + w * 0.58 - w * 0.07)}" y="${f(by - hp * 0.72)}" width="${f(w * 0.065)}" height="${f(hp * 0.3)}" fill="${telhado}" stroke="${OL}" stroke-width="${ow * 0.7}"/><rect x="${f(x + w * 0.845)}" y="${f(by - hp * 0.72)}" width="${f(w * 0.065)}" height="${f(hp * 0.3)}" fill="${telhado}" stroke="${OL}" stroke-width="${ow * 0.7}"/>`;
  }
  return s;
}
/** maloca (habitação tradicional circular com cobertura de palha) */
export function maloca(cx, by, w, h, t = 0) {
  let s = forma(`M${f(cx - w / 2)} ${f(by)}V${f(by - h * 0.35)}H${f(cx + w / 2)}V${f(by)}z`, '#a5774a', 5);
  for (let i = 1; i < 8; i++) s += `<path d="M${f(cx - w / 2 + (i * w) / 8)} ${f(by)}v${f(-h * 0.35)}" stroke="${OL}" stroke-width="3" opacity=".45"/>`;
  s += forma(`M${f(cx - w * 0.6)} ${f(by - h * 0.3)}Q${f(cx - w * 0.35)} ${f(by - h * 0.95)} ${f(cx)} ${f(by - h)}Q${f(cx + w * 0.35)} ${f(by - h * 0.95)} ${f(cx + w * 0.6)} ${f(by - h * 0.3)}z`, '#c9a25a', 5);
  for (let i = 0; i < 7; i++) s += `<path d="M${f(cx - w * 0.5 + i * w * 0.16)} ${f(by - h * 0.33)}Q${f(cx - w * 0.2 + i * w * 0.07)} ${f(by - h * 0.7)} ${f(cx)} ${f(by - h * 0.98)}" stroke="#9c7a3a" stroke-width="4" fill="none"/>`;
  s += `<rect x="${f(cx - w * 0.08)}" y="${f(by - h * 0.28)}" width="${f(w * 0.16)}" height="${f(h * 0.28)}" fill="#3b2a1e" stroke="${OL}" stroke-width="4"/>`;
  return s;
}
