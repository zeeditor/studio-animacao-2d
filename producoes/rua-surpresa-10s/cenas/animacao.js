// Planejamento do movimento: caminhada com pés travados no chão, parada, surpresa, virada e fala.
import { P, add, sub, rot, lerp, clamp, prog, smooth, smoother, easeOut, easeInOut, simulate, noise1 } from './util.js';
import { MAOS, mixHand, RIG } from './personagem.js';
import { criarPassos, passosRegulares } from '/lib/web/locomocao.js';
import { MUNDO, K_RIG, X_INICIO, X_PORTAO } from './mundo.js';

export const FPS = 30, DUR = 10;
// Todas as distâncias desta seção estão em UNIDADES DO RIG; o mundo converte com K_RIG (1,75 m de altura).
// Passo de 250 u (≈ 0,48 m) a cada 0,55 s → ≈ 0,88 m/s: caminhada calma. Tempos dos pousos = tempos dos passos no áudio.
// Apoio ≈ 60 % do ciclo (balanço 0,42 s de 1,10 s), quadril 24 u mais baixo que em pé (joelhos levemente
// flexionados): assim a perna de apoio nunca passa do comprimento (validado por validarLocomocao).
const TS = 0.55, S = 250, V = S / TS;
const X0 = X_INICIO * MUNDO.pxPorMetro / K_RIG;
const T1 = 0.12 + 5 * TS;                                   // último pouso regular (2.87 s)
const DEC = 0.36;                                           // duração da desaceleração

export function hipX(t) {
  if (t <= T1) return X0 + V * t;
  const u = clamp((t - T1) / DEC);
  return X0 + V * T1 + V * DEC * (u - u * u / 2) * 0.985 + V * DEC * 0.015 * smooth(u) ;
}

// ----- passos (pés travados no chão: lib/web/locomocao.js) -----
const passos = passosRegulares({ inicio: X0 + 0.12 * V + 0.4 * S, comprimento: S, periodo: TS, t0: 0.12, de: -4, ate: 5, pes: ['N', 'F'] });
const p5 = passos[passos.length - 1];
p5.final = true;
// passo de parada: o pé de trás pousa atrás do da frente, abrindo a base (as duas pernas ficam legíveis)
passos.push({ k: 6, pe: 'N', t: 3.32, x: p5.x - 75, angContato: -0.16, balanco: 0.42, final: true });
export const PASSOS = passos;
export const HIP_FINAL = hipX(DUR);
const footAt = criarPassos(passos, RIG.pe, { balanco: 0.42, saida: 0.2, angSaida: 0.55, elevacao: 34, frente: RIG.frente });
const comoAntes = e => ({ ankle: e.tornozelo, ang: e.ang, apoio: e.apoio, fase: e.fase, contato: e.contato, estado: e });
export { footAt };

// ----- atuação (GSAP) -----
export const ATU = {
  lean: 0.065, squash: 1, turn: 0, headTurn: 0, headTilt: 0, neck: 0, hipDy: 0, walk: 1, headScale: 1,
  nSh: 0.12, nEl: 0.35, nWr: 0, fSh: 0.08, fEl: 0.3, fWr: 0,
  gx: 0.35, gy: 0.05, open: 1, pupil: 1, browL: 0.15, browR: 0.15, browAng: 0, smile: 0.35, gasp: 0, shake: 0,
};
export function timeline() {
  const tl = gsap.timeline({ paused: true });
  const T = (vars, t, d = 0.3, ease = 'power2.inOut') => tl.to(ATU, { ...vars, duration: d, ease }, t);
  // percebe algo: olhos primeiro, depois cabeça
  T({ gx: 0.95, gy: -0.55, browL: 0.35, browR: 0.5 }, 2.66, 0.1, 'power3.out');
  T({ headTurn: -0.22, headTilt: -0.13, smile: 0.05 }, 2.8, 0.28);
  T({ walk: 0 }, 2.95, 0.6, 'power1.inOut');
  T({ nSh: 0.18, nEl: 0.45, fSh: 0.1, fEl: 0.4, lean: 0.02 }, 3.0, 0.5);
  // antecipação
  T({ squash: 0.955, hipDy: 10, open: 0.8, browL: -0.15, browR: -0.1, headTilt: -0.06, lean: 0.07 }, 3.38, 0.16, 'power2.in');
  // TAKE de surpresa
  T({ squash: 1.055, hipDy: -5, lean: -0.13, open: 1.38, pupil: 0.62, browL: 1.05, browR: 1.15, browAng: 0.25, gasp: 1, smile: -0.1,
    headTilt: -0.2, nSh: 0.55, nEl: 2.05, fSh: 0.45, fEl: 1.75, nWr: -0.4, fWr: -0.3 }, 3.54, 0.14, 'back.out(2.5)');
  T({ squash: 1, hipDy: 0, lean: -0.05 }, 3.72, 0.4, 'power2.out');
  T({ nSh: 0.42, nEl: 1.7, fSh: 0.35, fEl: 1.45, gasp: 0.75 }, 3.75, 0.5, 'sine.inOut');
  T({ lean: 0.03, headTilt: -0.15, gx: 0.85, gy: -0.45 }, 4.05, 0.45, 'sine.inOut');           // curiosidade: inclina-se para ver
  // vira para a câmera: olhos → cabeça → tronco
  T({ gx: -0.9, gy: 0, browAng: 0.1 }, 4.5, 0.12, 'power3.out');
  T({ headTurn: 1, headTilt: 0.04, gx: 0, gy: 0, gasp: 0.3 }, 4.6, 0.42, 'power2.inOut');
  T({ turn: 0.9, lean: 0, nSh: -0.18, nEl: 0.3, fSh: 0.18, fEl: -0.3, nWr: 0, fWr: 0 }, 4.66, 0.42, 'power2.inOut');
  // "Pera aí!" — mão espalmada para a câmera
  T({ nSh: -0.55, nEl: -2.3, nWr: 0.1, browL: 1, browR: 1.1, headScale: 1.03, lean: 0.03 }, 4.98, 0.22, 'back.out(1.6)');
  T({ headTilt: -0.04 }, 5.1, 0.2);
  // "Você também viu aquilo?"
  T({ nSh: -0.12, nEl: 1.4, nWr: -0.25, headTilt: 0.06, browL: 0.7, browR: 0.95 }, 5.85, 0.25, 'power2.out');      // mão estendida para o público
  T({ fSh: 2.05, fEl: 0.22, fWr: 0, headTilt: 0.12, browL: 0.35, browR: 1.2, browAng: -0.1, gx: 0.55, gy: -0.35 }, 6.45, 0.3, 'back.out(1.4)');   // polegar para trás
  T({ gx: 0, gy: 0 }, 6.95, 0.18);
  T({ nSh: -0.18, nEl: 0.3 }, 6.7, 0.35);
  // "Eu nunca imaginei..." — mão no peito, balança a cabeça
  T({ fSh: 0.18, fEl: -0.3, fWr: 0, nSh: 0.55, nEl: 2.15, nWr: 0.4, headTilt: -0.02, browL: 0.8, browR: 0.8, browAng: 0.2 }, 7.35, 0.3, 'power2.out');
  T({ shake: 1 }, 7.72, 0.1); T({ shake: 0 }, 8.25, 0.2);
  // "...encontrar algo assim" — braços abertos
  T({ nSh: -0.85, nEl: -0.95, nWr: 0.2, fSh: 0.85, fEl: 0.95, fWr: -0.2, browL: 1.1, browR: 1.1, headScale: 1.05, lean: -0.02 }, 8.45, 0.32, 'back.out(1.5)');
  // "por aqui!" — aponta para o chão
  T({ nSh: -0.3, nEl: -0.35, nWr: 0, fSh: 0.18, fEl: -0.3, fWr: 0, headTilt: 0.05, smile: 0.6 }, 9.25, 0.25, 'power2.out');
  T({ smile: 0.8, browAng: 0.05, headTilt: 0.03 }, 9.75, 0.25);
  tl.to({}, { duration: 0.01 }, DUR);
  return tl;
}
// formas de mão por trilha (chaves com mistura)
const maoN = [[0, 'relax'], [3.5, 'aberta'], [4.7, 'relax'], [4.95, 'aberta'], [5.85, 'aberta'], [6.7, 'relax'], [7.35, 'peito'], [8.45, 'aberta'], [9.25, 'aponta']];
const maoF = [[0, 'relax'], [3.5, 'aberta'], [4.7, 'relax'], [6.45, 'aponta'], [7.3, 'relax'], [8.45, 'aberta'], [9.25, 'relax']];
function trilha(keys, t, blend = 0.14) {
  let i = 0; for (let j = 0; j < keys.length; j++) if (keys[j][0] <= t) i = j;
  const k = clamp((t - keys[i][0]) / blend);
  return i === 0 ? MAOS[keys[0][1]] : mixHand(keys[i - 1][1], keys[i][1], smooth(k));
}
// piscadas
const PISC = [0.95, 2.45, 4.42, 5.72, 7.3, 9.05];
function blink(t) { let b = 0; for (const p of PISC) { const d = (t - p) / 0.14; if (d > 0 && d < 1) b = Math.max(b, Math.sin(Math.PI * d)); } return b > .5 ? 1 : b * 1.6; }

// ----- sincronização labial -----
const VIS = {
  A: { w: 1.0, o: 0.95, s: 0.1, r: 0 }, E: { w: 1.15, o: 0.5, s: 0.35, r: 0 }, I: { w: 1.2, o: 0.32, s: 0.45, r: 0 },
  O: { w: 0.8, o: 0.7, s: 0, r: 0.8 }, U: { w: 0.7, o: 0.4, s: 0, r: 1 }, M: { w: 0.95, o: 0, s: 0.15, r: 0 },
  F: { w: 1.0, o: 0.14, s: 0.1, r: 0 }, C: { w: 1.0, o: 0.32, s: 0.15, r: 0 }, L: { w: 1.0, o: 0.42, s: 0.15, r: 0 },
};
const letraVis = ch => {
  if (/[aáàâã]/.test(ch)) return 'A'; if (/[eéê]/.test(ch)) return 'E'; if (/[ií]/.test(ch)) return 'I';
  if (/[oóôõ]/.test(ch)) return 'O'; if (/[uú]/.test(ch)) return 'U'; if (/[mbp]/.test(ch)) return 'M';
  if (/[fv]/.test(ch)) return 'F'; if (/[lnr]/.test(ch)) return 'L'; return 'C';
};
export function prepararBoca(palavras, env) {
  const N = FPS * DUR + 1, arr = [];
  for (let fr = 0; fr < N; fr++) {
    const t = fr / FPS; let m = null;
    const w = palavras.find(p => t >= p.inicio - 0.02 && t < p.fim + 0.03);
    if (w) {
      const letras = w.texto.toLowerCase().replace(/[^a-záàâãéêíóôõúç]/g, '').replace(/qu/g, 'k').replace(/ch/g, 'x').replace(/nh/g, 'n').replace(/lh/g, 'l').replace(/(?<=[aeiou])m$/, '');
      const u = clamp((t - w.inicio) / (w.fim - w.inicio), 0, 0.999);
      const v = VIS[letraVis(letras[Math.floor(u * letras.length)] || 'a')];
      const e = clamp(0.35 + (env[fr] || 0) * 1.1, 0.3, 1.15);
      m = { w: v.w, o: v.o * e, s: v.s, r: v.r };
    } else m = { w: 1, o: 0, s: 0.3, r: 0 };
    arr.push(m);
  }
  // suavização temporal (coarticulação)
  const out = arr.map((m, i) => {
    const a = arr[Math.max(0, i - 1)], c = arr[Math.min(N - 1, i + 1)];
    return { w: (a.w + 2 * m.w + c.w) / 4, o: (a.o + 2 * m.o + c.o) / 4, s: (a.s + 2 * m.s + c.s) / 4, r: (a.r + 2 * m.r + c.r) / 4 };
  });
  return t => { const q = clamp(t * FPS, 0, N - 1), i = Math.floor(q), k = q - i, a = out[i], b = out[Math.min(N - 1, i + 1)];
    return { w: lerp(a.w, b.w, k), o: lerp(a.o, b.o, k), s: lerp(a.s, b.s, k), r: lerp(a.r, b.r, k) }; };
}

// ----- montagem da pose -----
export function criarAnimador(tl, boca) {
  const ruido = noise1(5), ruido2 = noise1(9);
  const lerAtu = t => { tl.seek(t, false); return { ...ATU }; };
  const hipYraw = t => {
    const a = lerAtu(t);
    const fase = (t - 0.12 - 0.04) / TS;
    const bob = -Math.cos(2 * Math.PI * fase) * 9 * a.walk;
    return -(lerp(394, 376, a.walk) + bob) + a.hipDy;   // em pé: 394 (joelhos destravados)
  };
  // simulações secundárias (precalculadas, determinísticas)
  const simY = simulate(hipYraw, { k: 160, c: 9 });
  const simX = simulate(hipX, { k: 90, c: 11 });
  const simX2 = simulate(hipX, { k: 40, c: 6 });
  const camXs = t => camAlvo(t).x;   // alvo já é suave (C1); sem mola para não gerar atraso constante

  function pose(t) {
    const a = lerAtu(t);
    const hx = hipX(t), hy = hipYraw(t);
    const N = comoAntes(footAt('N', t)), F = comoAntes(footAt('F', t));
    // braços: balanço oposto às pernas com atraso (follow-through)
    const ps = 2 * Math.PI * (t - 0.12 - 0.07) / (2 * TS);
    const sw = 0.42 * a.walk;
    const nSh = lerp(a.nSh, -sw * Math.cos(ps), a.walk), fSh = lerp(a.fSh, sw * Math.cos(ps), a.walk);
    const nEl = lerp(a.nEl, 0.28 + 0.38 * Math.max(0, -Math.cos(ps)), a.walk), fEl = lerp(a.fEl, 0.28 + 0.38 * Math.max(0, Math.cos(ps)), a.walk);
    const hairDy = clamp((simY(t) - hy) * 1.6, -18, 18), hairDx = clamp((simX(t) - hx) * -0.12, -14, 14);
    const shakeT = a.shake * Math.sin(t * 34) * 0.14;
    const micro = (1 - a.walk) * ruido(t * 0.9) * 0.025;
    const fala = boca(t);
    const gasp = a.gasp;
    const mouth = { w: lerp(fala.w, 0.8, gasp * (fala.o < 0.05 ? 1 : 0.2)), o: Math.max(fala.o, gasp * 0.7), s: lerp(fala.s, -0.1, gasp * 0.5) + (fala.o < 0.05 ? a.smile - 0.3 : 0), r: Math.max(fala.r, gasp * 0.65) };
    return {
      hip: P(hx, hy), lean: a.lean + 0.02 * Math.sin(ps * 2) * a.walk + clamp((simX2(t) - hx) * -0.0008, -0.06, 0.06) + micro,
      turn: a.turn, headTurn: clamp(a.headTurn + shakeT, -0.4, 1.12), headTilt: a.headTilt + micro * 1.4 + 0.015 * Math.sin(ps * 2 + 1) * a.walk,
      neck: 0, squash: a.squash, hem: clamp((simX(t) - hx) * 0.06, -8, 8) + Math.sin(t * 3.1) * 1.2, bagSwing: clamp((simX2(t) - hx) * 0.0016 + (simX(t) - hx) * 0.004, -0.5, 0.5) + 0.05 * Math.sin(ps) * a.walk,
      headScale: a.headScale,
      hair: { dx: hairDx, dy: hairDy },
      armN: { sh: nSh, el: nEl, wrist: a.nWr, hand: trilha(maoN, t), thumbSide: a.turn > 0.5 ? -1 : 1 },
      armF: { sh: fSh, el: fEl, wrist: a.fWr, hand: trilha(maoF, t), thumbSide: a.turn > 0.5 ? -1 : 1 },
      footN: N, footF: F,
      face: { open: a.open, blink: blink(t), gaze: P(a.gx + ruido2(t * 1.3) * 0.06 * (1 - a.walk), a.gy), pupil: a.pupil,
        browL: a.browL, browR: a.browR, browAng: a.browAng, mouth },
    };
  }
  function camera(t) {
    const al = camAlvo(t);
    const hand = P(ruido(t * 0.35 + 3) * 5 / al.z, ruido2(t * 0.3 + 7) * 4 / al.z);   // câmera na mão: amplitude constante na tela
    return { x: camXs(t) + hand.x, y: al.y + hand.y, z: al.z, rot: ruido(t * 0.25 + 11) * 0.12 };
  }
  return { pose, camera, footAt };
}
// Câmera em px de MUNDO (escala de lib/web/escala.js). Zoom é de lente: não altera proporções.
const CAM = {
  passeio: { z: 1.0, y: -585, frente: 0.35 },                 // plano geral: rua inteira, personagem com ~525 px
  percebe: { z: 1.22, y: -480, x: 0.55 },                     // aproxima e abre espaço para o portão à direita
  fala: { z: 2.2, y: -318, x: 0.28 },                         // plano médio-longo de frente para a câmera
};
function camAlvo(t) {
  const hx = hipX(t) * K_RIG, hf = HIP_FINAL * K_RIG, M = MUNDO.m;
  const k1 = smooth(prog(t, 2.9, 4.4)), k2 = easeInOut(prog(t, 4.62, 5.45)), k3 = smooth(prog(t, 5.5, 10));
  let x = hx + M(CAM.passeio.frente), y = CAM.passeio.y, z = CAM.passeio.z;
  x = lerp(x, hf + M(CAM.percebe.x), k1); z = lerp(z, CAM.percebe.z, k1); y = lerp(y, CAM.percebe.y, k1);
  x = lerp(x, hf + M(CAM.fala.x), k2); z = lerp(z, CAM.fala.z, k2); y = lerp(y, CAM.fala.y, k2);
  z = lerp(z, z * 1.035, k3);
  return { x, y, z };
}
