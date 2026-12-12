// Detalhes de ambientação reutilizáveis: decalques de chão em perspectiva, objetos de rua, vegetação com vento,
// água viva (ondulações, brilhos, reflexos), pássaros, partículas e raios de luz.
// Tudo determinístico: depende só de t e de sementes. Coordenadas de mundo em px (PXM px = 1 m), chão em y = 0,
// profundidade d em metros (mesma convenção de lib/web/escala.js).
import { P, f, fs, rng, closedPath, lerp, clamp } from './util.js';
import { MUNDO, PXM } from './nucleo.js';
import { OL, sh, rc, rr, ln } from './arte.js';

const M = PXM;
const T = (cam, x, d, y = 0) => MUNDO.paraTela({ x, y }, cam, MUNDO.p(d));
export const cam2camada = (cam, d, html) => `<g transform="${MUNDO.camada(cam, MUNDO.p(d))}">${html}</g>`;

/** retângulo deitado no chão (x0..x1 px de mundo, d0..d1 m) */
export function quadChao(cam, x0, x1, d0, d1, fill, extra = '') {
  const a = T(cam, x0, d0), b = T(cam, x1, d0), c = T(cam, x1, d1), d = T(cam, x0, d1);
  return `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}L${f(c.x)} ${f(c.y)}L${f(d.x)} ${f(d.y)}Z" fill="${fill}" ${extra}/>`;
}
/** elipse deitada no chão (raio rx em px de mundo, rd em m de profundidade) */
export function elipseChao(cam, x, d, rx, rd, fill, extra = '') {
  let s = '';
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, q = T(cam, x + Math.cos(a) * rx, d + Math.sin(a) * rd); s += (i ? 'L' : 'M') + f(q.x) + ' ' + f(q.y); }
  return `<path d="${s}Z" fill="${fill}" ${extra}/>`;
}
/** manchas, pedriscos ou folhas espalhados no chão — só os que caem perto da câmera em x */
export function manchas(cam, x0, x1, d0, d1, seed, n, cores, tam = 40, op = .35) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()), d = lerp(d0, d1, R()), r = tam * (.4 + R() * .9), c = cores[Math.floor(R() * cores.length)];
    if (Math.abs(x - cam.x * MUNDO.p(d)) > 4200 / cam.z) continue;
    s += elipseChao(cam, x, d, r, r / M * .35, c, `opacity="${op}"`);
  }
  return s;
}
/** piso tátil (faixa amarela com relevo) ao longo de x */
export function pisoTatil(cam, d, larg = .4) {
  let s = quadChao(cam, cam.x - 9000 / cam.z, cam.x + 9000 / cam.z, d - larg / 2, d + larg / 2, '#e8c23a', 'opacity=".9"');
  const ini = Math.floor((cam.x - 3000 / cam.z) / 100) * 100;
  for (let x = ini; x < cam.x + 3000 / cam.z; x += 100) for (const dd of [-.12, 0, .12]) s += elipseChao(cam, x + (dd ? 50 : 0), d + dd, 18, .035, '#b8921e', 'opacity=".8"');
  return s;
}
/** tampa de bueiro / boca de lobo */
export function bueiro(cam, x, d) {
  let s = elipseChao(cam, x, d, 110, .2, '#5b5d62', `stroke="${OL}" stroke-width="${f(4 * cam.z)}"`);
  for (let i = -2; i <= 2; i++) { const a = T(cam, x - 80, d + i * .06), b = T(cam, x + 80, d + i * .06); s += `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}" stroke="#3b3d42" stroke-width="${f(5 * cam.z)}"/>`; }
  return s;
}

// ---------------- objetos em pé (desenhados em px de mundo, base em y = 0; usar com camada(cam, d, ...)) ----------------
export function lixeira(x, cor = '#2f8a52') {
  return `<ellipse cx="${x}" cy="4" rx="70" ry="14" fill="#000" opacity=".2"/>` + rc(x - 8, -280, 16, 280, '#6c7178', { ow: 5 }) +
    sh(`M${x - 70} -330L${x + 70} -330L${x + 58} -170Q${x} -150 ${x - 58} -170Z`, cor, { ow: 7 }) + rr(x - 60, -322, 18, 140, '#fff', .25) + rc(x - 76, -344, 152, 22, '#25334a', { ow: 6, rx: 8 });
}
export function hidrante(x) {
  return `<ellipse cx="${x}" cy="4" rx="56" ry="12" fill="#000" opacity=".2"/>` + sh(`M${x - 40} 0L${x - 36} -180Q${x} -240 ${x + 36} -180L${x + 40} 0Z`, '#d9412f', { ow: 7 }) +
    rc(x - 62, -140, 124, 36, '#b83224', { ow: 6, rx: 12 }) + `<circle cx="${x}" cy="-200" r="14" fill="#8a2318"/>` + rr(x - 30, -170, 12, 150, '#fff', .25);
}
export function vaso(x, h = 160, cor = '#c46a3a', planta = '#4f9a3c', seed = 3) {
  const R = rng(seed); let fol = '';
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .38, l = h * (1 + R() * .5); fol += sh(`M${x} ${-h}Q${f(x + Math.cos(a) * l * .7 - 20)} ${f(-h + Math.sin(a) * l * .7)} ${f(x + Math.cos(a) * l)} ${f(-h + Math.sin(a) * l)}Q${f(x + Math.cos(a) * l * .5 + 24)} ${f(-h + Math.sin(a) * l * .5)} ${x} ${-h}Z`, i % 2 ? planta : '#3d7f32', { ow: 4 }); }
  return `<ellipse cx="${x}" cy="4" rx="${h * .55}" ry="${h * .1}" fill="#000" opacity=".2"/>` + `<g data-anim="vento" data-px="${x}" data-py="${-h}" data-a="2.5" data-ph="${seed}">${fol}</g>` +
    sh(`M${x - h * .5} ${-h}L${x + h * .5} ${-h}L${x + h * .38} 0L${x - h * .38} 0Z`, cor, { ow: 6 }) + rc(x - h * .56, -h - 14, h * 1.12, 26, cor, { ow: 6, rx: 6 }) + rr(x - h * .4, -h + 20, h * .16, h * .8, '#fff', .18);
}
/** pedra arredondada assentada no chão */
export function pedra(x, w, h, cor = '#8d8a84', seed = 1) {
  const R = rng(seed), pts = [P(x - w / 2, 0)];
  for (let i = 1; i < 7; i++) { const a = Math.PI - i / 7 * Math.PI; pts.push(P(x + Math.cos(a) * w / 2 * (.9 + R() * .2), -Math.sin(a) * h * (.75 + R() * .35))); }
  pts.push(P(x + w / 2, 0));
  const d = closedPath(pts, .9);
  return `<ellipse cx="${x}" cy="2" rx="${f(w * .55)}" ry="${f(h * .12)}" fill="#000" opacity=".22"/>` + sh(d, cor, { ow: 6 }) +
    `<path d="${d}" fill="#000" opacity=".18" transform="translate(${f(w * .12)} ${f(h * .05)}) scale(.86 .8) translate(${f(x * .14)} 0)"/>` +
    `<ellipse cx="${f(x - w * .18)}" cy="${f(-h * .62)}" rx="${f(w * .16)}" ry="${f(h * .1)}" fill="#fff" opacity=".22"/>`;
}
/** tufos de capim/mato com vento (por quadro) */
export function capim(x0, x1, seed, n, h = 90, cores = ['#5a9a3c', '#3f7f2e', '#7cb34f']) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()), hh = h * (.6 + R() * .8), c = cores[Math.floor(R() * cores.length)];
    let fol = ''; for (let j = -2; j <= 2; j++) fol += `<path d="M${f(x + j * 8)} 0Q${f(x + j * 14)} ${f(-hh * .5)} ${f(x + j * 22 + 6)} ${f(-hh * (1 - Math.abs(j) * .15))}" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
    s += `<g data-anim="vento" data-px="${f(x)}" data-py="0" data-a="5" data-ph="${i % 9}"><path d="M${f(x - 30)} 0Q${f(x)} ${f(-hh * .35)} ${f(x + 30)} 0" fill="${OL}" opacity=".25"/>${fol}</g>`;
  }
  return s;
}
/** flores silvestres pequenas */
export function flores(x0, x1, seed, n, cores = ['#f4d35e', '#f28aa8', '#ffffff', '#c39bf2']) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), h = 50 + R() * 70, c = cores[Math.floor(R() * cores.length)];
    s += `<g data-anim="vento" data-px="${f(x)}" data-py="0" data-a="6" data-ph="${i % 7}"><path d="M${f(x)} 0Q${f(x + 6)} ${f(-h / 2)} ${f(x)} ${f(-h)}" stroke="#3f7f2e" stroke-width="6" fill="none"/>` +
      [0, 1, 2, 3, 4].map(k => `<circle cx="${f(x + Math.cos(k * 1.256) * 13)}" cy="${f(-h + Math.sin(k * 1.256) * 13)}" r="10" fill="${c}" stroke="${OL}" stroke-width="2.5"/>`).join('') + `<circle cx="${f(x)}" cy="${f(-h)}" r="7" fill="#e89a2c"/></g>`; }
  return s;
}
/** poste de concreto com transformador e cruzeta (rua brasileira) */
export function posteRede(x, h = 9.5 * M) {
  return `<ellipse cx="${x}" cy="4" rx="80" ry="14" fill="#000" opacity=".2"/>` + sh(`M${x - 34} 0L${x - 20} ${-h}L${x + 20} ${-h}L${x + 34} 0Z`, '#a7a49c', { ow: 6 }) +
    rr(x - 8, -h, 10, h, '#fff', .18) + rc(x - 150, -h + 60, 300, 26, '#6d6a64', { ow: 5 }) + [-130, -50, 50, 130].map(dx => rc(x + dx - 8, -h + 40, 16, 22, '#e9e6dc', { ow: 3 })).join('') +
    rc(x + 26, -h + 260, 90, 150, '#5a6470', { ow: 5, rx: 10 }) + rc(x - 90, -h * .45, 50, 110, '#d9d4c8', { ow: 4 });
}
/** fiação entre postes (catenária) — em px de mundo, base y=0 */
export function fios(xs, h = 9.5 * M, n = 4, cor = '#2a2a30') {
  let s = '';
  for (let i = 0; i < xs.length - 1; i++) for (let k = 0; k < n; k++) {
    const y = -h + 50 + k * 26, x0 = xs[i] + (k - 1.5) * 80, x1 = xs[i + 1] + (k - 1.5) * 80, sag = (x1 - x0) * (.05 + k * .012);
    s += `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="${cor}" stroke-width="${k === 3 ? 10 : 7}" fill="none" opacity=".85"/>`;
  }
  return s;
}

// ---------------- água viva ----------------
/** ondulações e brilhos animados sobre uma superfície de água no chão entre d0 e d1 */
export function aguaViva(cam, t, d0, d1, seed = 1, n = 40, cor = '#ffffff') {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const d = lerp(d0, d1, R()), x0 = cam.x * MUNDO.p(d) + (R() - .5) * 7000 / cam.z, ph = R() * 6.28, per = 2.2 + R() * 2;
    const x = x0 + Math.sin(t * .4 + ph) * 60, w = (120 + R() * 260) * (.6 + .4 * Math.sin(t * 2 * Math.PI / per + ph));
    const a = T(cam, x - w / 2, d), b = T(cam, x + w / 2, d), m = T(cam, x, d);
    const op = (.25 + .45 * Math.max(0, Math.sin(t * 2 * Math.PI / per + ph))).toFixed(2);
    s += `<path d="M${f(a.x)} ${f(a.y)}Q${f(m.x)} ${f(m.y - 6 * cam.z)} ${f(b.x)} ${f(b.y)}" stroke="${cor}" stroke-width="${f(Math.max(2, 7 * cam.z * MUNDO.p(d)))}" stroke-linecap="round" fill="none" opacity="${op}"/>`;
  }
  return s;
}
/** anel de ondulação expandindo (ex.: pulo na água) */
export function aneis(cam, t, x, d, t0, n = 3) {
  let s = '';
  for (let i = 0; i < n; i++) { const u = (t - t0 - i * .25) / 1.6; if (u <= 0 || u >= 1) continue;
    s += elipseChao(cam, x, d, 80 + u * 700, .1 + u * 1.2, 'none', `stroke="#fff" stroke-width="${f(8 * cam.z * (1 - u))}" opacity="${(1 - u).toFixed(2)}"`); }
  return s;
}

// ---------------- céu e atmosfera ----------------
/** bando de pássaros (tela) — batida de asa e trajetória suave */
export function passaros(t, x, y, n = 5, k = 1, vel = 70, seed = 1) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const ox = R() * 260, oy = R() * 140, fase = R() * 6, kk = k * (.7 + R() * .5);
    const px = x + ox + t * vel * kk, py = y + oy + Math.sin(t * .8 + fase) * 18, a = Math.sin(t * 9 + fase) * 16 * kk;
    s += `<path d="M${f(px - 24 * kk)} ${f(py - a * .3)}Q${f(px - 10 * kk)} ${f(py - a)} ${f(px)} ${f(py)}Q${f(px + 10 * kk)} ${f(py - a)} ${f(px + 24 * kk)} ${f(py - a * .3)}" stroke="${OL}" stroke-width="${f(5 * kk)}" stroke-linecap="round" fill="none" opacity=".75"/>`;
  }
  return s;
}
/** partículas flutuando (poeira, pólen, vapor), em tela */
export function particulas(t, seed, n, { x0 = 0, x1 = 1080, y0 = 0, y1 = 1920, cor = '#fff', r = 6, vy = -12, vx = 8, op = .5 } = {}) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const bx = lerp(x0, x1, R()), by = lerp(y0, y1, R()), ph = R() * 6.28, rr_ = r * (.5 + R());
    const x = bx + Math.sin(t * .7 + ph) * 30 + vx * t, y = ((by + vy * t - y0) % (y1 - y0) + (y1 - y0)) % (y1 - y0) + y0;
    const xx = ((x - x0) % (x1 - x0) + (x1 - x0)) % (x1 - x0) + x0;
    s += `<circle cx="${f(xx)}" cy="${f(y)}" r="${f(rr_)}" fill="${cor}" opacity="${(op * (.5 + .5 * Math.sin(t * 1.3 + ph))).toFixed(2)}"/>`;
  }
  return s;
}
/** raios de luz suaves (tela) */
export function raios(t, x, y, ang = 25, n = 5, comp = 1600, cor = '#fff6d8', op = .16) {
  let s = '';
  for (let i = 0; i < n; i++) { const a = (ang + (i - n / 2) * 7) * Math.PI / 180, w = 60 + (i % 3) * 40, o = op * (.6 + .4 * Math.sin(t * .6 + i * 1.7));
    const ex = x + Math.sin(a) * comp, ey = y + Math.cos(a) * comp, nx = Math.cos(a) * w, ny = -Math.sin(a) * w;
    s += `<path d="M${f(x)} ${f(y)}L${f(ex - nx)} ${f(ey - ny)}L${f(ex + nx)} ${f(ey + ny)}Z" fill="${cor}" opacity="${o.toFixed(3)}"/>`; }
  return s;
}
/** textura de parede: papel de parede com motivo discreto (px de mundo) */
export function papelParede(x0, y0, x1, y1, cor = '#ffffff', op = .08, passo = 90) {
  let s = '';
  for (let y = y0; y < y1; y += passo) for (let x = x0 + ((y - y0) / passo % 2) * passo / 2; x < x1; x += passo)
    s += `<path d="M${x} ${y - 14}L${x + 10} ${y}L${x} ${y + 14}L${x - 10} ${y}Z" fill="${cor}" opacity="${op}"/>`;
  return s;
}
/** grade de ladrilhos em perspectiva: juntas transversais (passo em m ao longo de x) + longitudinais (a cada passoD m) */
export function ladrilhos(cam, d0, d1, passo, passoD, cor, w = 3, op = .5) {
  let s = ''; const p0 = MUNDO.p(d0), p1 = MUNDO.p(d1);
  const xc = cam.x, ini = Math.floor((xc - 6000 / cam.z) / (passo * M)) * passo * M;
  for (let x = ini; x < xc + 6000 / cam.z; x += passo * M) { const a = MUNDO.paraTela({ x, y: 0 }, cam, p0), b = MUNDO.paraTela({ x, y: 0 }, cam, p1);
    s += `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`; }
  for (let d = d0; d > d1; d -= passoD) { const a = T(cam, cam.x * MUNDO.p(d) - 8000 / cam.z, d), b = T(cam, cam.x * MUNDO.p(d) + 8000 / cam.z, d); s += `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`; }
  return `<path d="${s}" stroke="${cor}" stroke-width="${f(w * cam.z)}" opacity="${op}" fill="none"/>`;
}
/** canteiro baixo com arbusto e flores (px de mundo) */
export function canteiro(x, w = 900, seed = 5) {
  return `<ellipse cx="${x}" cy="6" rx="${w * .55}" ry="24" fill="#000" opacity=".2"/>` + rc(x - w / 2, -150, w, 150, '#b9b1a2', { ow: 7, rx: 10 }) + rr(x - w / 2 + 10, -146, w - 20, 22, '#fff', .3) +
    rc(x - w / 2 + 20, -170, w - 40, 30, '#6b4a30', { ow: 5 }) + `<g transform="translate(0 -160)">${capim(x - w / 2 + 60, x + w / 2 - 60, seed, 9, 110)}${flores(x - w / 2 + 80, x + w / 2 - 80, seed + 1, 6)}</g>`;
}
/** banco de praça (px de mundo) */
export function banco(x, cor = '#9a5f34') {
  return `<ellipse cx="${x}" cy="6" rx="420" ry="22" fill="#000" opacity=".2"/>` + [-300, 300].map(dx => rc(x + dx - 16, -230, 32, 230, '#3b3d42', { ow: 5 })).join('') +
    rc(x - 380, -250, 760, 40, cor, { ow: 6, rx: 8 }) + rc(x - 380, -420, 760, 36, cor, { ow: 6, rx: 8 }) + rc(x - 380, -360, 760, 36, cor, { ow: 6, rx: 8 }) + rr(x - 370, -246, 740, 10, '#fff', .2);
}
/** linha pintada no chão ao longo de x, tracejada (faixa de rua) */
export function linhaChao2(cam, d, cor, w = 26) {
  const a = T(cam, cam.x * MUNDO.p(d) - 9000 / cam.z, d), b = T(cam, cam.x * MUNDO.p(d) + 9000 / cam.z, d);
  return `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}" stroke="${cor}" stroke-width="${f(w * cam.z * MUNDO.p(d))}" stroke-dasharray="${f(60 * cam.z * MUNDO.p(d))} ${f(50 * cam.z * MUNDO.p(d))}" opacity=".9"/>`;
}
