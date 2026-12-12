// Biblioteca de arte de cenário (SVG) no estilo da skill: contorno escuro, cores chapadas, sombra cel desenhada,
// texturas sutis. Coordenadas em px de mundo (300 px = 1 m no plano de referência) quando usadas com escala.js.
import { P, f, rng, closedPath, openPath, lerp, fs } from './util.js';
export const OL = '#16131c';

export const sh = (d, fill, { ow = 6, op = 1, extra = '' } = {}) =>
  `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${ow}" stroke-linejoin="round" opacity="${op}"/>${extra}`;
export const rc = (x, y, w, h, fill, { ow = 6, rx = 0, op = 1 } = {}) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" stroke="${ow ? OL : 'none'}" stroke-width="${ow}" opacity="${op}"/>`;
export const rr = (x, y, w, h, fill, op = 1, rx = 0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" opacity="${op}"/>`;
export const ln = (x1, y1, x2, y2, col = OL, w = 5, op = 1) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
export const pl = (pts, col = OL, w = 5, op = 1) => `<path d="${openPath(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

/** Gradientes e filtros compartilhados */
export function defs() {
  return `
  <linearGradient id="ceuDia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8fe8"/><stop offset=".6" stop-color="#6cc0f5"/><stop offset="1" stop-color="#bfe6fb"/></linearGradient>
  <linearGradient id="ceuTarde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6fd0"/><stop offset=".55" stop-color="#f3a66a"/><stop offset="1" stop-color="#ffd59a"/></linearGradient>
  <linearGradient id="ceuSeco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa6dc"/><stop offset=".6" stop-color="#e8d8a6"/><stop offset="1" stop-color="#f6dfa0"/></linearGradient>
  <linearGradient id="ceuCinza" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f7f92"/><stop offset="1" stop-color="#c3c7c4"/></linearGradient>
  <linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb9d8"/><stop offset="1" stop-color="#1d6f9a"/></linearGradient>
  <linearGradient id="cachoeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f4ff"/><stop offset="1" stop-color="#8fd3ee"/></linearGradient>
  <linearGradient id="lama" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5643a"/><stop offset="1" stop-color="#6e3d22"/></linearGradient>
  <radialGradient id="solG"><stop offset="0" stop-color="#fff6cf" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe38a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd36a" stop-opacity="0"/></radialGradient>
  <radialGradient id="luzQuente"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
  <radialGradient id="vapor"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <radialGradient id="vinhetaAzul" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#0a1430" stop-opacity="0"/><stop offset="1" stop-color="#0a1430" stop-opacity=".55"/></radialGradient>
  <radialGradient id="vinheta" cx=".5" cy=".45" r=".78"><stop offset=".62" stop-color="#1a0f14" stop-opacity="0"/><stop offset="1" stop-color="#1a0f14" stop-opacity=".38"/></radialGradient>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <pattern id="tijolo" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#c8693f"/><path d="M0 15H60M30 0V15M0 15V30M60 15V30" stroke="#8f4426" stroke-width="3"/></pattern>
  <pattern id="pedra" width="90" height="60" patternUnits="userSpaceOnUse"><rect width="90" height="60" fill="#9d9488"/><path d="M0 0h40v28H0zM44 0h46v22H44zM0 32h28v28H0zM32 32h58v28H32z" fill="#b2a99b" stroke="#6f675d" stroke-width="4"/></pattern>
  <pattern id="paralelepipedo" width="70" height="40" patternUnits="userSpaceOnUse"><rect width="70" height="40" fill="#8b8378"/><rect x="3" y="3" width="30" height="15" rx="5" fill="#a59c8f"/><rect x="38" y="3" width="29" height="15" rx="5" fill="#9e9588"/><rect x="-14" y="22" width="30" height="15" rx="5" fill="#a39a8c"/><rect x="20" y="22" width="30" height="15" rx="5" fill="#a89f92"/><rect x="54" y="22" width="30" height="15" rx="5" fill="#9b9285"/></pattern>
  <pattern id="ladrilho" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#c86a4a"/><rect width="40" height="40" fill="#b85d40"/><rect x="40" y="40" width="40" height="40" fill="#b85d40"/></pattern>
  <pattern id="madeira" width="200" height="40" patternUnits="userSpaceOnUse"><rect width="200" height="40" fill="#9a5f36"/><path d="M0 38H200M0 2H200" stroke="#6e3f20" stroke-width="3"/><path d="M20 14q40 -6 80 0t80 0" stroke="#7d4b28" stroke-width="2" fill="none"/></pattern>
  <pattern id="rachado" width="260" height="160" patternUnits="userSpaceOnUse"><rect width="260" height="160" fill="#d2a56a"/><path d="M0 40l50 10 30 -30 60 20 40 -20 80 10M70 50l-10 60 50 40M150 40l10 60 -40 30M190 20l20 70 50 20M10 120l60 -10M110 150l60 -10 40 10" stroke="#8a5a2c" stroke-width="5" fill="none" stroke-linejoin="round"/></pattern>`;
}

/** Nuvem cartoon (centro x,y, largura w) */
export function nuvem(x, y, w, op = 1) {
  const s = w / 300;
  const d = `M${f(x - 140 * s)} ${f(y + 20 * s)}C${f(x - 170 * s)} ${f(y - 20 * s)} ${f(x - 110 * s)} ${f(y - 40 * s)} ${f(x - 80 * s)} ${f(y - 25 * s)}C${f(x - 70 * s)} ${f(y - 80 * s)} ${f(x + 10 * s)} ${f(y - 85 * s)} ${f(x + 30 * s)} ${f(y - 40 * s)}C${f(x + 60 * s)} ${f(y - 70 * s)} ${f(x + 120 * s)} ${f(y - 50 * s)} ${f(x + 110 * s)} ${f(y - 10 * s)}C${f(x + 160 * s)} ${f(y - 10 * s)} ${f(x + 170 * s)} ${f(y + 25 * s)} ${f(x + 140 * s)} ${f(y + 25 * s)}Z`;
  return `<g opacity="${op}"><path d="${d}" fill="#fff" stroke="#9fc6e6" stroke-width="${f(5 * s)}"/><path d="M${f(x - 120 * s)} ${f(y + 18 * s)}L${f(x + 130 * s)} ${f(y + 18 * s)}" stroke="#d7ebf8" stroke-width="${f(14 * s)}" stroke-linecap="round"/></g>`;
}

/** Cadeia de montanhas (serra) – perfil com picos, vegetação e faces de sombra */
export function serra(x0, x1, base, alt, seed, cores = ['#5f9a62', '#447a4b', '#82b56f']) {
  const R = rng(seed); const pts = [P(x0, base)]; let x = x0;
  while (x < x1) { x += alt * (0.9 + R() * 1.6); pts.push(P(x, base - alt * (0.55 + R() * 0.45))); x += alt * (0.7 + R() * 1.3); pts.push(P(x, base - alt * (0.3 + R() * 0.3))); }
  pts.push(P(x1 + 400, base));
  const d = 'M' + pts.map(p => `${f(p.x)} ${f(p.y)}`).join('L') + 'Z';
  let faces = '';
  for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (a.y < b.y) faces += `<path d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}L${f(b.x)} ${f(base)}L${f(a.x + (b.x - a.x) * 0.2)} ${f(base)}Z" fill="${cores[1]}" opacity=".55"/>`; }
  let arv = '';
  for (let i = 0; i < 60; i++) { const xx = x0 + R() * (x1 - x0), yy = base - R() * alt * 0.25; arv += `<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(alt * (0.05 + R() * 0.08))}" fill="${cores[2]}" opacity=".5"/>`; }
  return `<clipPath id="serra${seed}"><path d="${d}"/></clipPath><path d="${d}" fill="${cores[0]}" stroke="${OL}" stroke-width="8" stroke-linejoin="round"/><g clip-path="url(#serra${seed})">${faces}${arv}</g>`;
}

/** Árvore de copa arredondada (base no chão em x, alturas em px) */
export function arvore(x, h, seed = 1, { cor = '#4f9a3c', corS = '#36752b', corL = '#7cc34f', tronco = '#7b4a2a' } = {}) {
  const R = rng(seed), w = h * 0.62;
  let s = `<path d="M${f(x - h * .05)} 0L${f(x - h * .035)} ${f(-h * .5)}L${f(x - h * .12)} ${f(-h * .62)}M${f(x - h * .035)} ${f(-h * .5)}L${f(x + h * .03)} ${f(-h * .66)}" stroke="${OL}" stroke-width="${f(h * .075)}" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M${f(x - h * .05)} 0L${f(x - h * .035)} ${f(-h * .5)}L${f(x - h * .12)} ${f(-h * .62)}M${f(x - h * .035)} ${f(-h * .5)}L${f(x + h * .03)} ${f(-h * .66)}" stroke="${tronco}" stroke-width="${f(h * .045)}" stroke-linecap="round" fill="none"/>`;
  const bolas = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; bolas.push([x + Math.cos(a) * w * .32, -h * .68 + Math.sin(a) * h * .2, w * (.2 + R() * .08)]); }
  bolas.push([x, -h * .7, w * .32]);
  s += `<g data-anim="vento" data-px="${f(x)}" data-py="${f(-h * .5)}" data-a="1.6" data-ph="${seed % 7}">`;
  s += bolas.map(([cx, cy, r]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + h * .012)}" fill="${OL}"/>`).join('');
  s += bolas.map(([cx, cy, r]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${cor}"/>`).join('');
  s += bolas.map(([cx, cy, r]) => `<circle cx="${f(cx + r * .2)}" cy="${f(cy + r * .25)}" r="${f(r * .75)}" fill="${corS}" opacity=".55"/>`).join('');
  s += bolas.slice(0, 6).map(([cx, cy, r]) => `<circle cx="${f(cx - r * .25)}" cy="${f(cy - r * .3)}" r="${f(r * .38)}" fill="${corL}" opacity=".8"/>`).join('');
  s += '</g>';
  return s;
}

/** Arbusto */
export function arbusto(x, w, h, seed = 2, cor = '#4c9440') {
  const R = rng(seed); let pts = [P(x - w / 2, 0)];
  for (let i = 0; i <= 6; i++) pts.push(P(x - w / 2 + w * i / 6, -h * (0.6 + R() * 0.4) * Math.sin(Math.PI * (0.1 + 0.8 * i / 6))));
  pts.push(P(x + w / 2, 0));
  return `<g data-anim="vento" data-px="${f(x)}" data-py="0" data-a="1.2" data-ph="${seed % 5}">` + sh(closedPath(pts, 1), cor, { ow: 5 }) + `<path d="${closedPath(pts, 1)}" fill="#2f6a2a" opacity=".3" transform="translate(${f(w * .06)} ${f(h * .12)}) scale(1)"/></g>`;
}

/** Prédio alto residencial: x esquerda, base no chão 0, largura, andares (3 m cada), paleta */
export function predio(x, w, andares, pal, seed = 1, { varanda = true, luzes = 0.25, pxm = 300 } = {}) {
  const R = rng(seed), ha = 3 * pxm, h = andares * ha;
  let s = rc(x, -h, w, h, pal.cor, { ow: 8 });
  s += rr(x + w * 0.72, -h, w * 0.28, h, pal.corS, 0.55);                       // face sombreada (luz da esquerda)
  s += rc(x - 0.3 * pxm, -h - 0.5 * pxm, w + 0.6 * pxm, 0.6 * pxm, pal.topo || pal.corS, { ow: 6 });
  if (pal.caixa) s += rc(x + w * 0.3, -h - 2.2 * pxm, w * 0.35, 1.7 * pxm, pal.corS, { ow: 6 });
  const nj = Math.max(2, Math.round(w / (1.9 * pxm)));
  for (let a = 1; a < andares; a++) {
    const y = -h + (a - 1) * ha + 0.2 * pxm;
    for (let j = 0; j < nj; j++) {
      const jx = x + (j + 0.5) * w / nj - 0.6 * pxm, lit = R() < luzes;
      s += rc(jx, y + 0.5 * pxm, 1.2 * pxm, 1.6 * pxm, lit ? '#ffd889' : pal.vidro || '#5a8fc4', { ow: 4 });
      s += rr(jx + 0.08 * pxm, y + 0.58 * pxm, 0.4 * pxm, 1.44 * pxm, '#fff', lit ? .25 : .18);
      if (varanda && j % 2 === 0) s += rc(jx - 0.15 * pxm, y + 1.55 * pxm, 1.5 * pxm, 0.6 * pxm, 'rgba(180,220,240,.55)', { ow: 4 }) + ln(jx - .15 * pxm, y + 1.55 * pxm, jx + 1.35 * pxm, y + 1.55 * pxm, pal.corS, 6);
    }
    s += ln(x, y + 2.75 * pxm, x + w, y + 2.75 * pxm, pal.corS, 5, .6);
  }
  // térreo com portaria/comércio
  s += rc(x + w * .08, -2.8 * pxm, w * .84, 2.8 * pxm, pal.terreo || '#3b4a5c', { ow: 6 });
  s += rc(x + w * .4, -2.4 * pxm, 1.6 * pxm, 2.4 * pxm, '#9fd1ef', { ow: 5 }) + ln(x + w * .4 + .8 * pxm, -2.4 * pxm, x + w * .4 + .8 * pxm, 0, OL, 4);
  return s;
}

/** Ônibus urbano (perfil, frente para +x), base no chão; passageiros = número de cabeças visíveis */
export function onibus(x, pxm, cor = '#f2b632', passageiros = 10, seed = 3, face = 1) {
  const L = 12 * pxm, H = 3.1 * pxm, R = rng(seed);
  let s = `<g transform="translate(${f(x)} 0) scale(${face} 1)">`;
  s += sh(`M${-L / 2} ${-0.35 * pxm}L${-L / 2} ${-H + .2 * pxm}Q${-L / 2} ${-H} ${-L / 2 + .3 * pxm} ${-H}L${L / 2 - .5 * pxm} ${-H}Q${L / 2} ${-H} ${L / 2} ${-H + .6 * pxm}L${L / 2} ${-0.35 * pxm}Z`, cor, { ow: 8 });
  s += rr(-L / 2, -1.1 * pxm, L, .5 * pxm, '#2c6db5');
  s += rr(-L / 2, -H, L, .35 * pxm, '#fff', .35);
  // janelas com passageiros apertados
  for (let i = 0; i < 6; i++) {
    const wx = -L / 2 + .5 * pxm + i * 1.75 * pxm;
    s += rc(wx, -H + .55 * pxm, 1.5 * pxm, 1.2 * pxm, '#9fd3f0', { ow: 5, rx: 10 });
    for (let k = 0; k < 2; k++) { const hx = wx + (.35 + k * .7) * pxm + (R() - .5) * 20, hy = -H + 1.35 * pxm;
      const pele = ['#f0c193', '#c98a5a', '#8d5a3b', '#e7b48a'][Math.floor(R() * 4)], cab = ['#3a2416', '#111', '#6b3e1f', '#caa05a'][Math.floor(R() * 4)];
      s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(.27 * pxm)}" fill="${pele}" stroke="${OL}" stroke-width="4"/><path d="M${f(hx - .27 * pxm)} ${f(hy - .02 * pxm)}A${f(.27 * pxm)} ${f(.27 * pxm)} 0 0 1 ${f(hx + .27 * pxm)} ${f(hy - .02 * pxm)}Z" fill="${cab}"/>`;
      s += `<rect x="${f(hx - .3 * pxm)}" y="${f(hy + .25 * pxm)}" width="${f(.6 * pxm)}" height="${f(.4 * pxm)}" fill="${['#d94b3c', '#3f7bd1', '#3ba55c', '#8e44ad'][Math.floor(R() * 4)]}"/>`; }
    s += rr(wx + 4, -H + .6 * pxm, .3 * pxm, 1.1 * pxm, '#fff', .3);
  }
  s += rc(L / 2 - .2 * pxm, -H + .55 * pxm, .2 * pxm, 1.6 * pxm, '#9fd3f0', { ow: 4 });
  s += rc(-L / 2 + 2 * pxm, -2.3 * pxm, .9 * pxm, 2 * pxm, '#7fb9de', { ow: 5 });
  s += `<rect x="${f(L / 2 - 2.6 * pxm)}" y="${f(-H - .05 * pxm)}" width="${f(2.2 * pxm)}" height="${f(.42 * pxm)}" rx="6" fill="#222" stroke="${OL}" stroke-width="4"/><text x="${f(L / 2 - 1.5 * pxm)}" y="${f(-H + .28 * pxm)}" font-family="Fredoka" font-weight="700" font-size="${f(.3 * pxm)}" fill="#ffb02e" text-anchor="middle">LOTADO</text>`;
  for (const rx of [-L / 2 + 2.4 * pxm, L / 2 - 2.4 * pxm]) s += roda(rx, -.5 * pxm, .5 * pxm);
  s += `</g>`;
  return s;
}
export const roda = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#222" stroke="${OL}" stroke-width="6"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .45)}" fill="#b9bcc2" stroke="${OL}" stroke-width="4"/>`;

/** Carro compacto (perfil), base no chão */
export function carro(x, pxm, cor = '#d94b3c', face = 1) {
  const L = 4.2 * pxm, H = 1.45 * pxm;
  let s = `<g transform="translate(${f(x)} 0) scale(${face} 1)">`;
  s += sh(`M${-L / 2} ${-.3 * pxm}L${-L / 2} ${-.85 * pxm}Q${-L / 2 + .1 * pxm} ${-1 * pxm} ${-L / 2 + .6 * pxm} ${-1 * pxm}L${-L / 2 + 1.1 * pxm} ${-H}L${L / 2 - 1.6 * pxm} ${-H}L${L / 2 - .9 * pxm} ${-1 * pxm}Q${L / 2} ${-.95 * pxm} ${L / 2} ${-.6 * pxm}L${L / 2} ${-.3 * pxm}Z`, cor, { ow: 7 });
  s += sh(`M${-L / 2 + 1.2 * pxm} ${-1 * pxm}L${-L / 2 + 1.35 * pxm} ${-1.33 * pxm}L${-.05 * pxm} ${-1.33 * pxm}L${-.05 * pxm} ${-1 * pxm}Z`, '#9fd3f0', { ow: 5 });
  s += sh(`M${.1 * pxm} ${-1 * pxm}L${.1 * pxm} ${-1.33 * pxm}L${L / 2 - 1.65 * pxm} ${-1.33 * pxm}L${L / 2 - 1.05 * pxm} ${-1 * pxm}Z`, '#9fd3f0', { ow: 5 });
  s += rr(-L / 2, -.62 * pxm, L, .08 * pxm, '#000', .2) + rc(L / 2 - .25 * pxm, -.85 * pxm, .2 * pxm, .15 * pxm, '#ffe9a6', { ow: 3 });
  s += roda(-L / 2 + .85 * pxm, -.32 * pxm, .32 * pxm) + roda(L / 2 - .85 * pxm, -.32 * pxm, .32 * pxm) + `</g>`;
  return s;
}

/** Casa colonial (cidade histórica): parede branca, cunhais e janelas coloridas, telhado de barro */
export function casaColonial(x, w, pxm, { sobrado = false, cor = '#f4efe4', moldura = '#2f6fb5', telhado = '#b8552f', seed = 1 } = {}) {
  const hp = (sobrado ? 6.4 : 3.6) * pxm, R = rng(seed);
  let s = rc(x, -hp, w, hp, cor, { ow: 7 });
  s += rr(x + w - .25 * pxm, -hp, .25 * pxm, hp, moldura) + rr(x, -hp, .25 * pxm, hp, moldura);
  s += rr(x, -.6 * pxm, w, .6 * pxm, '#d8cdb8');
  s += sh(`M${f(x - .4 * pxm)} ${f(-hp)}L${f(x + w * .5)} ${f(-hp - 1.5 * pxm)}L${f(x + w + .4 * pxm)} ${f(-hp)}Z`, telhado, { ow: 7 });
  for (let i = 0; i < 6; i++) s += ln(x + w * (i + .5) / 6, -hp - .1 * pxm, x + w * .5 + (i - 2.5) * w * .03, -hp - 1.35 * pxm, '#8e3c1e', 4, .5);
  const nj = Math.max(1, Math.floor(w / (1.9 * pxm)));
  const fileira = (yb, porta) => {
    for (let j = 0; j < nj; j++) {
      const jx = x + (j + .5) * w / nj;
      if (porta && j === Math.floor(nj / 2)) { s += rc(jx - .48 * pxm, yb - 2.3 * pxm, .96 * pxm, 2.3 * pxm, moldura, { ow: 6 }) + rc(jx - .38 * pxm, yb - 2.2 * pxm, .76 * pxm, 2.2 * pxm, '#7b4a2a', { ow: 4 }) + ln(jx, yb - 2.2 * pxm, jx, yb, OL, 4) + `<circle cx="${f(jx + .25 * pxm)}" cy="${f(yb - 1.05 * pxm)}" r="6" fill="#e5c24a"/>`; }
      else { s += rc(jx - .6 * pxm, yb - 2.3 * pxm, 1.2 * pxm, 1.3 * pxm, moldura, { ow: 6 }) + rc(jx - .48 * pxm, yb - 2.2 * pxm, .96 * pxm, 1.1 * pxm, R() > .5 ? '#5a3a24' : '#8fc6e8', { ow: 3 }) + ln(jx, yb - 2.2 * pxm, jx, yb - 1.1 * pxm, OL, 3); }
    }
  };
  fileira(0, true);
  if (sobrado) { fileira(-3.2 * pxm, false); s += rc(x + w * .15, -3.3 * pxm, w * .7, .15 * pxm, '#333', { ow: 3 }); for (let i = 0; i < 12; i++) s += ln(x + w * .15 + i * w * .7 / 11, -3.3 * pxm, x + w * .15 + i * w * .7 / 11, -2.7 * pxm, '#333', 4); s += ln(x + w * .15, -2.7 * pxm, x + w * .85, -2.7 * pxm, '#333', 5); }
  return s;
}

/** Igreja barroca (duas torres), base no chão, centro cx */
export function igreja(cx, pxm, s0 = 1) {
  const W = 14 * pxm * s0, H = 11 * pxm * s0, T = 3.4 * pxm * s0, TH = 17 * pxm * s0;
  let s = '';
  for (const sx of [-1, 1]) {
    const tx = cx + sx * (W / 2 - T / 2);
    s += rc(tx - T / 2, -TH, T, TH, '#f6f1e6', { ow: 8 }) + rr(tx - T / 2, -TH, T * .22, TH, '#e6d7bb') ;
    s += sh(`M${f(tx - T / 2 - .2 * pxm)} ${f(-TH)}Q${f(tx)} ${f(-TH - 3 * pxm * s0)} ${f(tx + T / 2 + .2 * pxm)} ${f(-TH)}Z`, '#e6dbc4', { ow: 7 });
    s += ln(tx, -TH - 2.2 * pxm * s0, tx, -TH - 3.4 * pxm * s0, OL, 8) + ln(tx - .35 * pxm, -TH - 3 * pxm * s0, tx + .35 * pxm, -TH - 3 * pxm * s0, OL, 8);
    s += `<circle cx="${f(tx)}" cy="${f(-TH + 2.6 * pxm * s0)}" r="${f(.75 * pxm * s0)}" fill="#fff" stroke="${OL}" stroke-width="6"/><path d="M${f(tx)} ${f(-TH + 2.6 * pxm * s0)}l0 -30 M${f(tx)} ${f(-TH + 2.6 * pxm * s0)}l22 8" stroke="${OL}" stroke-width="5"/>`;
    s += rc(tx - .55 * pxm, -TH + 4.4 * pxm * s0, 1.1 * pxm, 1.8 * pxm, '#3b6fb0', { ow: 5, rx: 30 });
  }
  s += rc(cx - W / 2 + T, -H, W - 2 * T, H, '#fbf7ee', { ow: 8 });
  s += sh(`M${f(cx - W / 2 + T)} ${f(-H)}Q${f(cx - W / 4)} ${f(-H - 1.5 * pxm)} ${f(cx)} ${f(-H - 3.2 * pxm * s0)}Q${f(cx + W / 4)} ${f(-H - 1.5 * pxm)} ${f(cx + W / 2 - T)} ${f(-H)}Z`, '#f2e9d6', { ow: 8 });
  s += rc(cx - 1.1 * pxm, -3.6 * pxm, 2.2 * pxm, 3.6 * pxm, '#3b6fb0', { ow: 7, rx: 0 }) + `<path d="M${f(cx - 1.1 * pxm)} ${f(-3.6 * pxm)}A${f(1.1 * pxm)} ${f(1.1 * pxm)} 0 0 1 ${f(cx + 1.1 * pxm)} ${f(-3.6 * pxm)}" fill="#3b6fb0" stroke="${OL}" stroke-width="7"/>` + ln(cx, -4.6 * pxm, cx, 0, OL, 5);
  s += `<circle cx="${f(cx)}" cy="${f(-H + 2 * pxm * s0)}" r="${f(.9 * pxm * s0)}" fill="#8fc6e8" stroke="${OL}" stroke-width="7"/>`;
  s += pl([P(cx - 3 * pxm, -5.5 * pxm), P(cx - 2 * pxm, -6.5 * pxm), P(cx + 2 * pxm, -6.5 * pxm), P(cx + 3 * pxm, -5.5 * pxm)], '#c8a24a', 10);
  return s;
}

/** Vaca malhada (perfil, frente +x), base no chão; px por metro */
export function vaca(x, pxm, seed = 1, face = 1, cabecaBaixa = 0) {
  const k = pxm / 300;
  let s = `<g transform="translate(${f(x)} 0) scale(${fs(face * k)} ${fs(k)})">`;
  s += ['-190', '-120', '120', '170'].map((lx, i) => rc(+lx - 18, -230, 36, 230, i % 2 ? '#e9e2d6' : '#f6f1e8', { ow: 6 }) + rc(+lx - 20, -30, 40, 30, '#3a2a22', { ow: 5 })).join('');
  s += sh('M-250 -420Q-260 -220 -200 -200L200 -200Q260 -210 250 -330Q240 -430 160 -440L-180 -450Q-245 -450 -250 -420Z', '#f7f2ea', { ow: 8 });
  const R = rng(seed);
  for (let i = 0; i < 4; i++) { const cx = -160 + R() * 300, cy = -380 + R() * 140; s += `<path d="${closedPath([P(cx - 50, cy), P(cx - 10, cy - 40), P(cx + 50, cy - 20), P(cx + 40, cy + 30), P(cx - 30, cy + 30)], 1)}" fill="#2b2420"/>`; }
  s += `<path d="M-250 -400Q-300 -380 -290 -300" stroke="${OL}" stroke-width="8" fill="none"/><circle cx="-290" cy="-295" r="14" fill="#2b2420"/>`;
  s += `<g transform="translate(240 ${f(-400 + cabecaBaixa * 260)}) rotate(${f(cabecaBaixa * 40)})">` + sh('M-20 -50Q40 -90 110 -60Q150 0 140 60Q120 110 60 100Q0 90 -20 30Z', '#f7f2ea', { ow: 8 }) +
    sh('M70 50Q140 40 150 80Q140 120 80 112Q50 100 70 50Z', '#f2b4b0', { ow: 6 }) + `<circle cx="70" cy="-10" r="11" fill="#111"/><circle cx="74" cy="-14" r="4" fill="#fff"/>` +
    sh('M0 -50Q-40 -90 -10 -100Q10 -80 20 -60Z', '#e8dcc6', { ow: 5 }) + sh('M30 -70Q20 -120 60 -110Q60 -90 50 -70Z', '#e8dcc6', { ow: 5 }) + `</g>`;
  s += `<ellipse cx="0" cy="-205" rx="60" ry="26" fill="#f2b4b0" stroke="${OL}" stroke-width="5"/></g>`;
  return s;
}

/** Cerca de madeira entre x0 e x1, base no chão, altura em px */
export function cerca(x0, x1, h, cor = '#a06a3c') {
  let s = '';
  for (let x = x0; x <= x1; x += h * 1.2) s += rc(x - h * .07, -h, h * .14, h, cor, { ow: 5 });
  s += rc(x0, -h * .8, x1 - x0, h * .12, cor, { ow: 5 }) + rc(x0, -h * .42, x1 - x0, h * .12, cor, { ow: 5 });
  return s;
}

/** Contorno de Minas Gerais (aproximação estilizada, ~unidade 1 = 1 px num quadro de 800×600) */
export const MG = [[105, 340], [140, 300], [190, 290], [215, 250], [270, 240], [300, 200], [350, 190], [380, 140], [430, 120], [470, 70], [520, 55], [560, 80], [600, 60],
  [650, 90], [700, 95], [720, 140], [690, 190], [705, 230], [680, 270], [700, 320], [670, 360], [640, 380], [610, 430], [560, 455], [520, 500], [470, 520], [430, 545],
  [380, 540], [340, 505], [300, 520], [270, 490], [230, 480], [200, 440], [160, 420], [120, 400], [90, 370]];
/** Brasil estilizado (aprox.) em quadro 1000×1000 e posição de MG dentro dele */
export const BRASIL = [[330, 70], [410, 40], [470, 90], [540, 70], [600, 110], [660, 150], [760, 200], [880, 260], [930, 330], [900, 400], [850, 450], [800, 560], [770, 640],
  [700, 700], [640, 720], [590, 800], [520, 880], [470, 940], [430, 900], [460, 830], [420, 780], [380, 720], [330, 660], [300, 600], [220, 560], [150, 500], [80, 470],
  [60, 400], [90, 330], [70, 260], [140, 220], [210, 180], [260, 120]];
export const polyD = (pts, sx = 1, sy = 1, ox = 0, oy = 0) => closedPath(pts.map(([x, y]) => P(ox + x * sx, oy + y * sy)), 0.6);
