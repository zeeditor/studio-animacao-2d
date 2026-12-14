// Ambientação cinematográfica: luz, atmosfera, partículas, vida no cenário e set dressing.
// Elementos "mundo" são autorados em cm (chão y = 0); elementos "tela" usam coordenadas 1080×1920.
import { P, f, lerp, clamp, rad, OL, cel, forma, tubo, circ, elip, g, tr, rng, wob, suave } from './util.js';
import { shade, brilhoRadial, gradV, txt } from './cenarios.js';

// ------------------------------------------------------------------ DEFS globais (texturas e filtros)
export const DEFS_AMB = (() => {
  const r = rng(77);
  let reboco = '';
  for (let i = 0; i < 70; i++) reboco += `<circle cx="${f(r() * 160)}" cy="${f(r() * 160)}" r="${f(0.6 + r() * 2.2)}" fill="${r() < 0.5 ? '#000' : '#fff'}" opacity="${f(0.05 + r() * 0.08)}"/>`;
  for (let i = 0; i < 6; i++) { const x = r() * 160, y = r() * 160; reboco += `<path d="M${f(x)} ${f(y)}q${f(6 + r() * 8)} ${f(-3 + r() * 6)} ${f(14 + r() * 10)} ${f(r() * 4)}" stroke="#000" stroke-width=".8" fill="none" opacity=".08"/>`; }
  let areia = '';
  for (let i = 0; i < 90; i++) areia += `<circle cx="${f(r() * 120)}" cy="${f(r() * 120)}" r="${f(0.5 + r() * 1.3)}" fill="${r() < 0.6 ? '#8A6A3A' : '#FFFFFF'}" opacity="${f(0.12 + r() * 0.2)}"/>`;
  let madeira = '';
  for (let i = 0; i < 8; i++) madeira += `<path d="M0 ${f(6 + i * 12 + r() * 4)}Q60 ${f(i * 12 + r() * 8)} 120 ${f(6 + i * 12 + r() * 4)}" stroke="#3A2416" stroke-width="${f(0.8 + r())}" fill="none" opacity=".18"/>`;
  return `<defs>
<pattern id="textura" width="160" height="160" patternUnits="userSpaceOnUse">${reboco}</pattern>
<pattern id="txAreia" width="120" height="120" patternUnits="userSpaceOnUse">${areia}</pattern>
<pattern id="txMadeira" width="120" height="100" patternUnits="userSpaceOnUse">${madeira}</pattern>
<filter id="dof1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter>
<filter id="dof2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.2"/></filter>
<filter id="dof3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="luzNoite"><feColorMatrix type="matrix" values=".72 0 .08 0 0  0 .74 .1 0 0  .05 .1 .95 0 .02  0 0 0 1 0"/></filter>
<filter id="luzFogo"><feColorMatrix type="matrix" values="1.05 .08 0 0 .03  0 .9 0 0 .01  0 0 .72 0 0  0 0 0 1 0"/></filter>
<filter id="luzPorDoSol"><feColorMatrix type="matrix" values="1.04 .06 0 0 .02  0 .94 0 0 0  0 0 .8 0 0  0 0 0 1 0"/></filter>
<filter id="luzSombra"><feColorMatrix type="matrix" values=".8 0 0 0 0  0 .82 0 0 0  0 0 .9 0 .01  0 0 0 1 0"/></filter>
</defs>`;
})();

// ------------------------------------------------------------------ TEMPO GLOBAL (câmera na mão)
let _T = 0;
export const setT = t => { _T = t; };
export const tempo = () => _T;
/** Deriva suave de câmera na mão (cm do mundo; multiplicar pela intensidade). */
export const mao = (k = 1) => ({ x: wob(_T, 31, 6) * k, y: wob(_T * 0.8, 47, 4) * k });

// ------------------------------------------------------------------ LUZ E ATMOSFERA (tela)
/** Raios de luz volumétricos saindo de (x,y). */
export function raios(x, y, t, { n = 7, ang = 110, abre = 50, comp = 2400, cor = '#FFF4C8', op = 0.16, seed = 1 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = rad(ang - abre / 2 + (i + r() * 0.6) * abre / n), w = rad(1.2 + r() * 3.2);
    const o = op * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (0.5 + r() * 0.6) + i * 1.7)));
    s += `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(a0) * comp)} ${f(y + Math.sin(a0) * comp)}L${f(x + Math.cos(a0 + w) * comp)} ${f(y + Math.sin(a0 + w) * comp)}Z" fill="${cor}" opacity="${f(o)}"/>`;
  }
  return `<g style="mix-blend-mode:screen">${s}</g>`;
}
/** Faixa de névoa / bruma (tela). */
export function nevoa(y, h, cor = '#FFFFFF', op = 0.35) {
  return gradV([[0, cor + '00'], [0.5, cor], [1, cor + '00']], -40, y - h / 2, 1160, h, `opacity="${op}"`);
}
/** Gradação final de cor da cena (tela): luz-chave radial + sombra de base + tonalidade. */
export function gradacao({ chave = [540, 500], cor = '#FFE7B0', op = 0.22, base = '#140C24', opBase = 0.28, tom = null, opTom = 0.08 } = {}) {
  let s = `<g style="mix-blend-mode:soft-light">${brilhoRadial(chave[0], chave[1], 1300, cor, op * 2.2)}</g>`;
  s += gradV([[0, base + '00'], [0.62, base + '00'], [1, base]], 0, 0, 1080, 1920, `opacity="${opBase}"`);
  if (tom) s += `<rect width="1080" height="1920" fill="${tom}" opacity="${opTom}" style="mix-blend-mode:multiply"/>`;
  return s;
}
/** Partículas flutuantes (poeira, pólen, brasas, vaga-lumes, areia). Coordenadas de tela, ou mundo se passar área. */
export function particulas(t, { seed = 1, n = 30, x0 = 0, x1 = 1080, y0 = 200, y1 = 1700, cor = '#FFF6D8', tam = [1.5, 4], vel = 20, sobe = 0.3, op = 0.6, brilho = false, vento = 0 } = {}) {
  const r = rng(seed); let s = '';
  const H = y1 - y0, Wd = x1 - x0;
  for (let i = 0; i < n; i++) {
    const bx = r(), by = r(), sz = lerp(tam[0], tam[1], r()), ph = r() * 10, sp = 0.5 + r();
    const x = x0 + ((bx * Wd + t * (vento + Math.sin(ph) * 4) * sp + Math.sin(t * 0.7 * sp + ph) * 18) % Wd + Wd) % Wd;
    const y = y0 + ((by * H - t * vel * sobe * sp + Math.cos(t * 0.5 * sp + ph) * 14) % H + H) % H;
    const pisc = 0.5 + 0.5 * Math.sin(t * 2.3 * sp + ph * 3);
    const o = op * (brilho ? pisc : 0.55 + 0.45 * pisc);
    if (brilho) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz * 3.2)}" fill="${cor}" opacity="${f(o * 0.25)}"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="${cor}" opacity="${f(o)}"/>`;
  }
  return s;
}
/** Bokeh (círculos de luz desfocados) para closes e fundos. */
export function bokeh(t, { seed = 3, n = 14, cores = ['#FFE7A0', '#FFB36B', '#FFFFFF'], x0 = 0, x1 = 1080, y0 = 150, y1 = 1300, r0 = 30, r1 = 90, op = 0.25 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()) + Math.sin(t * 0.3 + i) * 12, y = lerp(y0, y1, r()) + Math.cos(t * 0.25 + i * 2) * 10, rr = lerp(r0, r1, r()), c = cores[i % cores.length];
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c}" opacity="${f(op * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 1.3)))}"/>` +
      `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="none" stroke="${c}" stroke-width="3" opacity="${f(op * 0.8)}"/>`;
  }
  return `<g style="mix-blend-mode:screen">${s}</g>`;
}
/** Estrelas cintilantes (tela). */
export function estrelas(t, { seed = 5, n = 60, y1 = 900, op = 0.9 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * 1080, y = r() * y1, sz = 0.8 + r() * 2.2, k = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + r() * 1.6) + i));
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="#FFF8E0" opacity="${f(op * k)}"/>`;
    if (sz > 2.4) s += `<path d="M${f(x - sz * 3)} ${f(y)}H${f(x + sz * 3)}M${f(x)} ${f(y - sz * 3)}V${f(y + sz * 3)}" stroke="#FFF8E0" stroke-width=".8" opacity="${f(op * k * 0.6)}"/>`;
  }
  return s;
}
/** Lua com halo e crateras. */
export function lua(x, y, r, t = 0) {
  return brilhoRadial(x, y, r * 4, '#DDE6FF', 0.35) + circ(x, y, r, '#FFF6D6', 2.5) + circ(x - r * 0.3, y - r * 0.2, r * 0.18, '#EDE2BC', 0) + circ(x + r * 0.25, y + r * 0.3, r * 0.12, '#EDE2BC', 0) + circ(x + r * 0.35, y - r * 0.35, r * 0.08, '#EDE2BC', 0);
}

// ------------------------------------------------------------------ VIDA NO CENÁRIO (mundo)
/** Bando de pássaros batendo asas (mundo ou tela). */
export function passaros(t, { seed = 1, n = 5, x0 = -400, y0 = -700, vx = 40, esp = 60, cor = '#2A2A36', s = 1 } = {}) {
  const r = rng(seed); let o = '';
  for (let i = 0; i < n; i++) {
    const dx = (i - n / 2) * esp + r() * 30, dy = Math.abs(i - n / 2) * esp * 0.45 + r() * 20;
    const x = x0 + dx + t * vx, y = y0 + dy + Math.sin(t * 1.3 + i) * 8;
    const bat = Math.sin(t * 9 + i * 1.7), a = 10 + bat * 9;
    o += `<path d="M${f(x - 14 * s)} ${f(y - a * 0.5 * s)}Q${f(x - 6 * s)} ${f(y - a * 0.2 * s)} ${f(x)} ${f(y + 2 * s)}Q${f(x + 6 * s)} ${f(y - a * 0.2 * s)} ${f(x + 14 * s)} ${f(y - a * 0.5 * s)}" stroke="${cor}" stroke-width="${f(3 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return o;
}
/** Tufos de capim balançando ao vento. */
export function capim(x0, x1, t, { seed = 1, n = 18, h = [30, 70], cor = '#4E9A48', y = 0, esc = 1 } = {}) {
  const r = rng(seed); let o = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + r() * 0.8) / n), hh = lerp(h[0], h[1], r()) * esc, c = shade(cor, (r() - 0.5) * 0.25), yy = y + r() * 10;
    let d = '';
    for (let j = 0; j < 5; j++) { const a = (j - 2) * 0.28 + wob(t, i + j * 3.1, 0.12) + Math.sin(t * 1.6 + x * 0.01) * 0.1; const L = hh * (0.7 + 0.3 * Math.cos((j - 2) * 0.6));
      const tx = x + Math.sin(a) * L, ty = yy - Math.cos(a) * L;
      d += `M${f(x - 4 + j * 2)} ${f(yy)}Q${f(x + Math.sin(a) * L * 0.4)} ${f(yy - L * 0.6)} ${f(tx)} ${f(ty)}`; }
    o += `<path d="${d}" stroke="${OL}" stroke-width="${f(5.5 * esc)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${f(3 * esc)}" fill="none" stroke-linecap="round"/>`;
  }
  return o;
}
/** Árvore frondosa (mangueira / cajueiro) com copa que respira ao vento. */
export function arvore(x, h, t, { seed = 1, cor = '#3E8E4E', tronco = '#7A5234', frutas = null, larg = 1 } = {}) {
  const r = rng(seed), sw = wob(t, seed, 4);
  let s = tubo([P(x, 0), P(x + 6, -h * 0.35), P(x - 4, -h * 0.6)], 34 * larg, tronco, 2.2);
  s += tubo([P(x + 2, -h * 0.45), P(x + 70 * larg, -h * 0.68)], 14, tronco, 2) + tubo([P(x - 2, -h * 0.5), P(x - 64 * larg, -h * 0.7)], 12, tronco, 2);
  const cs = [];
  for (let i = 0; i < 9; i++) { const a = rad(-180 + i * 22.5), rr = (h * 0.3) * larg; cs.push([x + Math.cos(a) * rr * 1.1 + sw * (i % 3), -h * 0.78 + Math.sin(a) * rr * 0.62, rr * (0.42 + r() * 0.22)]); }
  cs.push([x + sw, -h * 0.8, h * 0.3 * larg]);
  let o = '', fl = '', hi = '';
  for (const [cx, cy, rr] of cs) {
    const bx = cx + Math.sin(t * 1.4 + cx * 0.01) * 3;
    o += `<circle cx="${f(bx)}" cy="${f(cy)}" r="${f(rr)}" fill="${OL}" stroke="${OL}" stroke-width="4.4"/>`;
    fl += `<circle cx="${f(bx)}" cy="${f(cy)}" r="${f(rr)}" fill="${shade(cor, -0.12)}"/>`;
    hi += `<circle cx="${f(bx - rr * 0.22)}" cy="${f(cy - rr * 0.28)}" r="${f(rr * 0.62)}" fill="${cor}"/><circle cx="${f(bx - rr * 0.35)}" cy="${f(cy - rr * 0.42)}" r="${f(rr * 0.26)}" fill="${shade(cor, 0.18)}"/>`;
  }
  s += o + fl + hi;
  if (frutas) { const rf = rng(seed + 9); for (let i = 0; i < 9; i++) s += circ(x + (rf() - 0.5) * h * 0.5 * larg, -h * (0.62 + rf() * 0.3), 7, frutas, 1.6); }
  return s;
}
/** Fios elétricos com leve balanço (entre postes). */
export function fios(x0, x1, y, t, { n = 3, flecha = 60, cor = '#2B2B33', passarinhos = 0, seed = 2 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) { const yy = y + i * 16, fl = flecha + Math.sin(t * 1.1 + i) * 3;
    s += `<path d="M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + fl * 2)} ${f(x1)} ${f(yy)}" stroke="${cor}" stroke-width="2.4" fill="none"/>`; }
  const r = rng(seed);
  for (let i = 0; i < passarinhos; i++) { const k = 0.2 + r() * 0.6, x = lerp(x0, x1, k), yy = y + 2 * flecha * 2 * k * (1 - k) * 1 - 2;
    const bob = Math.max(0, Math.sin(t * 3 + i * 2)) * 3;
    s += g(tr(x, yy - bob), elip(0, -9, 8, 7, '#3A3A48', 1.6) + circ(6, -15, 5, '#3A3A48', 1.6) + `<path d="M10 -15l6 1-6 2z" fill="#E8A33C"/>` + `<path d="M-8 -7l-8 4" stroke="${OL}" stroke-width="3"/>`); }
  return s;
}
/** Varal com roupas balançando. */
export function varal(x0, x1, y, t, { cores = ['#E2463C', '#F4F1EA', '#2D7FD0', '#F4C430', '#7A4FA0'], n = 5 } = {}) {
  let s = `<path d="M${f(x0)} ${f(y)}Q${f((x0 + x1) / 2)} ${f(y + 30)} ${f(x1)} ${f(y)}" stroke="#5B4B3E" stroke-width="2.4" fill="none"/>`;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.6) / (n + 0.2), x = lerp(x0, x1, k), yy = y + 30 * 4 * k * (1 - k) * 0.5 + 2, sw = Math.sin(t * 2.2 + i * 1.3) * 7, c = cores[i % cores.length];
    if (i % 2) s += forma(`M${f(x - 28)} ${f(yy)}H${f(x + 28)}L${f(x + 30 + sw)} ${f(yy + 34)}H${f(x + 14 + sw)}L${f(x + 14 + sw * 0.8)} ${f(yy + 70)}H${f(x - 14 + sw * 0.8)}L${f(x - 14 + sw)} ${f(yy + 34)}H${f(x - 30 + sw)}Z`, c, 1.8);
    else s += forma(`M${f(x - 22)} ${f(yy)}H${f(x + 22)}L${f(x + 24 + sw)} ${f(yy + 60)}H${f(x - 24 + sw)}Z`, c, 1.8);
    s += `<path d="M${f(x - 12)} ${f(yy - 4)}v8M${f(x + 12)} ${f(yy - 4)}v8" stroke="#C9A06A" stroke-width="3"/>`;
  }
  return s;
}
/** Vaso com planta (folhagem que respira). */
export function vaso(x, s = 1, t = 0, { cor = '#C9573F', folha = '#3E9B57', seed = 1, flores = null } = {}) {
  let o = forma(`M-30 -60H30L22 0H-22Z`, cor, 2) + forma(`M-34 -66H34V-56H-34Z`, shade(cor, 0.1), 2);
  for (let i = 0; i < 7; i++) { const a = rad(-90 + (i - 3) * 24 + wob(t, seed + i, 5)), L = 52 + (i % 2) * 14;
    const tip = P(Math.cos(a) * L, -62 + Math.sin(a) * L);
    o += forma(`M0 -62Q${f(tip.x * 0.5 - 10)} ${f(-62 + (tip.y + 62) * 0.5)} ${f(tip.x)} ${f(tip.y)}Q${f(tip.x * 0.5 + 10)} ${f(-62 + (tip.y + 62) * 0.5)} 0 -62Z`, i % 2 ? folha : shade(folha, 0.15), 1.6); }
  if (flores) for (let i = 0; i < 3; i++) { const a = rad(-90 + (i - 1) * 40 + wob(t, seed + i, 4)); o += circ(Math.cos(a) * 48, -62 + Math.sin(a) * 48, 8, flores, 1.6) + circ(Math.cos(a) * 48, -62 + Math.sin(a) * 48, 3, '#F4C430', 0); }
  return g(tr(x, 0, s), o);
}
/** Cerca de madeira rústica. */
export function cerca(x0, x1, { h = 110, esp = 70, cor = '#8C6A45' } = {}) {
  let s = forma(`M${f(x0)} ${f(-h * 0.75)}H${f(x1)}V${f(-h * 0.75 + 10)}H${f(x0)}Z`, shade(cor, 0.08), 1.8) + forma(`M${f(x0)} ${f(-h * 0.35)}H${f(x1)}V${f(-h * 0.35 + 10)}H${f(x0)}Z`, shade(cor, 0.08), 1.8);
  for (let x = x0; x <= x1; x += esp) s += forma(`M${f(x - 7)} 0V${f(-h + 6)}L${f(x)} ${f(-h)}L${f(x + 7)} ${f(-h + 6)}V0Z`, cor, 1.8);
  return s;
}
/** Multidão em silhueta que balança (festa). */
export function multidao(x0, x1, t, { seed = 1, n = 12, cor = '#20132E', alt = [150, 185], ritmo = 6, braco = 0.5 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, (i + r() * 0.7) / n), h = lerp(alt[0], alt[1], r()), ph = r() * 6, b = Math.max(0, Math.sin(t * ritmo + ph)) * 8, lean = Math.sin(t * ritmo * 0.5 + ph) * 4;
    let p = `<path d="M-26 0V${f(-h * 0.52)}Q-26 ${f(-h * 0.7)} 0 ${f(-h * 0.7)}Q26 ${f(-h * 0.7)} 26 ${f(-h * 0.52)}V0Z" fill="${cor}"/>` + `<circle cx="0" cy="${f(-h * 0.82)}" r="${f(h * 0.12)}" fill="${cor}"/>`;
    if (r() < braco) { const up = Math.sin(t * ritmo + ph) > 0; p += `<path d="M18 ${f(-h * 0.62)}L${up ? 34 : 40} ${f(-h * (up ? 1.0 : 0.5))}" stroke="${cor}" stroke-width="12" stroke-linecap="round"/>`; }
    s += g(`translate(${f(x)} ${f(-b)}) rotate(${f(lean)})`, p);
  }
  return s;
}
/** Fogos de artifício (tela ou mundo). */
export function fogos(t, x, y, t0, { cor = '#F4C430', r = 120, n = 18, dur = 1.6 } = {}) {
  const k = ((t - t0) % dur + dur) % dur / dur;
  if (k < 0.15) { const kk = k / 0.15; return `<path d="M${f(x)} ${f(y + 300 * (1 - kk))}v26" stroke="${cor}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`; }
  const e = (k - 0.15) / 0.85, rr = r * (1 - Math.pow(1 - e, 3)), op = 1 - e;
  let s = brilhoRadial(x, y, rr * 1.3, cor, 0.25 * op);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x1 = x + Math.cos(a) * rr, y1 = y + Math.sin(a) * rr + e * e * 40;
    s += `<path d="M${f(x + Math.cos(a) * rr * 0.7)} ${f(y + Math.sin(a) * rr * 0.7 + e * e * 30)}L${f(x1)} ${f(y1)}" stroke="${cor}" stroke-width="3" stroke-linecap="round" opacity="${f(op)}"/>` + `<circle cx="${f(x1)}" cy="${f(y1)}" r="3" fill="#FFF8E0" opacity="${f(op)}"/>`; }
  return s;
}
/** Gaivota planando (asas em arco). */
export function gaivota(x, y, t, s = 1, seed = 1) {
  const a = Math.sin(t * 3 + seed) * 8;
  return g(tr(x, y + Math.sin(t * 1.2 + seed) * 10, s), `<path d="M-40 ${f(-a)}Q-20 ${f(-18 - a)} 0 0Q20 ${f(-18 - a)} 40 ${f(-a)}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-40 ${f(-a)}Q-20 ${f(-18 - a)} 0 0Q20 ${f(-18 - a)} 40 ${f(-a)}" stroke="#F4F6F8" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
}
/** Barco a vela distante. */
export function veleiro(x, y, t, s = 1, cor = '#F4F1EA') {
  const b = Math.sin(t * 1.4 + x) * 2;
  return g(`translate(${f(x)} ${f(y + b)}) scale(${s}) rotate(${f(b)})`, forma(`M-50 0H50L36 18H-36Z`, '#7A4E2E', 2) + tubo([P(0, 0), P(0, -90)], 3, '#5E3B22', 1.4) + forma(`M2 -86Q40 -50 34 -6H2Z`, cor, 2) + forma(`M-2 -70Q-30 -40 -28 -8H-2Z`, shade(cor, -0.08), 2));
}
/** Lampião colonial de parede (com halo animado). */
export function lampiao(x, y, t, aceso = 1) {
  let s = `<path d="M${f(x)} ${f(y)}h-26" stroke="#2A2A33" stroke-width="4"/>` + forma(`M${f(x - 40)} ${f(y - 10)}h28l-4 44h-20z`, '#2A2A33', 2);
  s += `<rect x="${f(x - 36)}" y="${f(y - 4)}" width="20" height="32" fill="${aceso ? '#FFE9A8' : '#7D8A99'}" opacity=".95"/>` + forma(`M${f(x - 44)} ${f(y - 10)}h36l-18 -14z`, '#2A2A33', 2);
  if (aceso) s += brilhoRadial(x - 26, y + 12, 110 + Math.sin(t * 9) * 4, '#FFD98A', 0.45 * aceso);
  return s;
}
/** Vaso de flores em sacada / floreira. */
export function floreira(x, y, w, t, seed = 1) {
  const r = rng(seed); let s = forma(`M${f(x - w / 2)} ${f(y)}h${f(w)}v22h${f(-w)}z`, '#8C5A35', 1.8);
  for (let i = 0; i < 6; i++) { const xx = x - w / 2 + 10 + i * (w - 20) / 5, a = wob(t, seed + i, 3);
    s += circ(xx + a, y - 8, 12, i % 2 ? '#3E9B57' : '#4FB168', 1.6); if (r() < 0.6) s += circ(xx + a + 4, y - 14, 5, ['#E2463C', '#F08BB0', '#F4C430'][i % 3], 1.2); }
  return s;
}
/** Sombra projetada no chão (parelelogramo suave), para casas/árvores. */
export function sombraProj(x0, x1, comp = 120, desl = -60, op = 0.16) {
  return `<path d="M${f(x0)} 0H${f(x1)}L${f(x1 + desl)} ${f(comp)}H${f(x0 + desl)}Z" fill="#1c1720" opacity="${op}"/>`;
}
/** Poça d'água com reflexo de céu. */
export function poca(x, y, w, t, cor = '#9CC3D6') {
  return elip(x, y, w, w * 0.16, shade(cor, -0.2), 0, 'opacity=".85"') + elip(x - w * 0.1, y - 2, w * 0.72, w * 0.08, cor, 0, 'opacity=".8"') +
    `<path d="M${f(x - w * 0.4)} ${f(y - 1)}h${f(w * 0.3 + Math.sin(t * 2) * 6)}" stroke="#F4FBFF" stroke-width="2.4" opacity=".7" stroke-linecap="round"/>`;
}
/** Pedras/seixos e detalhes de chão. */
export function pedrinhas(x0, x1, { seed = 1, n = 20, cor = '#8A7A66', y0 = 4, y1 = 90, r0 = 3, r1 = 9 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), rr = lerp(r0, r1, r()) * (0.6 + (y - y0) / (y1 - y0 + 1) * 0.8);
    s += elip(x, y, rr * 1.3, rr * 0.7, shade(cor, (r() - 0.5) * 0.3), 1.2) + elip(x - rr * 0.3, y - rr * 0.25, rr * 0.5, rr * 0.22, shade(cor, 0.25), 0); }
  return s;
}
/** Gato de rua (sentado, cauda animada). */
export function gato(x, t, s = 1, cor = '#3A3340') {
  const c = Math.sin(t * 2.4) * 16;
  return g(tr(x, 0, s), `<path d="M18 -6Q${f(46 + c * 0.3)} -10 ${f(40 + c)} -44" stroke="${OL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M18 -6Q${f(46 + c * 0.3)} -10 ${f(40 + c)} -44" stroke="${cor}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    forma(`M-22 0Q-26 -40 -6 -52Q16 -52 22 -30Q26 -10 20 0Z`, cor, 2) + forma(`M-18 -48l-6 -20 14 10zM6 -50l8 -18 4 18z`, cor, 2) + circ(-6, -56, 16, cor, 2) +
    circ(-12, -58, 3.4, '#E8D25A', 0) + circ(0, -58, 3.4, '#E8D25A', 0) + forma(`M-24 -72l-2 -14 10 8zM2 -74l6 -12 2 12z`, cor, 2));
}
/** Galinha ciscando. */
export function galinha(x, t, s = 1, seed = 1) {
  const bic = Math.max(0, Math.sin(t * 3 + seed)) ** 4, pas = Math.sin(t * 4 + seed) * 3;
  return g(tr(x, 0, s), tubo([P(-4, -16), P(-6 + pas, 0)], 3, '#E8A33C', 1.2) + tubo([P(6, -16), P(8 - pas, 0)], 3, '#E8A33C', 1.2) +
    forma(`M-26 -30Q-30 -52 -10 -54Q14 -56 22 -40Q26 -20 6 -16Q-20 -14 -26 -30Z`, '#F4F1EA', 2) + forma(`M-26 -34l-14 -12 4 18z`, '#E8E0CC', 2) +
    g(`rotate(${f(bic * 50)} 14 -44)`, circ(18, -58, 11, '#F4F1EA', 2) + forma(`M14 -70q4 -8 8 0q4 -6 6 2z`, '#E2463C', 1.4) + `<path d="M28 -58l9 3-9 3z" fill="#E8A33C" stroke="${OL}" stroke-width="1.2"/>` + circ(21, -60, 2.2, OL, 0)));
}
/** Cachorro deitado (respira). */
export function cachorro(x, t, s = 1, cor = '#C98E5F') {
  const r = 1 + Math.sin(t * 2) * 0.03, cauda = Math.sin(t * 5) * 10;
  return g(tr(x, 0, s), `<path d="M40 -14q20 ${f(-10 + cauda)} 34 ${f(-16 + cauda)}" stroke="${OL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M40 -14q20 ${f(-10 + cauda)} 34 ${f(-16 + cauda)}" stroke="${cor}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    g(`scale(1 ${f(r)})`, forma(`M-46 0Q-50 -36 -10 -36Q40 -36 46 -10Q46 0 30 0Z`, cor, 2)) + forma(`M-74 -4Q-80 -34 -54 -40Q-36 -40 -32 -20Q-32 0 -50 0Z`, cor, 2) +
    forma(`M-62 -38q-12 10 -8 30q8 -6 12 -28z`, shade(cor, -0.3), 1.6) + `<path d="M-60 -22q4 3 8 0" stroke="${OL}" stroke-width="2" fill="none"/>` + circ(-76, -14, 4, OL, 0));
}
/** Pombo (anda/cisca). */
export function pombo(x, t, s = 1, seed = 1) {
  const bic = Math.max(0, Math.sin(t * 4 + seed)) ** 3;
  return g(tr(x, 0, s), tubo([P(0, -6), P(-2, 0)], 2, '#D9736A', 0.8) + tubo([P(6, -6), P(8, 0)], 2, '#D9736A', 0.8) + forma(`M-18 -16Q-16 -32 4 -30Q18 -28 16 -12Q8 -4 -8 -6Z`, '#8E96A8', 1.6) + forma(`M-18 -16l-14 -2 10 8z`, '#6E7688', 1.4) +
    g(`rotate(${f(bic * 40)} 10 -28)`, circ(14, -34, 8, '#7E869A', 1.6) + `<path d="M21 -34l6 2-6 2z" fill="#3A3A48"/>` + circ(16, -36, 1.8, OL, 0)));
}
// ------------------------------------------------------------------ INTERIORES
export function prateleira(x, y, w, t, itens = []) {
  let s = forma(`M${f(x - w / 2)} ${f(y)}h${f(w)}v12h${f(-w)}z`, '#9C6B42', 1.8) + forma(`M${f(x - w / 2 + 14)} ${f(y + 12)}l10 26h6v-26zM${f(x + w / 2 - 14)} ${f(y + 12)}l-10 26h-6v-26z`, '#7E5534', 1.4);
  let cx = x - w / 2 + 12;
  for (const it of itens) { s += it(cx, y); cx += 38; }
  return s;
}
export const livro = (cor, h = 54, w = 14, inc = 0) => (x, y) => g(`translate(${f(x + w / 2)} ${f(y)}) rotate(${inc})`, forma(`M${-w / 2} 0V${-h}H${w / 2}V0Z`, cor, 1.6) + `<path d="M${-w / 2 + 2} ${-h * 0.8}h${w - 4}M${-w / 2 + 2} ${-h * 0.2}h${w - 4}" stroke="${shade(cor, 0.35)}" stroke-width="2"/>`);
export const panela = (cor = '#7A4E2E') => (x, y) => g(tr(x + 18, y), forma(`M-22 0Q-26 -30 -18 -34H18Q26 -30 22 0Z`, cor, 1.8) + forma(`M-24 -34h48v-6h-48z`, shade(cor, 0.2), 1.6) + `<path d="M-28 -26h-6M28 -26h6" stroke="${OL}" stroke-width="4"/>`);
export const potinho = (cor = '#2D7FD0') => (x, y) => g(tr(x + 12, y), forma(`M-12 0V-30H12V0Z`, cor, 1.6) + forma(`M-14 -30h28v-8h-28z`, '#F4F1EA', 1.4));
export function quadroParede(x, y, w, h, conteudo, moldura = '#8C5A35') {
  return forma(`M${f(x - w / 2 - 10)} ${f(y - h / 2 - 10)}h${f(w + 20)}v${f(h + 20)}h${f(-w - 20)}z`, moldura, 2) + forma(`M${f(x - w / 2)} ${f(y - h / 2)}h${f(w)}v${f(h)}h${f(-w)}z`, '#F4ECD8', 1.6) + g(tr(x, y), conteudo);
}
/** Ventilador de teto/parede girando. */
export function ventilador(x, y, t, s = 1) {
  let o = '';
  for (let i = 0; i < 3; i++) { const a = t * 520 + i * 120; o += g(`rotate(${f(a)})`, forma(`M0 0Q-14 -30 0 -62Q14 -30 0 0Z`, '#E3E7EC', 1.6)); }
  return g(tr(x, y, s), `<circle r="72" fill="#C8D0DA" opacity=".25"/>` + o + circ(0, 0, 10, '#7E8794', 1.6));
}
/** Cortina com balanço. */
export function cortina(x, y, w, h, t, cor = '#E07A5F', lado = 1) {
  const sw = Math.sin(t * 1.3) * 8 * lado;
  return forma(`M${f(x)} ${f(y)}H${f(x + w * lado)}Q${f(x + w * lado * 0.6 + sw)} ${f(y + h * 0.5)} ${f(x + w * lado * 0.35 + sw * 1.5)} ${f(y + h)}H${f(x)}Z`, cor, 2) +
    `<path d="M${f(x + w * lado * 0.3)} ${f(y + 4)}Q${f(x + w * lado * 0.25 + sw * 0.5)} ${f(y + h * 0.5)} ${f(x + w * lado * 0.22 + sw)} ${f(y + h - 4)}" stroke="${shade(cor, -0.25)}" stroke-width="3" fill="none"/>`;
}
/** Tapete com franjas. */
export function tapete(x, w, cor = '#B5533C', cor2 = '#F4C430') {
  let s = forma(`M${f(x - w / 2)} 6L${f(x - w / 2 - 40)} 90H${f(x + w / 2 + 40)}L${f(x + w / 2)} 6Z`, cor, 2);
  s += `<path d="M${f(x - w / 2 + 10)} 22L${f(x - w / 2 - 18)} 74H${f(x + w / 2 + 18)}L${f(x + w / 2 - 10)} 22Z" fill="none" stroke="${cor2}" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${f(x - w * 0.32 + i * w * 0.13)} 40l14 16-14 16-14 -16z" fill="${cor2}" opacity=".85"/>`;
  return s;
}
