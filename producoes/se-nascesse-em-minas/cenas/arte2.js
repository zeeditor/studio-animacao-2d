// Arte adicional de cenário (metros → px de mundo: 300 px = 1 m), mesma linguagem gráfica de arte.js.
import { P, f, rng, closedPath, openPath, lerp } from './util.js';
import { sh, rc, rr, ln, pl, OL, arvore, arbusto } from './arte.js';
const M = 300;

/** Casa térrea simples com porta (2,10 m) e janela (peitoril 1,05 m); x = esquerda, w em m */
export function casaTerrea(x, w, { cor = '#f2d16b', corS = '#d1ad48', telhado = '#c4623a', porta = '#3d6fb0', parede = 3.2, janelas = 1, placa = null, seed = 1 } = {}) {
  const W = w * M, Hp = parede * M; let s = rc(x, -Hp, W, Hp, cor, { ow: 7 });
  s += rr(x + W * .78, -Hp, W * .22, Hp, corS, .55) + rr(x, -.5 * M, W, .5 * M, corS, .6);
  s += sh(`M${f(x - .4 * M)} ${f(-Hp)}L${f(x + .2 * M)} ${f(-Hp - 1.1 * M)}L${f(x + W - .2 * M)} ${f(-Hp - 1.1 * M)}L${f(x + W + .4 * M)} ${f(-Hp)}Z`, telhado, { ow: 7 });
  for (let i = 0; i < Math.floor(w * 2.5); i++) s += ln(x + i * .4 * M, -Hp - .05 * M, x + .2 * M + i * .4 * M, -Hp - 1.05 * M, '#8e3c1e', 4, .45);
  const px = x + W * .22;
  s += rc(px, -2.1 * M, .85 * M, 2.1 * M, porta, { ow: 6 }) + rc(px + .1 * M, -1.95 * M, .65 * M, .8 * M, '#fff', { ow: 3, op: .25 }) + `<circle cx="${f(px + .7 * M)}" cy="${f(-1.05 * M)}" r="8" fill="#e5c24a" stroke="${OL}" stroke-width="3"/>`;
  for (let j = 0; j < janelas; j++) { const jx = x + W * (.55 + j * .25); s += rc(jx, -2.25 * M, 1.2 * M, 1.2 * M, '#7fb9de', { ow: 6 }) + ln(jx + .6 * M, -2.25 * M, jx + .6 * M, -1.05 * M, OL, 4) + ln(jx, -1.65 * M, jx + 1.2 * M, -1.65 * M, OL, 4) + rc(jx - .1 * M, -1.1 * M, 1.4 * M, .1 * M, '#e9e2d4', { ow: 4 }); }
  if (placa) s += placa;
  return s;
}

/** Aglomerado em encosta (favela): casas sobrepostas, tijolo, lajes, caixas d'água, escadarias */
export function encosta(x0, x1, base, alt, seed = 5) {
  const R = rng(seed); let s = sh(`M${x0} ${base}L${x0} ${base - alt * .3}Q${(x0 + x1) / 2} ${base - alt * 1.15} ${x1} ${base - alt * .5}L${x1} ${base}Z`, '#7aa35a', { ow: 10 });
  const casas = [];
  for (let i = 0; i < 70; i++) { const u = R(), x = lerp(x0 + 200, x1 - 600, u), topo = base - alt * (.3 + .75 * Math.sin(Math.PI * u) * (u < .5 ? 1 : .9)) * (.95 + R() * .1), y = lerp(base, topo + 3.2 * M, Math.pow(R(), .7)); casas.push([x, y]); }
  casas.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of casas) {
    const w = (3 + R() * 3) * M, h = (2.8 + R() * 3.2) * M;
    const cor = R() < .45 ? 'url(#tijolo)' : ['#f2d16b', '#e88a5a', '#8fc6e8', '#f4efe4', '#b7d77a', '#e86a6a'][Math.floor(R() * 6)];
    s += rc(x, y - h, w, h + 2 * M, cor, { ow: 8 }) + rr(x + w * .8, y - h, w * .2, h + 2 * M, '#000', .15);
    s += rc(x - .2 * M, y - h - .3 * M, w + .4 * M, .3 * M, '#bdb5a5', { ow: 6 });
    s += rc(x + w * .2, y - h * .62, .9 * M, .9 * M, R() < .3 ? '#ffd889' : '#4d6f8f', { ow: 5 });
    if (R() < .5) s += rc(x + w * .62, y - h * .6, .8 * M, 2 * M, '#5a3a24', { ow: 5 });
    if (R() < .4) s += rc(x + w * .5, y - h - 1.3 * M, 1 * M, 1 * M, '#3a7ec2', { ow: 6, rx: 10 });
  }
  return s;
}

/** Cachoeira: paredão de pedra, queda d'água (animada por t), poço e vegetação */
export function cachoeira(t, x, larg, alt) {
  const Rr = rng(11), pts = [P(x - larg * 2.6, 0)];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(P(x - larg * 2.2 + u * larg * 4.4 + (Rr() - .5) * larg * .3, -alt * (1.02 + Math.sin(u * Math.PI) * .12) - (Rr() * .14) * alt * (i % 2))); }
  pts.push(P(x + larg * 2.6, 0));
  let s = sh(closedPath(pts, .7), '#8a7f72', { ow: 10 });
  for (let i = 0; i < 16; i++) s += `<circle cx="${f(x - larg * 2.2 + Rr() * larg * 4.4)}" cy="${f(-alt * (1.05 + Rr() * .12))}" r="${f(larg * (.25 + Rr() * .3))}" fill="${Rr() > .5 ? '#4f9a3c' : '#3f8a38'}" stroke="${OL}" stroke-width="7"/>`;
  const R = rng(4);
  for (let i = 0; i < 18; i++) { const px = x + (R() - .5) * larg * 2.6, py = -R() * alt; s += `<path d="${closedPath([P(px - 160, py), P(px, py - 90), P(px + 170, py - 10), P(px + 60, py + 80)], .8)}" fill="#a2978a" stroke="#6b6157" stroke-width="5"/>`; }
  s += sh(`M${x - larg / 2} ${-alt}Q${x} ${-alt - 40} ${x + larg / 2} ${-alt}L${x + larg * .6} 0L${x - larg * .6} 0Z`, 'url(#cachoeira)', { ow: 8 });
  for (let i = 0; i < 14; i++) { const lx = x - larg * .45 + i * larg * .9 / 13, off = ((t * 900 + i * 137) % alt); s += `<path d="M${f(lx)} ${f(-alt + off)}l0 ${f(Math.min(260, alt - off))}" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>`; }
  for (let i = 0; i < 8; i++) { const a = t * 2 + i; s += `<circle cx="${f(x + Math.sin(a * 1.3) * larg * .55)}" cy="${f(-60 - Math.abs(Math.sin(a)) * 120)}" r="${f(60 + 30 * Math.sin(a * 2))}" fill="#fff" opacity=".55"/>`; }
  return s;
}

/** Rede de descanso entre dois esteios (pontos a, b em px), com flecha de caimento */
export function rede(a, b, flecha, cor = '#e8403a') {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + flecha;
  let s = `<path d="M${f(a.x)} ${f(a.y)}Q${f(mx)} ${f(my + flecha * .6)} ${f(b.x)} ${f(b.y)}" stroke="${OL}" stroke-width="12" fill="none"/>`;
  s += `<path d="M${f(a.x + (b.x - a.x) * .12)} ${f(a.y + flecha * .35)}Q${f(mx)} ${f(my + flecha * 1.05)} ${f(b.x - (b.x - a.x) * .12)} ${f(b.y + flecha * .35)}Q${f(mx)} ${f(my + flecha * .25)} ${f(a.x + (b.x - a.x) * .12)} ${f(a.y + flecha * .35)}Z" fill="${cor}" stroke="${OL}" stroke-width="8"/>`;
  for (let i = 1; i < 6; i++) s += `<path d="M${f(a.x + (b.x - a.x) * (.12 + i * .13))} ${f(a.y + flecha * .5)}l0 ${f(flecha * .55)}" stroke="#ffd23f" stroke-width="16" opacity=".8"/>`;
  return s;
}

/** Caminhão fora-de-estrada de mineração (perfil, frente +x), altura ~6 m, com minério */
export function caminhaoMina(x, carga = 1) {
  let s = `<g transform="translate(${f(x)} 0)">`;
  s += sh(`M${-6 * M} ${-2.2 * M}L${-6.4 * M} ${-4.6 * M}L${1.2 * M} ${-4.9 * M}L${1.6 * M} ${-2.2 * M}Z`, '#f2b632', { ow: 10 });
  if (carga > 0) s += `<path d="M${-6.1 * M} ${-4.6 * M}Q${-2.6 * M} ${-6.6 * M * carga} ${1.0 * M} ${-4.85 * M}Z" fill="#8a3e22" stroke="${OL}" stroke-width="8"/>` + `<circle cx="${-3 * M}" cy="${-5.4 * M}" r="40" fill="#5e2a16"/><circle cx="${-1.6 * M}" cy="${-5.1 * M}" r="30" fill="#5e2a16"/>`;
  s += rc(1.4 * M, -5.6 * M, 2.4 * M, 3.4 * M, '#f2b632', { ow: 10 }) + rc(1.8 * M, -5.2 * M, 1.6 * M, 1.2 * M, '#9fd3f0', { ow: 6 }) + rc(1.3 * M, -2.6 * M, 3 * M, .5 * M, '#333', { ow: 6 });
  s += rc(3.2 * M, -6.6 * M, .3 * M, 1.2 * M, '#333', { ow: 5 });
  for (const rx of [-4.2 * M, 2.4 * M]) s += `<circle cx="${rx}" cy="${-1.6 * M}" r="${1.6 * M}" fill="#222" stroke="${OL}" stroke-width="10"/><circle cx="${rx}" cy="${-1.6 * M}" r="${.7 * M}" fill="#f2b632" stroke="${OL}" stroke-width="8"/>`;
  return s + `</g>`;
}

/** Cava de mina a céu aberto em bancadas (terraços), cor de minério de ferro */
export function cavaMina(x0, x1, prof, n = 6) {
  // paredão da cava visto do chão: bancadas com bordas onduladas, tons mais claros/enevoados no alto,
  // rampa de acesso em diagonal e pedras/estrias de detalhe
  let s = ''; const w = x1 - x0, hb = prof / n;
  const cores = ['#9a4626', '#a8522e', '#b45f37', '#bf6d44', '#c97c54', '#d28c66', '#d99c7a', '#dfab8c'];
  const borda = (xa, xb, y, amp, sem) => {
    let d = '', N = 16;
    for (let j = 0; j <= N; j++) { const x = xa + (xb - xa) * j / N, yy = y + Math.sin(j * 1.7 + sem) * amp + Math.sin(j * .6 + sem * 2) * amp * .8; d += (j ? 'L' : '') + f(x) + ' ' + f(yy); }
    return d;
  };
  s += sh(`M${f(x0)} 2L${f(x0 + w * .1)} ${f(-prof)}L${f(x1 - w * .1)} ${f(-prof)}L${f(x1)} 2Z`, '#c47a52', { ow: 0 });
  for (let i = n - 1; i >= 0; i--) {
    const k = i / n, xa = x0 + w * k * .1, xb = x1 - w * k * .1, yb = -i * hb, yt = yb - hb;
    const cor = cores[Math.min(cores.length - 1, i)];
    // talude (face inclinada) + berma (topo plano)
    s += sh(`M${f(xa)} ${f(yb + 2)}L${borda(xa + w * .015, xb - w * .015, yt + hb * .28, hb * .05, i * 3.1).replace(/^/, '')}L${f(xb)} ${f(yb + 2)}Z`.replace('L' + f(xa + w * .015), 'L' + f(xa + w * .015)), cor, { ow: 7 });
    s += sh(`M${borda(xa + w * .015, xb - w * .015, yt + hb * .28, hb * .05, i * 3.1)}L${f(xb - w * .015)} ${f(yt + hb * .42)}L${f(xa + w * .015)} ${f(yt + hb * .42)}Z`, '#f0c09a', { op: .55 });
    // sombra na base do talude
    s += rr(xa, yb - hb * .14, xb - xa, hb * .14, '#5e2a16', .22);
    // estrias de erosão irregulares
    for (let j = 0; j < 22; j++) { const u = (j + .5 + Math.sin(j * 7.3 + i) * .35) / 22, x = xa + (xb - xa) * u, l = .35 + .3 * Math.abs(Math.sin(j * 2.1 + i)); s += ln(x, yb - hb * .15, x + w * .004, yb - hb * (.15 + l * .5), '#6e3018', 9, .3); }
    // pedras soltas
    for (let j = 0; j < 9; j++) { const x = xa + (xb - xa) * ((j * .113 + i * .27) % 1); s += `<ellipse cx="${f(x)}" cy="${f(yb - hb * .1)}" rx="${f(hb * .09)}" ry="${f(hb * .05)}" fill="#7d3a1e" stroke="${OL}" stroke-width="5" opacity=".8"/>`; }
  }
  // rampa de acesso em diagonal (estrada que sobe as bancadas)
  s += sh(`M${f(x0 + w * .38)} 0L${f(x0 + w * .6)} ${f(-prof * .92)}L${f(x0 + w * .64)} ${f(-prof * .92)}L${f(x0 + w * .44)} 0Z`, '#d9a070', { ow: 7, op: .92 });
  s += ln(x0 + w * .41, -hb * .2, x0 + w * .615, -prof * .9, '#b8784c', 12, .6);
  // névoa de poeira no alto
  s += rr(x0, -prof * 1.02, w, prof * .4, '#f4e2c8', .18);
  return s;
}

/** Árvore seca da caatinga/cerrado */
export function arvoreSeca(x, h, seed = 3) {
  const R = rng(seed); let s = '';
  const galho = (p, ang, len, w, n) => { if (n === 0 || len < 20) return; const q = P(p.x + Math.cos(ang) * len, p.y + Math.sin(ang) * len);
    s += `<path d="M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}" stroke="${OL}" stroke-width="${f(w + 8)}" stroke-linecap="round"/><path d="M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}" stroke="#8a6a4a" stroke-width="${f(w)}" stroke-linecap="round"/>`;
    galho(q, ang - .45 - R() * .3, len * .7, w * .65, n - 1); galho(q, ang + .4 + R() * .3, len * .66, w * .62, n - 1); };
  galho(P(x, 0), -Math.PI / 2, h * .42, h * .06, 5);
  return s;
}

/** Contador / ícones de interface */
export const iconeComentario = (k = 1) => `<g transform="scale(${k})"><path d="M-110 -80Q-110 -120 -70 -120L70 -120Q110 -120 110 -80L110 20Q110 60 70 60L-20 60L-70 110L-60 60L-70 60Q-110 60 -110 20Z" fill="#fff" stroke="${OL}" stroke-width="12" stroke-linejoin="round"/><circle cx="-45" cy="-30" r="16" fill="${OL}"/><circle cx="0" cy="-30" r="16" fill="${OL}"/><circle cx="45" cy="-30" r="16" fill="${OL}"/></g>`;
export const botaoSeguir = (k = 1, ok = 0) => `<g transform="scale(${k})"><rect x="-230" y="-70" width="460" height="140" rx="70" fill="${ok ? '#3bb36a' : '#e8403a'}" stroke="${OL}" stroke-width="12"/><text x="0" y="26" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="76" fill="#fff">${ok ? 'Seguindo ✓' : '+ Seguir'}</text></g>`;

/** Prato de comida mineira (centro, raio), tipo: tropeiro | frango | tutu | doce | queijo */
export function prato(x, y, r, tipo, seed = 1) {
  const R = rng(seed);
  let s = `<ellipse cx="${x}" cy="${y + r * .12}" rx="${r * 1.08}" ry="${r * .5}" fill="#000" opacity=".18"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .46}" fill="#f5f2ea" stroke="${OL}" stroke-width="8"/><ellipse cx="${x}" cy="${y - r * .03}" rx="${r * .78}" ry="${r * .34}" fill="#e7e1d3"/>`;
  if (tipo === 'tropeiro') { s += `<ellipse cx="${x}" cy="${y - r * .12}" rx="${r * .7}" ry="${r * .3}" fill="#b07a42" stroke="${OL}" stroke-width="6"/>`; for (let i = 0; i < 30; i++) s += `<circle cx="${f(x + (R() - .5) * r * 1.2)}" cy="${f(y - r * .12 + (R() - .5) * r * .45)}" r="${f(r * (.03 + R() * .03))}" fill="${['#5a3018', '#f2e6c8', '#3a8a3a', '#d6a24a', '#f2c94c'][i % 5]}"/>`; s += `<ellipse cx="${x + r * .25}" cy="${y - r * .3}" rx="${r * .2}" ry="${r * .12}" fill="#fff" stroke="${OL}" stroke-width="5"/><circle cx="${x + r * .25}" cy="${y - r * .3}" r="${r * .08}" fill="#ffc21a"/>`; }
  if (tipo === 'frango') { s += `<ellipse cx="${x}" cy="${y - r * .1}" rx="${r * .7}" ry="${r * .28}" fill="#e09a3c" stroke="${OL}" stroke-width="6"/>`; for (let i = 0; i < 4; i++) s += `<ellipse cx="${f(x - r * .4 + i * r * .27)}" cy="${f(y - r * .2)}" rx="${f(r * .16)}" ry="${f(r * .12)}" fill="#c9742a" stroke="${OL}" stroke-width="5"/>`; for (let i = 0; i < 10; i++) s += `<circle cx="${f(x + (R() - .5) * r * 1.1)}" cy="${f(y - r * .1 + (R() - .5) * r * .3)}" r="${f(r * .07)}" fill="#4a9a3a" stroke="${OL}" stroke-width="3"/><circle cx="${f(x + (R() - .5) * r * 1.1)}" cy="${f(y - r * .1 + (R() - .5) * r * .3)}" r="${f(r * .025)}" fill="#d9f2b0"/>`; }
  if (tipo === 'tutu') s += `<ellipse cx="${x}" cy="${y - r * .1}" rx="${r * .66}" ry="${r * .28}" fill="#6a4026" stroke="${OL}" stroke-width="6"/><path d="M${x - r * .5} ${y - r * .15}h${r * .9}" stroke="#f2c94c" stroke-width="${r * .08}" stroke-linecap="round"/><path d="M${x - r * .4} ${y}h${r * .7}" stroke="#d6352b" stroke-width="${r * .07}" stroke-linecap="round"/>`;
  if (tipo === 'doce') s += `<path d="M${x - r * .5} ${y - r * .4}L${x + r * .5} ${y - r * .4}L${x + r * .42} ${y - r * .02}Q${x} ${y + r * .1} ${x - r * .42} ${y - r * .02}Z" fill="#fffdf6" stroke="${OL}" stroke-width="6"/><ellipse cx="${x}" cy="${y - r * .4}" rx="${r * .5}" ry="${r * .12}" fill="#a8622a" stroke="${OL}" stroke-width="5"/>`;
  if (tipo === 'queijo') s += `<path d="M${x - r * .55} ${y - r * .15}L${x - r * .5} ${y - r * .48}Q${x} ${y - r * .65} ${x + r * .5} ${y - r * .48}L${x + r * .55} ${y - r * .15}Q${x} ${y} ${x - r * .55} ${y - r * .15}Z" fill="#fbf3d6" stroke="${OL}" stroke-width="6"/><ellipse cx="${x}" cy="${y - r * .48}" rx="${r * .5}" ry="${r * .13}" fill="#fffbea" stroke="${OL}" stroke-width="4"/><path d="M${x + r * .1} ${y - r * .44}L${x + r * .55} ${y - r * .2}L${x + r * .5} ${y - r * .48}Z" fill="#f2e3a8" stroke="${OL}" stroke-width="4"/>`;
  return s;
}

/** Caminhão-pipa (perfil, frente +x) */
export function caminhaoPipa(x) {
  let s = `<g transform="translate(${f(x)} 0)">`;
  s += `<rect x="${-4 * M}" y="${-2.9 * M}" width="${4.6 * M}" height="${1.9 * M}" rx="${.9 * M}" fill="#e9eef2" stroke="${OL}" stroke-width="9"/><rect x="${-4 * M}" y="${-2.2 * M}" width="${4.6 * M}" height="${.4 * M}" fill="#3a7ec2"/><text x="${-1.7 * M}" y="${-1.25 * M}" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="${.42 * M}" fill="#3a7ec2">ÁGUA</text>`;
  s += rc(.8 * M, -2.8 * M, 1.7 * M, 2.1 * M, '#d94b3c', { ow: 9 }) + rc(1.3 * M, -2.6 * M, 1.0 * M, .8 * M, '#9fd3f0', { ow: 6 }) + rc(-4.2 * M, -1.1 * M, 6.8 * M, .35 * M, '#333', { ow: 6 });
  for (const rx of [-3 * M, -1.6 * M, 1.7 * M]) s += `<circle cx="${rx}" cy="${-.5 * M}" r="${.5 * M}" fill="#222" stroke="${OL}" stroke-width="7"/><circle cx="${rx}" cy="${-.5 * M}" r="${.2 * M}" fill="#b9bcc2"/>`;
  return s + `</g>`;
}
