// Núcleo da produção: tempo, eases (GSAP), keyframes, câmera, mundo/escala, lip-sync, piscadas, caminhada e atores.
import { P, f, lerp, clamp, rng } from './util.js';
import { personagem, poseBase, RIG, JUNTAS, mixBoca, BOCAS } from './personagem.js';
import { criarMundo, REF } from '/lib/web/escala.js';
import { passosRegulares, criarPassos } from '/lib/web/locomocao.js';

export const W = 1080, H = 1920, FPS = 30;
export const PXM = 300;                                               // escala única da produção
export const MUNDO = criarMundo({ pxPorMetro: PXM, alturaOlho: 1.5, distancia: 12, largura: W, altura: H });
export const ALTURA_RIG = 1052;                                       // medida (bbox) do protagonista em pé — ver validar()
export const K_RIG = MUNDO.escalaRig(ALTURA_RIG, REF.adulto);         // rig → px de mundo

// ---------------- eases e keyframes (GSAP) ----------------
const EZ = {};
export const ease = name => (EZ[name] ||= (window.gsap ? gsap.parseEase(name) : (k => k)));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
/** keyframes: [[t, v, ease?], ...] — ease aplicado no trecho que CHEGA ao keyframe */
export function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) { const k = ease(e || 'power2.inOut')(prog(t, t0, t1)); return typeof v0 === 'number' ? lerp(v0, v1, k) : (k < .5 ? v0 : v1); }
  }
  return keys[keys.length - 1][1];
}
export const kfP = (t, keys) => P(kf(t, keys.map(([a, v, e]) => [a, v.x, e])), kf(t, keys.map(([a, v, e]) => [a, v.y, e])));
export const osc = (t, per, amp = 1, fase = 0) => Math.sin((t / per + fase) * Math.PI * 2) * amp;

// ---------------- palavras da narração ----------------
export let PAL = [];
export const setPalavras = p => { PAL = p; };
/** início da n-ésima ocorrência (1-based) de uma palavra (comparação sem pontuação/caixa) */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
export function tw(palavra, n = 1, campo = 'inicio') {
  let c = 0; for (const w of PAL) if (norm(w.texto) === norm(palavra) && ++c === n) return w[campo];
  throw new Error('palavra não encontrada: ' + palavra + ' #' + n);
}

// ---------------- lip-sync (visemas por letra dentro do tempo real de cada palavra) ----------------
const VIS = { a: 'A', á: 'A', â: 'A', ã: 'A', e: 'E', é: 'E', ê: 'E', i: 'I', í: 'I', o: 'O', ó: 'O', ô: 'O', õ: 'O', u: 'U', ú: 'U',
  m: 'M', b: 'M', p: 'M', f: 'F', v: 'F' };
export function bocaFalando(t, palavras, { base = 'fechada', ganho = 1 } = {}) {
  const w = palavras.find(p => t >= p.inicio - 0.03 && t < p.fim + 0.02);
  if (!w) return base;
  const letras = [...w.texto.toLowerCase().replace(/[^a-záâãéêíóôõúç]/g, '')];
  if (!letras.length) return base;
  const k = clamp((t - w.inicio) / Math.max(0.06, w.fim - w.inicio)), i = Math.min(letras.length - 1, Math.floor(k * letras.length));
  const v = VIS[letras[i]] || (i % 2 ? 'E' : 'A'), v2 = VIS[letras[Math.min(letras.length - 1, i + 1)]] || 'E';
  const frac = k * letras.length - i;
  const m = mixBoca(v, v2, clamp((frac - 0.6) / 0.4));
  // abre/fecha nas bordas da palavra
  const env = Math.min(1, (t - w.inicio + 0.03) / 0.07, (w.fim + 0.02 - t) / 0.07);
  return mixBoca(base, { ...m, o: m.o * ganho }, clamp(env));
}

// ---------------- piscadas irregulares (2–6 s) ----------------
export function piscar(t, seed = 1) {
  const R = rng(seed); let tt = -2;
  while (tt < t + 1) { tt += 2 + R() * 4; const d = t - tt; if (d >= 0 && d < 0.16) return Math.sin(d / 0.16 * Math.PI); }
  return 0;
}

// ---------------- ator: personagem colocado no mundo (escala única) ----------------
/** Desenha o personagem com pés em (x, y) de tela-local, escala `k` (px por unidade do rig) e sombra de contato */
export function ator(e, pz, x, y, k, { sombra = true, espelho = 1 } = {}) {
  const s = sombra ? `<ellipse cx="${f(x + (pz.hipX || 0) * k)}" cy="${f(y + 4)}" rx="${f(150 * k * (e.largura || 1))}" ry="${f(26 * k)}" fill="#1c1420" opacity=".28"/>` : '';
  return s + `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * espelho)} ${f(k)})">${personagem(e, pz)}</g>`;
}

// ---------------- caminhada com pés travados (lib/web/locomocao.js) ----------------
/**
 * Cria uma caminhada: { estado(t) → parte de pz (legs, hipX, hipDy, turn, lean, braços), passos, geo, fim }
 *  x0: posição inicial do quadril (rig), t0: início, n: nº de passos, frente: ±1, periodo (s), comprimento (rig)
 */
export function caminhada({ x0 = 0, t0 = 0, n = 8, frente = 1, periodo = 0.5, comprimento = 250, turn = 0.82 }) {
  const passos = passosRegulares({ inicio: x0 + frente * comprimento * 0.5, comprimento, periodo, t0, de: -2, ate: n, frente, angContato: -0.32 });
  passos[passos.length - 1].final = true;
  // passo final: pés juntos (parada)
  const ult = passos[passos.length - 1], pen = passos[passos.length - 2];
  ult.x = pen.x + frente * 36; ult.t = pen.t + periodo * 0.9;
  const geo = criarPassos(passos, RIG.pe, { balanco: periodo * 0.8, saida: periodo * 0.3, angSaida: 0.42, elevacao: 30, frente, contato: 0.1 });
  const v = comprimento / periodo, tFim = ult.t;
  const xFinal = (pen.x + ult.x) / 2;
  const hipXAt = t => {
    const tPen = pen.t;
    if (t <= tPen) return x0 + frente * v * (t - t0);
    const xa = x0 + frente * v * (tPen - t0);
    return lerp(xa, xFinal, ease('power2.out')(prog(t, tPen, tFim + 0.25)));
  };
  function estado(t) {
    const N = geo('N', t), F = geo('F', t);
    const andando = t < tFim + 0.2;
    const fase = ((t - t0) / periodo) * Math.PI;                       // um passo = meio ciclo
    const parada = prog(t, pen.t, tFim + 0.35);
    const bob = andando ? (Math.cos(fase * 2) * 9) * (1 - parada) : 0;
    const desce = lerp(34, 0, ease('power1.inOut')(parada));
    const swing = Math.sin(fase) * 0.42 * (1 - parada);                  // braços em oposição às pernas
    const L1 = RIG.braco + RIG.antebraco - 20;
    const braco = a => ({ alvo: P(Math.sin(a) * L1 * frente, Math.cos(a) * L1), mao: 'relax', cotovelo: -frente });
    return {
      hipX: hipXAt(t), hipDy: desce + bob, turn: lerp(turn * frente, 0.5 * frente, ease('power2.inOut')(prog(t, tFim - 0.1, tFim + 0.5))),
      lean: 0.035 * frente * (1 - parada),
      legs: { modo: 'passos', N, F },
      armR: braco(-swing), armL: braco(swing), pes: { N, F },
    };
  }
  return { estado, passos, geo, tFim, xFinal, frente };
}

export { poseBase, RIG, JUNTAS, BOCAS };
