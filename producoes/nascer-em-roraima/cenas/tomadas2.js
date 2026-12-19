// Tomadas 12–25 (54,6 s – fim)
import { pessoa, FICHAS, EXP, mixExp, figurante, OL, forma, circ, elip, tubo } from './personagem.js';
import * as C from './cenarios.js';
import * as D from './detalhes.js';
import { E, chaves, pisca, respira, cam, pop, interrogacao, vinheta, linhasEnfase, tremor, lerp, clamp, prog, smooth, smoother, easeOut, easeInOut, rng, f, P, backOut } from './comum.js';
import { MUNDO } from './tomadas1.js';

const G = FICHAS.garoto;

/* ================= 12. "Mas nem tudo seria perfeito." — close ================= */
function t12(lt, t) {
  const T = 54.6 + lt;
  const k = E(T, 55.0, 56.3);
  const z = lerp(1.0, 1.12, E(T, 54.6, 57.08, easeInOut));
  let s = `<g transform="${cam(540, 900, z)}">`;
  s += C.gradV([[0, '#f2c98b'], [1, '#d99c5a']], -200, -300, 1480, 2500);
  // fundo desfocado: a mesma sala de jantar (janela, rede, luminária) fora de foco
  s += `<g filter="url(#desfoque)"><rect x="40" y="60" width="300" height="380" rx="12" fill="#2b3a6b"/><rect x="620" y="300" width="420" height="24" fill="#8a5a36"/><rect x="-200" y="1250" width="1480" height="900" fill="#b57a45"/></g>`;
  s += D.bokeh(10, 121, T, { x0: -100, y0: -100, w: 1300, h: 1100, op: 0.28 });
  s += C.radial(540, 100, 700, [[0, '#fff3c4', 0.4], [1, '#fff3c4', 0]]);
  s += `<rect x="-200" y="-300" width="1480" height="2500" fill="#1b2440" opacity="${f(k * 0.75)}"/>`;
  s += pessoa(G, { x: 540, y: 2150, s: 2.55, exp: mixExp('sorriso', 'preocupado', E(T, 55.3, 55.9)), blink: pisca(T, 14), bob: respira(T, 14, 1.5),
    look: { x: chaves(T, [[54.6, 0], [55.6, -0.5], [56.4, 0.2]]), y: lerp(0, 0.3, k) }, headTilt: lerp(0, -5, k), turn: lerp(0, -0.12, k), suor: E(T, 56.1, 56.5) }, T);
  s += `</g>`;
  s += `<rect width="1080" height="1920" fill="#0d1430" opacity="${f(k * 0.25)}"/>`;
  s += vinheta(lerp(0.35, 0.75, k), '#05070f');
  return s;
}

/* ================= 13. ISOLAMENTO — estrada longa ================= */
function t13(lt, t) {
  const T = 57.08 + lt;
  const z = lerp(1.15, 0.95, E(T, 57.08, 61.72, easeInOut));
  const trX = lerp(-200, 1300, E(T, 57.3, 61.72, t => t));
  let s = C.gradV([[0, '#e98b54'], [0.45, '#f6c27c'], [0.62, '#f8deaa'], [1, '#d6b36a']]);
  s += C.sol(760, 780, 90, '#fff1c4', '#ffb35c');
  s += `<g transform="${cam(540, 1000, z)}">`;
  s += `<path d="M-400 930Q-100 820 200 900Q450 800 700 890Q1000 820 1500 900V1000H-400z" fill="#c79a8a" opacity=".55"/>`;
  s += `<path d="M-400 900Q0 840 400 880Q800 850 1500 890V1000H-400z" fill="#a69a8a" opacity=".7"/>`;
  s += `<rect x="-400" y="960" width="2000" height="1200" fill="#cdb05c"/>`;
  s += D.texturaChao(-400, 1600, 970, 2100, 131, { cor: '#8a7330', op: 0.14, n: 120, pedras: '#a8874a', tufos: '#a8933f' });
  for (const [x, y, h, sd] of [[-150, 1150, 110, 1], [240, 1010, 40, 2], [880, 1040, 60, 3], [1180, 1220, 140, 4], [100, 1500, 200, 5]]) s += D.cupinzeiro(x, y, h, sd);
  // estrada em perspectiva até o horizonte
  s += `<path d="M520 962L560 962L1200 2100L-120 2100z" fill="#4b4f57" stroke="${OL}" stroke-width="6"/>`;
  for (let i = 0; i < 12; i++) { const u = ((i / 12 + T * 0.12) % 1), y = 962 + Math.pow(u, 2.2) * 1140, w = 2 + Math.pow(u, 2.2) * 30; s += `<rect x="${f(540 - w / 2)}" y="${f(y)}" width="${f(w)}" height="${f(w * 2.4)}" fill="#f6e9a8"/>`; }
  for (const [x, h, sd] of [[-200, 260, 1], [200, 160, 2], [900, 220, 3], [1250, 300, 4], [80, 110, 5]]) s += C.caimbe(x, 960 + h * 0.4, h, T, sd + 200);
  // cerca de arame e postes de energia acompanhando a estrada em perspectiva (ponto de fuga 540, 962)
  for (const lado of [-1, 1]) {
    let pt = [];
    for (let i = 0; i < 14; i++) { const u = Math.pow((i + 0.6) / 14, 2.2), y = 962 + u * 1140, x = 540 + lado * (30 + u * 900), h = 6 + u * 150; s += `<rect x="${f(x - h * 0.05)}" y="${f(y - h)}" width="${f(Math.max(2, h * 0.1))}" height="${f(h)}" fill="#7b5a3c" stroke="${OL}" stroke-width="${f(Math.max(1, u * 4))}"/>`; pt.push([x, y, h]); }
    for (let k = 0; k < 3; k++) s += `<path d="${pt.map(([x, y, h], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y - h * (0.35 + k * 0.25))}`).join('')}" stroke="#5b5b5b" stroke-width="2" fill="none" opacity=".7"/>`;
  }
  { let pts = []; for (let i = 0; i < 7; i++) { const u = Math.pow((i + 0.4) / 7, 2.2), y = 962 + u * 1140, x = 540 + (60 + u * 1500), h = 20 + u * 900; s += D.poste(x, y, h, { ow: Math.max(1.5, u * 5) }); pts.push(P(x + h * 0.0, y - h * 0.9)); }
    for (let i = 0; i < pts.length - 1; i++) s += D.fios(pts[i], pts[i + 1], 2, 10 + i * 6, '#3a3a3a', 2); }
  s += D.placaSeta(-60, 1700, 1.4);
  s += D.aves(T, 5, 300, 700, { vel: 40, s: 0.7, seed: 13 });
  s += C.capim(-300, 1400, 1300, 60, T, 21, '#b89f4a', '#9a8238', 40, 1);
  // caminhão minúsculo cruzando a imensidão (lateral) — perto do horizonte
  s += C.caminhao(trX, 985, 0.16, 1, T);
  // poeira
  for (let i = 0; i < 5; i++) s += `<circle cx="${f(trX - 70 - i * 22)}" cy="${f(980 - i * 3)}" r="${f(8 + i * 4)}" fill="#e8d6a8" opacity="${f(0.5 - i * 0.08)}"/>`;
  s += `</g>`;
  if (T > 57.2) s += C.etiqueta(540, 330, 'ISOLAMENTO GEOGRÁFICO', { tam: 58, esc: pop(T, 57.2) });
  if (T > 61.24) {
    const k = E(T, 61.24, 61.7);
    s += `<g opacity="${f(k)}"><path d="M120 1180H${f(120 + 840 * k)}" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M${f(120 + 840 * k)} 1180l-30 -22M${f(120 + 840 * k)} 1180l-30 22M120 1180l30 -22M120 1180l30 22" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
    s += C.etiqueta(540, 470, 'LONGAS DISTÂNCIAS', { tam: 58, esc: pop(T, 61.24), cor: '#ffd43b' });
  }
  s += vinheta(0.35, '#3a1a08');
  return s;
}

/* ================= 14. MERCADO — preços sobem ================= */
function t14(lt, t) {
  const T = 61.72 + lt;
  const z = lerp(1.0, 1.08, E(T, 61.72, 65.08));
  let s = `<g transform="${cam(540, 1000, z)}">`;
  s += C.gradV([[0, '#eef3f2'], [1, '#cfdcd9']]);
  s += `<rect x="0" y="0" width="1080" height="120" fill="#2f7a46"/><text x="540" y="92" text-anchor="middle" font-family="Anton" font-size="72" fill="#fff" letter-spacing="8">MERCADO</text>`;
  // prateleiras
  const prods = ['#e74c3c', '#f6c945', '#27ae60', '#2980b9', '#e67e22', '#8e44ad', '#f4f1ea'];
  for (let r = 0; r < 4; r++) {
    const y = 380 + r * 230;
    s += `<rect x="40" y="${y}" width="1000" height="26" fill="#9aa5a8" stroke="${OL}" stroke-width="5"/>`;
    for (let i = 0; i < 9; i++) {
      const x = 70 + i * 108, c = prods[(i + r * 3) % 7], h = 120 + ((i * 7 + r) % 3) * 30;
      s += (i + r) % 2 ? forma(`M${x} ${y}v${-h}h80v${h}z`, c, 5) + `<rect x="${x + 10}" y="${y - h * 0.65}" width="60" height="${h * 0.3}" fill="#fff" opacity=".7"/>` : forma(`M${x} ${y}q0 ${-h} 40 ${-h}q40 0 40 ${h}z`, c, 5);
      // etiqueta de preço que sobe
      const tk = 62.76 + ((i * 3 + r * 5) % 11) * 0.07;
      const k = pop(T, tk, 0.3);
      s += `<g transform="translate(${x + 40} ${y + 50}) scale(${f(0.9 + k * 0.25)})"><rect x="-38" y="-20" width="76" height="40" rx="6" fill="${k > 0 ? '#ffe3e0' : '#fffbe6'}" stroke="${OL}" stroke-width="4"/><text x="${k > 0 ? -8 : 0}" y="12" text-anchor="middle" font-family="Anton" font-size="28" fill="${k > 0 ? '#c0392b' : '#333'}">R$</text>${k > 0 ? `<path d="M22 ${f(10 - k * 4)}v-24m-9 9l9 -9l9 9" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
    }
  }
  for (const x of [180, 540, 900]) s += D.luzTeto(x, 150, 200, 1);
  s += `<rect x="0" y="1360" width="1080" height="600" fill="#d8dedd"/>`;
  s += D.piso(0, 1080, 1360, 1920, 540, 10, 6, '#b5bfbe', 0.8, 4);
  s += D.reflexo(300, 1720, 160, 22, '#2a9d8f', 0.18) + D.reflexo(650, 1735, 110, 18, '#e8613a', 0.18) + D.reflexo(540, 1450, 500, 30, '#fff', 0.35);
  // ponta de gôndola com caixas e cesta no corredor
  s += `<g transform="translate(110 1370)">${forma('M-80 0V-140H80V0z', '#c9a26e', 5)}<path d="M-80 -70H80M0 -140V0" stroke="#8a6a44" stroke-width="4"/>${forma('M-60 -140V-230H60V-140z', '#d9b47e', 5)}</g>`;
  // carrinho, mãe e garoto
  const susto = E(T, 62.8, 63.1);
  s += pessoa(FICHAS.mae, { x: 300, y: 1700, s: 1.05, exp: mixExp('neutro', 'surpreso', susto), blink: pisca(T, 15), look: { x: 0.3, y: -0.5 }, turn: 0.2, headTilt: susto * -4,
    armL: { a: 20, e: 10 }, armR: { a: lerp(40, 70, susto), e: lerp(30, 70, susto), mao: 'aberta' }, bob: -susto * 8 * (1 - E(T, 63.2, 63.6)) }, T);
  s += pessoa(G, { x: 650, y: 1720, s: 1.0, exp: mixExp('curioso', 'preocupado', E(T, 63.4, 63.8)), blink: pisca(T, 16), look: { x: -0.5, y: -0.5 }, turn: -0.2, armL: { a: 30, e: 40 }, armR: { a: 12, e: 6 } }, T);
  s += `<g transform="translate(860 1720)">` + forma('M-120 -260H130L100 -80H-90z', '#bfc8cc', 6) + `<path d="M-100 -220H120M-95 -170H112M-92 -120H105M-60 -260L-50 -80M0 -260V-80M60 -260L50 -80" stroke="#8b979c" stroke-width="5"/>` + circ(-70, -30, 22, '#333', 5) + circ(90, -30, 22, '#333', 5) + `<path d="M-90 -80L-80 -40H100" stroke="${OL}" stroke-width="7" fill="none"/></g>`;
  s += `</g>`;
  if (T > 62.76) s += C.etiqueta(540, 290, 'DIVERSOS PRODUTOS', { tam: 56, esc: pop(T, 62.76), cor: '#ff7a6b', fundo: '#3a1212' }) + '';
  s += vinheta(0.3);
  return s;
}

/* ================= 15. EMPREGO ================= */
function t15(lt, t) {
  const T = 65.08 + lt;
  const z = chaves(T, [[65.08, 0.95], [67.5, 1.0], [69.0, 1.25], [69.86, 1.3]], easeInOut);
  const cy = chaves(T, [[65.08, 1000], [67.5, 1000], [69, 860]], easeInOut);
  let s = `<g transform="${cam(540, cy, z)}">`;
  s += C.gradV([[0, '#8aa9c4'], [1, '#c9d6de']], -300, -300, 1680, 2500);
  s += C.nuvem(200 + T * 5, 300, 1, '#e8eef2') + C.nuvem(800 + T * 3, 420, 0.8, '#e8eef2');
  // prédios mais altos ao fundo (perspectiva aérea) e fiação
  s += `<g opacity=".55">` + C.predio(-300, 1500 - MUNDO.m(3.6) + 10, 460, 700, '#a9b6c2', '#8796a3', { seed: 151 }) + C.predio(560, 1500 - MUNDO.m(3.6) + 10, 520, 820, '#b4bec8', '#8796a3', { seed: 152 }) + `</g>`;
  // lojas fechadas (porta de enrolar)
  for (const [x, cor] of [[-260, '#d5c7a4'], [330, '#c7b6a6'], [920, '#b9c4b0']]) {
    s += C.predio(x, 1500, 560, MUNDO.m(3.6), cor, '#00000033', { janelas: false, seed: x });
    s += `<rect x="${x + 60}" y="${f(1500 - MUNDO.m(2.6))}" width="440" height="${f(MUNDO.m(2.6))}" fill="#9aa1a8" stroke="${OL}" stroke-width="6"/>`;
    for (let i = 1; i < 14; i++) s += `<path d="M${x + 60} ${f(1500 - MUNDO.m(2.6) + i * MUNDO.m(2.6) / 14)}h440" stroke="#7f868d" stroke-width="4"/>`;
    s += `<rect x="${x + 250}" y="1470" width="60" height="16" rx="4" fill="#555"/>`;
    // papéis colados na porta de aço e marquise
    s += `<g transform="rotate(${(x % 7) - 3} ${x + 160} ${f(1500 - MUNDO.m(1.7))})">${forma(`M${x + 120} ${f(1500 - MUNDO.m(1.9))}h90v110h-90z`, '#f4f1ea', 4)}<path d="M${x + 135} ${f(1500 - MUNDO.m(1.9) + 30)}h60M${x + 135} ${f(1500 - MUNDO.m(1.9) + 55)}h45" stroke="#9aa5a8" stroke-width="6"/></g>`;
    s += `<rect x="${x + 30}" y="${f(1500 - MUNDO.m(2.75))}" width="500" height="26" fill="#6d7680" stroke="${OL}" stroke-width="5"/>`;
  }
  s += D.poste(1240, 1500, 1300) + D.fios(P(-400, 330), P(1240 + 26, 330), 3, 60);
  s += `<rect x="-400" y="1500" width="1900" height="600" fill="#cfc6b3"/><rect x="-400" y="1500" width="1900" height="14" fill="#b0a690"/>`;
  s += D.piso(-400, 1500, 1514, 2100, 540, 12, 5, '#b0a690', 0.7, 4) + D.texturaChao(-400, 1500, 1520, 2000, 153, { cor: '#6b6250', op: 0.1, n: 50, pedras: '#a89c84' });
  s += D.lixeira(120, 1530, 1.0, '#5b6066');
  // folha de papel rolando com o vento e pombos ciscando
  { const u = ((T - 65.08) * 0.22) % 1, px = lerp(-100, 1200, u), py = 1600 + Math.abs(Math.sin(T * 4)) * -40; s += `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(T * 200)})">${forma('M-22 -16L24 -20L20 16L-18 20z', '#f4f1ea', 3)}</g>`; }
  for (const [x, sd] of [[860, 0], [950, 1.7]]) { const bic = Math.max(0, Math.sin(T * 3 + sd)) * 12; s += `<g transform="translate(${x} 1590)">${elip(0, -26, 30, 20, '#8e959c', 4)}<g transform="rotate(${f(bic)} 22 -36)">${circ(26, -44, 12, '#6d747b', 4)}<path d="M36 -44l10 3l-10 3" fill="#f2c14e" stroke="${OL}" stroke-width="2"/></g><path d="M-6 -8v8M6 -8v8" stroke="#d98a6a" stroke-width="4"/></g>`; }
  // pai com currículo, desanima
  const des = E(T, 68.6, 69.4);
  s += pessoa(FICHAS.pai, { x: 540, y: 1560, s: 1, exp: mixExp('neutro', 'triste', des), blink: pisca(T, 17), bob: respira(T, 17, 2) + des * 14, look: { x: chaves(T, [[65.1, -0.7], [66.3, 0.7], [67.4, 0]]), y: lerp(0, 0.6, des) },
    turn: chaves(T, [[65.1, -0.3], [66.3, 0.3], [67.4, 0]]), headTilt: lerp(0, 8, des), lean: des * 2,
    armL: { a: 20, e: lerp(-60, -20, des) }, armR: { a: 20, e: lerp(-60, -20, des) },
    extra: (F, g) => `<g transform="translate(${f((g.pL.x + g.pR.x) / 2)} ${f((g.pL.y + g.pR.y) / 2 - 20)}) rotate(${f(lerp(-4, 18, des))})">${forma('M-70 -100H70V100H-70z', '#fff', 6)}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M-48 ${-64 + i * 28}h${i % 2 ? 70 : 96}" stroke="#9aa5a8" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>` }, T);
  s += `</g>`;
  if (T > 68.14) {
    s += C.etiqueta(540, 300, 'EMPREGO', { tam: 76, esc: pop(T, 68.14) });
    const k = E(T, 68.5, 68.8);
    s += `<path d="M380 250L${f(380 + 320 * k)} ${f(250 + 100 * k)}" stroke="#e74c3c" stroke-width="16" stroke-linecap="round"/>`;
  }
  s += vinheta(0.4, '#10151c');
  return s;
}

/* ================= 16. DESIGUALDADE (tela dividida) ================= */
function t16(lt, t) {
  const T = 69.86 + lt;
  const k = E(T, 69.86, 70.25, easeOut);
  let s = '';
  // lado esquerdo: casa grande com piscina
  let a = C.gradV([[0, '#4fb2ea'], [1, '#bfe6f6']]) + C.sol(200, 260, 60);
  a += C.casa(60, 1250, 460, 380, '#f7f2e6', '#d8cfbd', '#3d4b5c', { porta: { w: 90, h: 190 } }) + `<rect x="80" y="${1250 - 380 - 160}" width="420" height="170" fill="#f7f2e6" stroke="${OL}" stroke-width="5"/><rect x="120" y="${1250 - 380 - 130}" width="100" height="90" fill="#9fd0e6" stroke="${OL}" stroke-width="5"/><rect x="300" y="${1250 - 380 - 130}" width="160" height="90" fill="#9fd0e6" stroke="${OL}" stroke-width="5"/>`;
  a += `<rect x="-20" y="1250" width="600" height="700" fill="#7cc26a"/>` + forma('M60 1330H480V1440H60z', '#5ec8ef', 6) + C.ondas(70, 470, 1380, T, '#fff', 0.7, 5, 60);
  a += D.cercaRipas(-20, 560, 1250, 110, { cor: '#f4f1ea', corS: '#d8cfbd' });
  a += D.arbusto(80, 1250, 200, T, 302) + D.flores(0, 520, 1300, 14, T, 303) + C.carro(380, 1520, 0.9, '#2980b9', 1, 0);
  a += C.buriti(520, 1250, 380, T, 301);
  // lado direito: casa simples de madeira
  let b = C.gradV([[0, '#9aa7b0'], [1, '#d4d0c4']]);
  b += forma('M640 1250V950H960V1250z', '#9b7653', 6);
  for (let i = 0; i < 8; i++) b += `<path d="M${650 + i * 40} 955V1250" stroke="#7a5a3c" stroke-width="5"/>`;
  b += forma('M610 960L800 860L990 960z', '#8d8f93', 6) + `<rect x="700" y="1090" width="80" height="160" fill="#5a3e2a" stroke="${OL}" stroke-width="5"/><rect x="830" y="1030" width="90" height="70" fill="#3b4a5a" stroke="${OL}" stroke-width="5"/>`;
  b += `<rect x="560" y="1250" width="600" height="700" fill="#b9a27a"/>`;
  for (let i = 0; i < 5; i++) b += `<circle cx="${620 + i * 110}" cy="${1300 + (i % 2) * 40}" r="${10 + i % 3 * 4}" fill="#8a7553"/>`;
  b += D.texturaChao(560, 1160, 1260, 1900, 304, { cor: '#6b5638', op: 0.18, n: 50, pedras: '#8a7553' }) + D.reflexo(900, 1420, 110, 22, '#8fa3b0', 0.7);
  b += `<rect x="985" y="980" width="12" height="270" fill="#7b5a3c" stroke="${OL}" stroke-width="3"/>` + D.varal(640, 991, 1000, T);
  { let cr = ''; for (let i = 0; i < 7; i++) cr += `<path d="M${600 + i * 80} 1250l${((i % 3) - 1) * 6} -${90 + (i % 3) * 18}" stroke="#8a6a44" stroke-width="16" stroke-linecap="round"/>`; b += `<g opacity=".95">${cr}<path d="M590 1190H1160" stroke="#8a6a44" stroke-width="8"/></g>`; }
  const dv = lerp(1080, 540, k);
  s += `<defs><clipPath id="esq"><path d="M0 0H${f(dv + 120)}L${f(dv - 120)} 1920H0z"/></clipPath><clipPath id="dir"><path d="M${f(dv + 120)} 0H1080V1920H${f(dv - 120)}z"/></clipPath></defs>`;
  s += `<g clip-path="url(#esq)">${a}</g><g clip-path="url(#dir)">${b}</g>`;
  s += `<path d="M${f(dv + 120)} 0L${f(dv - 120)} 1920" stroke="${OL}" stroke-width="16"/><path d="M${f(dv + 120)} 0L${f(dv - 120)} 1920" stroke="#f6c945" stroke-width="6"/>`;
  s += pessoa(G, { x: 540, y: 1640, s: 0.95, exp: EXP.preocupado, blink: pisca(T, 18), look: { x: chaves(T, [[69.9, -0.9], [70.6, 0.9], [71.2, 0]]), y: 0 }, turn: chaves(T, [[69.9, -0.35], [70.6, 0.35], [71.2, 0]]), armL: { a: 12, e: 6 }, armR: { a: 12, e: 6 } }, T);
  s += C.etiqueta(540, 320, 'DESIGUALDADE SOCIAL', { tam: 60, esc: pop(T, 70.0) });
  s += vinheta(0.35);
  return s;
}

/* ================= 17. VIOLÊNCIA URBANA (noite) ================= */
function t17(lt, t) {
  const T = 71.54 + lt;
  const tr = tremor(T, 3 * (1 - E(T, 72.4, 73.4)), 3);
  const sir = Math.sin(T * 14) > 0;
  let s = `<g transform="${cam(540, 1000, 1.05, 0, tr.x, tr.y)}">`;
  s += C.gradV([[0, '#0f1530'], [1, '#2a2f4a']]);
  for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 137) % 1080}" cy="${(i * 71) % 600}" r="2" fill="#fff" opacity=".4"/>`;
  s += `<path d="M-60 1060V700H180V560H420V760H640V620H880V820H1140V1060z" fill="#1c2038" stroke="${OL}" stroke-width="5"/>`;
  const r = rng(41); for (let i = 0; i < 26; i++) s += `<rect x="${f(r() * 1080)}" y="${f(640 + r() * 380)}" width="22" height="30" fill="#f6d86b" opacity="${f(r() > 0.4 ? 0.8 : 0.2)}"/>`;
  s += C.predio(-80, 1460, 520, MUNDO.m(3.4), '#3b3f5a', '#00000044', { janelas: true, seed: 3 }) + C.predio(560, 1460, 600, MUNDO.m(3.4), '#454a66', '#00000044', { janelas: true, seed: 4, porta: { w: MUNDO.m(0.9), h: MUNDO.m(2.1), cor: '#2a2030' } });
  // poste com luz
  s += `<rect x="150" y="600" width="22" height="870" fill="#2b2f3a" stroke="${OL}" stroke-width="5"/><path d="M160 610q60 -40 140 -10" stroke="#2b2f3a" stroke-width="16" fill="none"/>` + C.radial(300, 620, 420, [[0, '#ffe7a0', 0.6], [1, '#ffe7a0', 0]]);
  s += `<path d="M300 620L80 1460H560z" fill="#ffe7a0" opacity=".12"/>`;
  s += `<rect x="-100" y="1460" width="1300" height="600" fill="#2a2d3c"/>`;
  // asfalto molhado com reflexos das janelas e do poste
  s += D.reflexo(300, 1560, 220, 30, '#ffe7a0', 0.22) + D.reflexo(700, 1620, 160, 18, '#f6d86b', 0.15) + D.reflexo(180, 1760, 140, 16, '#f6d86b', 0.12);
  for (let i = 0; i < 9; i++) s += `<path d="M${80 + i * 120} ${1500 + (i % 3) * 60}v${40 + (i % 2) * 40}" stroke="#f6d86b" stroke-width="10" opacity=".12" stroke-linecap="round"/>`;
  s += D.fios(P(160, 640), P(1200, 600), 3, 70, '#0d0f1c', 3) + D.lixeira(1000, 1480, 1.0, '#3b3f46');
  // luz de sirene refletida (sem mostrar violência explícita)
  s += `<rect width="1080" height="1920" fill="${sir ? '#ff2a2a' : '#2a6bff'}" opacity="${f(0.16 + 0.06 * Math.sin(T * 28))}"/>`;
  s += C.radial(sir ? 1080 : 0, 1200, 900, [[0, sir ? '#ff3b3b' : '#3b7bff', 0.55], [1, '#000', 0]]);
  // mãe protege o garoto
  s += pessoa(G, { x: 470, y: 1680, s: 0.95, exp: EXP.medo, blink: 0, look: { x: 0.9, y: 0 }, turn: 0.3, headTilt: -4, bob: Math.sin(T * 30) * 2,
    armL: { a: 30, e: 80 }, armR: { a: 60, e: 60 } }, T);
  s += pessoa(FICHAS.mae, { x: 640, y: 1700, s: 1.0, exp: EXP.medo, blink: 0, look: { x: 0.9, y: 0 }, turn: 0.35, lean: -2,
    armL: { a: 70, e: 40, mao: 'aberta' }, armR: { a: 20, e: 6 } }, T);
  s += `</g>`;
  s += C.etiqueta(540, 320, 'VIOLÊNCIA URBANA', { tam: 64, esc: pop(T, 71.6), fundo: '#3a1212', cor: '#ffdede' });
  s += vinheta(0.6, '#000');
  return s;
}

/* ================= 18. SAÚDE ESPECIALIZADA — espera ================= */
const luzes = () => D.luzTeto(200, 30, 220, 1.2) + D.luzTeto(820, 30, 220, 1.2);
function t18(lt, t) {
  const T = 73.42 + lt;
  const z = lerp(0.95, 1.08, E(T, 73.42, 75.6));
  let s = `<g transform="${cam(540, 1000, z)}">`;
  s += C.gradV([[0, '#dfeef0'], [1, '#bcd6da']], -300, -300, 1680, 2500);
  s += `<rect x="-300" y="-300" width="1680" height="1460" fill="#e8f3f4"/><rect x="0" y="900" width="1080" height="40" fill="#8fc1c7"/>`;
  // relógio girando rápido (espera longa)
  s += circ(820, 430, 110, '#fff', 8) + `<path d="M820 430L${f(820 + Math.cos(T * 9) * 80)} ${f(430 + Math.sin(T * 9) * 80)}" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M820 430L${f(820 + Math.cos(T * 0.8) * 55)} ${f(430 + Math.sin(T * 0.8) * 55)}" stroke="${OL}" stroke-width="12" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) s += `<circle cx="${f(820 + Math.cos(i * Math.PI / 6) * 90)}" cy="${f(430 + Math.sin(i * Math.PI / 6) * 90)}" r="5" fill="${OL}"/>`;
  s += `<g transform="translate(240 430)">${forma('M-90 -90H90V90H-90z', '#fff', 7)}<path d="M-25 -60H25V-25H60V25H25V60H-25V25H-60V-25H-25z" fill="#e74c3c" stroke="${OL}" stroke-width="5"/></g>`;
  // porta do consultório, mural de avisos, bebedouro e planta; luz fria do teto
  s += forma('M470 760H650V1160H470z', '#8fc1c7', 6) + `<rect x="500" y="790" width="120" height="90" fill="#dff3f6" stroke="${OL}" stroke-width="4"/><circle cx="630" cy="980" r="9" fill="#d0d6d8" stroke="${OL}" stroke-width="3"/>`;
  s += `<rect x="380" y="560" width="260" height="150" rx="8" fill="#c9a26e" stroke="${OL}" stroke-width="6"/>` + [[400, 580, '#f4f1ea'], [470, 575, '#f6e3a1'], [545, 585, '#bfe6ff'], [420, 640, '#f6e3a1'], [520, 640, '#f4f1ea']].map(([x, y, c], i) => `<g transform="rotate(${((i % 3) - 1) * 3} ${x + 30} ${y + 30})">${forma(`M${x} ${y}h62v55h-62z`, c, 3)}<circle cx="${x + 31}" cy="${y + 6}" r="5" fill="#e74c3c"/></g>`).join('');
  s += luzes();
  s += `<rect x="-300" y="1160" width="1680" height="1100" fill="#c9d4d6"/>`;
  s += D.piso(-300, 1380, 1160, 2200, 540, 14, 7, '#b3c1c4', 0.8, 4) + D.reflexo(540, 1240, 600, 30, '#fff', 0.4);
  s += `<g transform="translate(1010 1170)">${forma('M-40 0V-200H40V0z', '#e9f1ee', 5)}${forma('M-34 -200V-300Q0 -320 34 -300V-200z', '#9fd8f2', 5)}<rect x="-16" y="-170" width="32" height="20" fill="#5b6066"/></g>` + D.vaso(-60, 1170, 1.3, T, 181, '#2a9d8f');
  // fila de cadeiras com pacientes
  const fig = [0, 3, 5, 1];
  fig.forEach((n, i) => {
    const x = 90 + i * 120;
    s += pessoa(figurante(n), { x, y: 1430, s: 0.7, exp: i % 2 ? EXP.triste : EXP.neutro, blink: pisca(T, 40 + i), look: { x: 0.2, y: 0.3 }, armL: { a: 20, e: -40 }, armR: { a: 20, e: -40 }, bob: respira(T, 40 + i, 2) }, T);
  });
  // mãe e garoto esperando
  s += pessoa(FICHAS.mae, { x: 720, y: 1500, s: 0.9, exp: EXP.preocupado, blink: pisca(T, 19), look: { x: 0.8, y: -0.6 }, turn: 0.3, armL: { a: 30, e: -60 }, armR: { a: 40, e: -20 } }, T);
  s += pessoa(G, { x: 890, y: 1510, s: 0.88, exp: EXP.triste, blink: pisca(T, 20), look: { x: -0.4, y: 0.4 }, headTilt: -10, turn: -0.2, bob: respira(T, 20, 2), armL: { a: 20, e: -50 }, armR: { a: 20, e: -50 } }, T);
  s += `</g>`;
  s += C.etiqueta(540, 300, 'SAÚDE ESPECIALIZADA', { tam: 60, esc: pop(T, 74.24), cor: '#bff3ff' });
  s += vinheta(0.35);
  return s;
}

/* ================= 19. GARIMPO ILEGAL — rio contaminado ================= */
function t19(lt, t) {
  const T = 75.6 + lt;
  const kc = E(T, 78.0, 79.6);
  const rio = (k) => `rgb(${f(lerp(70, 156, k))},${f(lerp(150, 110, k))},${f(lerp(200, 60, k))})`;
  const z = lerp(1.0, 1.1, E(T, 75.6, 80.14));
  let s = C.gradV([[0, lerp(0, 1, kc) > 0.5 ? '#9aa39a' : '#7cc6ee'], [1, '#d8efe3']]);
  s += `<rect width="1080" height="1920" fill="#5c5e57" opacity="${f(kc * 0.45)}"/>`;
  s += `<g transform="${cam(540, 1000, z)}">`;
  for (let L = 0; L < 2; L++) for (let i = 0; i < 9; i++) s += C.arvoreFloresta(-80 + i * 150 + L * 70, 880 + L * 70, 520 - L * 80, T, i + L * 30 + 300, [['#1f5e35', '#184e2c', '#256b3d'], ['#2a8048', '#22703d', '#34925a']][L]);
  // margem desmatada (garimpo)
  s += forma('M-100 960Q300 900 600 950Q800 900 1180 960V1060H-100z', '#b98d5a', 6);
  s += D.texturaChao(-100, 1180, 960, 1050, 191, { cor: '#6b4a2e', op: 0.25, n: 40, pedras: '#8a6a44' });
  for (const [x, y, sc] of [[80, 990, 0.9], [300, 965, 0.7], [470, 990, 1], [930, 985, 0.8], [1060, 1000, 0.9]]) s += D.toco(x, y, sc);
  s += tubo([P(560, 1010), P(820, 980)], 26, '#6b4a2e', 5) + `<circle cx="560" cy="1010" r="13" fill="#c9a26e" stroke="${OL}" stroke-width="4"/>`;
  s += `<path d="M640 960l40 -60l40 60" stroke="#5b6066" stroke-width="8" fill="none"/><path d="M620 960h120" stroke="#5b6066" stroke-width="8"/>`;
  s += D.aves(T, 6, 100, 620, { vel: 120, s: 0.8, seed: 19 });
  // rio
  s += `<rect x="-100" y="1040" width="1300" height="900" fill="${rio(kc)}"/>`;
  s += C.ondas(-100, 1200, 1150, T, '#fff', 0.5 * (1 - kc) + 0.15) + C.ondas(-100, 1200, 1350, T + 0.5, '#fff', 0.5 * (1 - kc) + 0.15) + C.ondas(-100, 1200, 1600, T + 1, '#fff', 0.45 * (1 - kc) + 0.15);
  // pluma de lama saindo da balsa
  const bx = 720;
  for (let i = 0; i < 9; i++) { const u = ((T * 0.25 + i / 9) % 1); s += `<ellipse cx="${f(bx - 60 - u * 900)}" cy="${f(1180 + u * 260 + Math.sin(i) * 30)}" rx="${f(60 + u * 160)}" ry="${f(22 + u * 50)}" fill="#8a5a2e" opacity="${f(0.55 * (1 - u) * E(T, 76.0, 77.0))}"/>`; }
  // reflexo da floresta e da balsa na água
  s += `<rect x="-100" y="1040" width="1300" height="60" fill="#1f5e35" opacity="${f(0.25 * (1 - kc))}"/>` + D.reflexo(720, 1230, 230, 26, '#2a2d30', 0.3);
  // balsa de garimpo
  s += `<g transform="translate(${bx} ${f(1150 + Math.sin(T * 2) * 6)})">` + forma('M-200 0H220L190 60H-170z', '#7a7f87', 6) + forma('M-140 0V-150H40V0z', '#c9a227', 6) + forma('M60 0V-90H180V0z', '#5f6a72', 6) +
    `<rect x="-120" y="-130" width="60" height="50" fill="#3b4a5a" stroke="${OL}" stroke-width="4"/><path d="M180 -40L300 100" stroke="#3b3f46" stroke-width="22"/><path d="M-40 -150V-230" stroke="#3b3f46" stroke-width="22"/>` +
    [0, 1, 2].map(i => { const u = ((T * 0.8 + i / 3) % 1); return `<circle cx="${f(-40 + u * 40)}" cy="${f(-240 - u * 140)}" r="${f(18 + u * 36)}" fill="#5b5b5b" opacity="${f(0.6 * (1 - u))}"/>`; }).join('') + `</g>`;
  // peixes mortos boiando
  for (let i = 0; i < 4; i++) { const k = pop(T, 79.0 + i * 0.2); if (k > 0) s += C.peixe(150 + i * 230 + Math.sin(T + i) * 10, 1500 + (i % 2) * 120, 0.8 * k, '#b9b9a8', 180 + Math.sin(T * 2 + i) * 8, true); }
  s += `</g>`;
  if (T > 77.16) s += C.etiqueta(540, 310, 'GARIMPO ILEGAL', { tam: 70, esc: pop(T, 77.16), fundo: '#5a0e0e', cor: '#ffdede' });
  if (T > 78.54) s += C.etiqueta(540, 450, 'CONTAMINAÇÃO DOS RIOS', { tam: 52, esc: pop(T, 78.54) });
  s += vinheta(0.4 + kc * 0.2, '#1a1206');
  return s;
}

/* ================= 20. COMUNIDADE INDÍGENA — consequências ================= */
function t20(lt, t) {
  const T = 80.14 + lt;
  const z = chaves(T, [[80.14, 0.95], [82.1, 1.0], [83.6, 1.5], [85.38, 1.6]], easeInOut);
  const cx = chaves(T, [[80.14, 540], [82.1, 540], [83.6, 400]], easeInOut);
  const cy = chaves(T, [[80.14, 1000], [82.1, 1000], [83.6, 1050]], easeInOut);
  let s = `<g transform="${cam(cx, cy, z)}">`;
  s += C.gradV([[0, '#8c95a0'], [1, '#d8d2c0']], -400, -400, 1900, 2800);
  s += C.nuvem(100 + T * 5, 260, 1.2, '#c2c7cc') + C.nuvem(700 + T * 4, 380, 1.0, '#b6bcc2');
  for (let i = 0; i < 8; i++) s += C.arvoreFloresta(-200 + i * 200, 900, 420, T, i + 500, ['#2c5b3a', '#234c30', '#356a45']);
  s += `<rect x="-400" y="890" width="1900" height="400" fill="#a99368"/>`;
  s += D.texturaChao(-400, 1500, 900, 1290, 201, { cor: '#6b5638', op: 0.16, n: 70, pedras: '#8a7553', tufos: '#7f8f4a' });
  s += D.bananeira(-40, 1150, 380, T, 202) + D.bananeira(1060, 1120, 340, T, 203);
  s += C.maloca(220, 1180, 360, 340, T) + C.maloca(820, 1150, 300, 280, T);
  s += D.fumaca(520, 1160, T, 1.2, '#c9c4bc', 0.45, 2) + D.fogueira(520, 1215, 0.55, T);
  // placa TERRA INDÍGENA (sinalização oficial é parte da paisagem) + cerca
  s += `<g transform="translate(1000 1300)"><rect x="-8" y="-260" width="18" height="260" fill="#6b4f3a" stroke="${OL}" stroke-width="5"/>${forma('M-130 -330H130V-220H-130z', '#f2e6c4', 6)}<text x="0" y="-258" text-anchor="middle" font-family="Anton" font-size="46" fill="#7a2e12">TERRA INDÍGENA</text></g>`;
  // rio barrento em primeiro plano
  s += `<rect x="-400" y="1300" width="1900" height="900" fill="#9c6e3c"/>` + C.ondas(-400, 1500, 1380, T, '#d9b98a', 0.5) + C.ondas(-400, 1500, 1600, T + 0.4, '#d9b98a', 0.4);
  s += `<path d="M-400 1300Q540 1270 1500 1300" stroke="${OL}" stroke-width="6" fill="none"/>`;
  s += D.canoa(150 + Math.sin(T * 0.3) * 20, 1470, 1.1, T) + D.reflexo(150, 1500, 180, 14, '#5a3a1c', 0.35);
  const tri = E(T, 82.4, 83.2);
  s += pessoa(FICHAS.anciao, { x: 400, y: 1300, s: 0.85, exp: mixExp('preocupado', 'triste', tri), blink: pisca(T, 50), look: { x: 0.3, y: 0.7 }, headTilt: lerp(0, 6, tri), bob: respira(T, 50, 2), lagrima: E(T, 83.4, 85.2), armL: { a: 15, e: 5 }, armR: { a: 30, e: 50 } }, T);
  s += pessoa(FICHAS.amiga, { x: 610, y: 1310, s: 0.78, exp: EXP.triste, blink: pisca(T, 51), look: { x: -0.4, y: 0.6 }, turn: -0.2, armL: { a: 30, e: 50 }, armR: { a: 14, e: 6 } }, T);
  s += `</g>`;
  if (T > 80.14) s += C.etiqueta(540, 300, 'CONFLITOS TERRITORIAIS', { tam: 56, esc: pop(T, 80.2) * (1 - E(T, 82.0, 82.3)) });
  if (T > 83.72) s += C.etiqueta(540, 300, 'COMUNIDADES INDÍGENAS', { tam: 56, esc: pop(T, 83.72) });
  s += vinheta(0.45, '#14100a');
  return s;
}

/* ================= 21–22. MONTE RORAIMA ================= */
function t21(lt, t) {
  const T = 85.38 + lt;
  // amanhecer → câmera sobe do garoto até o tepui (91,3 corte para o plano aproximado)
  const tilt = E(T, 87.4, 90.0, easeInOut);
  const cy = lerp(1350, 700, tilt), z = lerp(1.35, 0.9, tilt);
  let s = C.gradV([[0, lerp(0, 1, E(T, 85.38, 86.5)) > 0.5 ? '#4aa3e0' : '#f0a46a'], [0.6, '#f8d79a'], [1, '#f2c27a']]);
  s += `<rect width="1080" height="1920" fill="#4aa3e0" opacity="${f(E(T, 85.38, 87))}"/>`;
  s += `<g transform="${cam(540, cy, z)}">`;
  s += C.gradV([[0, '#5bb0ea'], [1, '#cfeaf6']], -600, -1200, 2300, 2400);
  s += C.sol(160, 120, 80) + D.raios(160, 120, 0.95, 5, 1500, T, { cor: '#fff3c4', op: 0.1, larg: 80, esp: 170 });
  s += C.nuvem(-100 + T * 6, -200, 1.4) + C.nuvem(900 - T * 4, -60, 1.1);
  s += C.tepui(560, 950, 1300, 900, T, { cachoeiras: 3 });
  s += C.neblina(820, T, 0.7, 7, 1400);
  s += `<path d="M-600 1000Q0 900 540 980Q1100 900 1700 990V2400H-600z" fill="#7fae5a" stroke="${OL}" stroke-width="6"/>`;
  for (let i = 0; i < 7; i++) s += C.caimbe(-300 + i * 280, 1080 + (i % 2) * 40, 220, T, 600 + i, '#4f8a3a', '#3b6e2c');
  s += D.cercaArame(-600, 1700, 1160, 70, 150, { ow: 3 }) + D.cupinzeiro(-120, 1240, 120, 21) + D.cupinzeiro(1150, 1260, 150, 22);
  s += `<rect x="-600" y="1500" width="2300" height="900" fill="#cdb45c"/>`;
  s += D.texturaChao(-600, 1700, 1510, 2300, 211, { cor: '#8a7330', op: 0.15, n: 110, pedras: '#a8874a', tufos: '#a8933f' }) + D.flores(-500, 1600, 1560, 30, T, 212);
  s += C.capim(-500, 1600, 1500, 70, T, 61, '#b89f4a', '#9a8238', 40);
  s += D.aves(T, 5, 100, 300, { vel: 50, s: 1, seed: 21 }) + D.particulas(T, 22, 213, { x0: -400, y0: 200, w: 1900, h: 1400, cor: '#fff3c4', op: 0.5, vx: 10, vy: -6 });
  const m = E(T, 89.9, 90.4);
  s += pessoa(G, { x: 540, y: 1700, s: 1.0, exp: mixExp('sorriso', 'maravilha', E(T, 86.4, 86.9)), blink: pisca(T, 22), look: { x: 0, y: lerp(-0.2, -1, E(T, 86.3, 86.9)) }, headTilt: 0, bob: respira(T, 22, 2) - m * 10 * (1 - E(T, 90.4, 90.9)),
    armL: { a: lerp(12, 50, m), e: lerp(6, 30, m), mao: m > 0.5 ? 'aberta' : 'punho' }, armR: { a: lerp(12, 50, m), e: lerp(6, 30, m), mao: m > 0.5 ? 'aberta' : 'punho' } }, T);
  s += `</g>`;
  if (T > 90.16) s += C.etiqueta(540, 300, 'MONTE RORAIMA', { tam: 80, esc: pop(T, 90.16), cor: '#ffd43b' });
  if (T < 86.6) s += `<rect width="1080" height="1920" fill="#fff6dc" opacity="${f(0.35 * (1 - E(T, 85.38, 86.6)))}"/>`;
  s += vinheta(0.25);
  return s;
}
function t22(lt, t) {
  const T = 91.3 + lt;
  const z = lerp(1.0, 1.25, E(T, 91.3, 96.22, easeInOut));
  const cx = lerp(560, 600, E(T, 91.3, 96.22));
  let s = `<g transform="${cam(cx, 960, z)}">`;
  s += C.gradV([[0, '#4ea4e2'], [1, '#d6eef8']], -200, -200, 1500, 2400);
  s += C.nuvem(100 + T * 10, 230, 1.3) + C.nuvem(820 - T * 8, 330, 1.0);
  s += C.tepui(560, 1500, 1500, 1150, T, { cachoeiras: 5, ow: 7 });
  s += C.neblina(1300, T * 2, 0.8, 9, 1300) + C.neblina(780, T * 1.5, E(T, 95.0, 95.8) * 0.85, 11, 1300);
  s += `<path d="M-200 1480Q540 1420 1300 1490V2200H-200z" fill="#3f7d3a" stroke="${OL}" stroke-width="6"/>`;
  for (let i = 0; i < 9; i++) s += C.arvoreFloresta(-120 + i * 160, 1560, 260, T, 700 + i);
  s += C.neblina(1560, T * 1.2, 0.35, 13, 1300);
  s += D.folhaGrande(-120, 2080, 520, 30, T, 221, '#2c7a3e', '#1d5a2c') + D.folhaGrande(1200, 2080, 480, -32, T, 222, '#2c7a3e', '#1d5a2c') + D.bananeira(1140, 1880, 420, T, 223);
  // aves
  for (let i = 0; i < 4; i++) { const x = ((T * 60 + i * 260) % 1400) - 150, y = 520 + i * 60 + Math.sin(T * 2 + i) * 20, w = Math.sin(T * 10 + i) * 10; s += `<path d="M${f(x - 22)} ${f(y - w)}Q${f(x - 10)} ${f(y - 10)} ${f(x)} ${f(y)}Q${f(x + 10)} ${f(y - 10)} ${f(x + 22)} ${f(y - w)}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  // garoto pequeno em baixo, maravilhado (escala real: tepui gigantesco)
  s += pessoa(G, { x: 300, y: 1640, s: 0.32, exp: EXP.maravilha, blink: pisca(T, 23), look: { x: 0.4, y: -1 }, armL: { a: 40, e: 20, mao: 'aberta' }, armR: { a: 150 + Math.sin(T * 6) * 10, e: 20, mao: 'aponta' } }, T);
  s += `</g>`;
  if (T > 91.6) s += C.etiqueta(540, 300, 'FORMAÇÃO ROCHOSA', { tam: 62, esc: pop(T, 91.6) * (1 - E(T, 93.5, 93.8)) });
  if (T > 93.72) s += C.etiqueta(540, 300, 'CACHOEIRAS E NUVENS', { tam: 60, esc: pop(T, 94.5), cor: '#bff3ff' });
  s += vinheta(0.25);
  return s;
}

/* ================= 23. CONTRASTE — três painéis ================= */
function painelNatureza(T) { return C.gradV([[0, '#4ea4e2'], [1, '#d6eef8']], 0, 0, 1080, 300) + C.tepui(540, 300, 700, 260, T, { cachoeiras: 3, ow: 5 }) + `<rect y="270" width="1080" height="40" fill="#3f7d3a"/>` + C.buriti(150, 300, 220, T, 801) + C.buriti(930, 300, 200, T, 802); }
function painelCultura(T) {
  let s = C.gradV([[0, '#f6d58a'], [1, '#f0b45c']], 0, 0, 1080, 300);
  s += pessoa(FICHAS.amiga, { x: 300, y: 330, s: 0.42, exp: EXP.feliz, blink: pisca(T, 61), armR: { a: 150 + Math.sin(T * 8) * 15, e: 20, mao: 'aberta' }, sombra: false }, T);
  s += pessoa(G, { x: 540, y: 330, s: 0.42, exp: EXP.feliz, blink: pisca(T, 62), armL: { a: 150 + Math.sin(T * 8 + 1) * 15, e: 20, mao: 'aberta' }, armR: { a: 150 + Math.sin(T * 8 + 2) * 15, e: 20, mao: 'aberta' }, sombra: false }, T);
  s += pessoa(FICHAS.menino_ve, { x: 780, y: 330, s: 0.42, exp: EXP.feliz, blink: pisca(T, 63), armL: { a: 150 + Math.sin(T * 8 + 3) * 15, e: 20, mao: 'aberta' }, sombra: false }, T);
  return s;
}
function painelDesafios(T) {
  let s = `<rect width="1080" height="300" fill="#7a5a3a"/>` + C.ondas(0, 1080, 200, T, '#d9b98a', 0.5);
  for (let i = 0; i < 6; i++) s += C.arvoreFloresta(60 + i * 190, 140, 160, T, 900 + i, ['#3c5e3a', '#2f4f2e', '#476b42']);
  s += `<g transform="translate(540 170) scale(0.5)">` + forma('M-200 0H220L190 60H-170z', '#7a7f87', 6) + forma('M-140 0V-150H40V0z', '#c9a227', 6) + `</g>`;
  return s;
}
function t23(lt, t) {
  const T = 96.22 + lt;
  let s = C.gradV([[0, '#f08a4b'], [0.5, '#f7c77a'], [1, '#e5b45f']]);
  s += C.sol(540, 900, 140, '#fff1c4', '#ffb35c');
  s += `<path d="M-100 1100Q540 1040 1180 1100V1920H-100z" fill="#c9a24e" stroke="${OL}" stroke-width="6"/>`;
  s += `<path d="M-100 1100Q200 1020 450 1080Q700 1000 1180 1090V1110H-100z" fill="#a8866a" opacity=".55"/>`;
  s += D.texturaChao(-100, 1180, 1120, 1920, 231, { cor: '#7a5a2a', op: 0.15, n: 100, pedras: '#a8874a', tufos: '#a8933f' });
  s += D.cupinzeiro(330, 1180, 110, 23) + D.cupinzeiro(760, 1170, 80, 24) + D.aves(T, 6, 200, 760, { vel: 40, s: 0.8, seed: 23 });
  s += C.buriti(120, 1110, 520, T, 990) + C.caimbe(920, 1110, 300, T, 991);
  s += C.capim(-100, 1180, 1500, 50, T, 93, '#b08f3e', '#8f7432', 40);
  const zoom = E(T, 97.0, 98.8, easeInOut);
  s += pessoa(G, { x: 540, y: lerp(1640, 1700, zoom), s: lerp(1.0, 0.75, zoom), exp: T < 99 ? EXP.curioso : EXP.sorriso, blink: pisca(T, 24), look: { x: 0, y: T < 99 ? -0.8 : -0.4 }, headTilt: Math.sin(T * 1.2) * 3, bob: respira(T, 24, 2), armL: { a: 14, e: 8 }, armR: { a: lerp(14, 150, E(T, 96.6, 97.0)) * (1 - E(T, 98.6, 99)), e: 70 } }, T);
  // painéis empilhados aparecendo nas palavras
  const pan = (y, t0, conteudo, nome, cor) => {
    const k = E(T, t0, t0 + 0.4, easeOut); if (k <= 0) return '';
    const x = lerp(1100, 0, k);
    return `<g transform="translate(${f(x)} ${y})"><rect x="34" y="-6" width="1012" height="312" rx="26" fill="${OL}"/><defs><clipPath id="pc${y}"><rect x="40" y="0" width="1000" height="300" rx="22"/></clipPath></defs><g clip-path="url(#pc${y})">${conteudo}</g><rect x="40" y="0" width="1000" height="300" rx="22" fill="none" stroke="#f4f1ea" stroke-width="6"/></g>` +
      C.etiqueta(540 + x, y + 300, nome, { tam: 44, esc: pop(T, t0 + 0.2), cor });
  };
  s += pan(260, 99.3, painelNatureza(T), 'RIQUEZA NATURAL', '#bff3c4');
  s += pan(640, 100.76, painelCultura(T), 'DIVERSIDADE CULTURAL', '#ffd43b');
  s += pan(1020, 102.46, painelDesafios(T), 'DESAFIOS SOCIAIS', '#ffb3a8');
  if (T > 98.2 && T < 99.3) s += C.etiqueta(540, 360, 'CONTRASTE', { tam: 80, esc: pop(T, 98.2) * (1 - E(T, 99.0, 99.3)), cor: '#ffd43b' });
  s += vinheta(0.3);
  return s;
}

/* ================= 24–25. PERGUNTA FINAL + CTA ================= */
function t24(lt, t) {
  const T = 104.08 + lt;
  const z = chaves(T, [[104.08, 1.3], [105.0, 1.15], [106.46, 1.0], [111.96, 1.05]], easeInOut);
  let s = `<g transform="${cam(540, 1000, z)}">`;
  s += C.gradV([[0, '#2d3e78'], [0.45, '#d9668a'], [0.7, '#f6a65a'], [1, '#f3c87a']]);
  s += C.sol(760, 880, 110, '#ffe3a8', '#ff9c5a');
  let cid = '';
  const cores = ['#5a4a7a', '#6a5584', '#4e416e'];
  // estrelas surgindo no alto do céu e aves voltando ao ninho
  for (let i = 0; i < 30; i++) s += `<circle cx="${(i * 137) % 1080}" cy="${(i * 53) % 420}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${f((0.3 + 0.4 * Math.abs(Math.sin(T * 1.5 + i))) * (i % 4 ? 1 : 0.5))}"/>`;
  s += D.aves(T, 6, 100, 700, { vel: 35, s: 0.9, seed: 24, cor: '#2a1d2e' });
  // silhueta da cidade: prédios com caixa d'água, antenas e janelas acendendo
  const r24 = rng(240);
  for (let i = 0; i < 10; i++) {
    const x = -100 + i * 140, w = 120 + (i % 2) * 20, y = 980 - (i % 3) * 60 - (i % 2) * 40;
    cid += `<rect x="${x}" y="${f(y)}" width="${w}" height="400" fill="${cores[i % 3]}" stroke="${OL}" stroke-width="5"/>`;
    if (i % 3 === 0) cid += `<path d="M${x + w / 2} ${f(y)}v-60M${x + w / 2 - 16} ${f(y - 40)}h32" stroke="${OL}" stroke-width="4"/>`; else if (i % 3 === 1) cid += D.caixaDagua(x + w * 0.3, y, 0.45);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const lit = r24() > 0.45; const on = lit ? 0.55 + 0.45 * Math.sin(T * (0.5 + r24()) + i + r) : 0; cid += `<rect x="${x + 14 + c * 36}" y="${f(y + 26 + r * 44)}" width="20" height="26" fill="${lit ? '#ffd86b' : '#3a2f52'}" opacity="${f(lit ? Math.max(0.35, on) : 0.8)}"/>`; }
  }
  s += cid;
  s += C.buriti(80, 1200, 520, T, 1001, '#2e4a3a', '#243b2e') + C.buriti(1000, 1200, 470, T, 1002, '#2e4a3a', '#243b2e');
  s += `<rect x="-200" y="1200" width="1500" height="900" fill="#b98a55"/><rect x="-200" y="1200" width="1500" height="16" fill="#9a7044"/>`;
  s += D.texturaChao(-200, 1300, 1220, 2100, 241, { cor: '#6b4a2a', op: 0.14, n: 80, pedras: '#9a7044', tufos: '#7f8f4a' });
  s += D.poste(-40, 1210, 900, { luz: 0.6 + 0.4 * E(T, 104.5, 106), cor: '#5b5468' }) + C.radial(140, 485, 260, [[0, '#ffe7a0', 0.35], [1, '#ffe7a0', 0]]) + D.banco(880, 1215, 0.9, '#8a5a36');
  s += D.particulas(T, 18, 242, { y0: 300, h: 1300, cor: '#ffe3a8', op: 0.4, vx: 8, vy: -6 });
  // garoto: pergunta → aponta comentários → segue
  const shrug = E(T, 104.9, 105.3) * (1 - E(T, 106.3, 106.6));
  const aponta = E(T, 106.5, 106.9) * (1 - E(T, 109.6, 109.9));
  const segue = E(T, 110.0, 110.4);
  const exp = T < 106.5 ? mixExp('curioso', 'duvida', shrug) : T < 110 ? EXP.feliz : EXP.sorriso;
  s += pessoa(G, { x: 540, y: 1560, s: 1.15, exp, blink: pisca(T, 25), bob: respira(T, 25, 2) - shrug * 6,
    look: { x: aponta > 0.5 ? 0.6 : 0, y: aponta > 0.5 ? 0.5 : 0 }, turn: aponta * 0.2, headTilt: shrug * 6 - aponta * 4,
    armL: { a: lerp(lerp(14, 60, shrug), 150, segue), e: lerp(lerp(8, -60, shrug), 20, segue), mao: segue > 0.5 ? 'aberta' : shrug > 0.5 ? 'aberta' : 'punho' },
    armR: { a: lerp(lerp(lerp(14, 60, shrug), 70, aponta), 150, segue), e: lerp(lerp(lerp(8, -60, shrug), 30, aponta), 20, segue) + (segue ? Math.sin(T * 9) * 12 * segue : 0), mao: aponta > 0.5 ? 'aponta' : (segue > 0.5 || shrug > 0.5) ? 'aberta' : 'punho' } }, T);
  s += `</g>`;
  if (T > 105.08 && T < 106.6) s += interrogacao(540, 470 + Math.sin(T * 3) * 10, 1.6 * pop(T, 105.08) * (1 - E(T, 106.3, 106.6)), 1, Math.sin(T * 2) * 6);
  // ícone de comentário
  if (T > 106.46) {
    const k = pop(T, 106.46) * (1 - E(T, 109.8, 110.1)) , y = 470 + Math.sin(T * 3) * 8;
    s += `<g transform="translate(540 ${f(y)}) scale(${f(k)})">${forma('M-150 -100H150Q180 -100 180 -70V60Q180 90 150 90H-40L-110 150L-90 90H-150Q-180 90 -180 60V-70Q-180 -100 -150 -100z', '#fff', 9)}${[-80, 0, 80].map((x, i) => `<circle cx="${x}" cy="-5" r="${f(20 + Math.max(0, Math.sin(T * 8 - i)) * 6)}" fill="#3c4a5c"/>`).join('')}</g>`;
  }
  // botão seguir (ícone +)
  if (T > 110.1) {
    const k = pop(T, 110.1), y = 470;
    s += `<g transform="translate(540 ${y}) scale(${f(k * (1 + Math.max(0, Math.sin(T * 6)) * 0.05))})">${circ(0, 0, 130, '#e74c3c', 10)}<path d="M0 -62V62M-62 0H62" stroke="#fff" stroke-width="30" stroke-linecap="round"/></g>`;
    s += linhasEnfase(540, 470, 150, 320, 16, T, '#ffd43b', 0.8 * E(T, 110.1, 110.4));
  }
  s += vinheta(0.3);
  return s;
}

export const TOMADAS2 = [
  { id: 'virada', t0: 54.6, t1: 57.08, draw: t12, entrada: 'cut' },
  { id: 'estrada', t0: 57.08, t1: 61.72, draw: t13, entrada: 'fade' },
  { id: 'mercado', t0: 61.72, t1: 65.08, draw: t14, entrada: 'whip' },
  { id: 'emprego', t0: 65.08, t1: 69.86, draw: t15, entrada: 'whip' },
  { id: 'desigualdade', t0: 69.86, t1: 71.54, draw: t16, entrada: 'cut' },
  { id: 'violencia', t0: 71.54, t1: 73.42, draw: t17, entrada: 'cut' },
  { id: 'saude', t0: 73.42, t1: 75.6, draw: t18, entrada: 'cut' },
  { id: 'garimpo', t0: 75.6, t1: 80.14, draw: t19, entrada: 'fade' },
  { id: 'comunidade', t0: 80.14, t1: 85.38, draw: t20, entrada: 'whip' },
  { id: 'amanhecer', t0: 85.38, t1: 91.3, draw: t21, entrada: 'flash' },
  { id: 'tepui', t0: 91.3, t1: 96.22, draw: t22, entrada: 'fade' },
  { id: 'contraste', t0: 96.22, t1: 104.08, draw: t23, entrada: 'whip' },
  { id: 'final', t0: 104.08, t1: 112.5, draw: t24, entrada: 'whip' },
];
