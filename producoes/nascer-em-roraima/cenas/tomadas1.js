// Tomadas 1–11 (0 s – 54,6 s)
import { pessoa, FICHAS, EXP, mixExp, bebe, figurante, OL, forma, circ, elip, tubo } from './personagem.js';
import * as C from './cenarios.js';
import { BRASIL, RORAIMA, VENEZUELA, GUIANA, BOA_VISTA, DENSOS, proj, caminho } from './mapa.js';
import { E, chaves, pisca, respira, cam, pop, interrogacao, vinheta, linhasEnfase, lerp, clamp, prog, smooth, smoother, easeOut, easeInOut, rng, f, P, backOut } from './comum.js';
import { closedPath, openPath, noise1 } from './util.js';
import { passosRegulares, criarPassos } from '/lib/web/locomocao.js';
import { criarMundo } from '/lib/web/escala.js';

const G = FICHAS.garoto;
export const MUNDO = criarMundo({ pxPorMetro: 415, alturaOlho: 1.15, distancia: 10 });

/* ---------- caminhada com pés travados (lib/web/locomocao.js) ---------- */
export function criaCaminhada({ x0, t0, passo = 92, periodo = 0.4, n = 14, frente = 1, tParada = null }) {
  const pe = { calcanhar: P(-24, 22), ponta: P(52, 22), alturaTornozelo: 22 };
  let passos = passosRegulares({ inicio: x0, comprimento: passo, periodo, t0, de: -2, ate: n, frente, pes: ['L', 'R'] });
  if (tParada != null) {   // último passo: une os pés
    const k = passos.findIndex(p => p.t >= tParada);
    if (k > 0) { passos = passos.slice(0, k + 1); const u = passos[k], v = passos[k - 1]; u.x = v.x + frente * 6; u.final = true; u.angContato = -0.1; }
  }
  const geo = criarPassos(passos, pe, { balanco: periodo * 0.95, saida: 0.12, elevacao: 30, frente, contato: 0.08 });
  const v = (passo / periodo) * frente;
  const xFim = passos[passos.length - 1].x;
  const quadrilX = t => {
    if (tParada != null) {
      const tf = passos[passos.length - 1].t;
      if (t >= tf) return lerp(x0 + v * (tf - t0) - frente * passo * 0.5, xFim - frente * 3, easeOut(prog(t, tf, tf + 0.35)));
    }
    return x0 + v * (t - t0) - frente * passo * 0.5;
  };
  const parado = t => tParada != null && t >= passos[passos.length - 1].t + 0.3;
  return {
    geo, passos, quadrilX, parado,
    pose(t) {
      const qx = quadrilX(t);
      const L = geo('L', t), R = geo('R', t);
      const fase = ((t - t0) / periodo) * Math.PI;
      const mov = parado(t) ? 0 : 1;
      const bob = 12 * mov + Math.abs(Math.sin(fase)) * -7 * mov;
      return {
        x: qx, pes: { L: { x: L.tornozelo.x - qx, y: L.tornozelo.y, ang: L.ang }, R: { x: R.tornozelo.x - qx, y: R.tornozelo.y, ang: R.ang }, frente, atras: Math.sin(fase) > 0 ? 'L' : 'R' },
        bob, armL: { a: 12 + Math.sin(fase) * 16 * mov, e: 10 }, armR: { a: 12 - Math.sin(fase) * 16 * mov, e: 10 }, turn: 0.45 * frente * mov + 0.1 * frente, lean: 2 * frente * mov,
      };
    },
    validar(de, ate, s = 1) {
      return { de, ate, amostra: t => {
        const ps = this.pose(t), o = { ...ps, x: 0, y: 0 }; pessoa(G, o, t); const qx = ps.x, hipY = -G.H + 2 * G.headR + G.neck + ps.bob + G.torsoH;
        const L = geo('L', t), R = geo('R', t);
        const Lr = Math.abs(-22 - (hipY - ps.bob)) / 2 + 0.5;
        const j = o._juntas || {};
        return { pes: { L, R }, quadris: { L: P(qx - frente * 4, hipY), R: P(qx + frente * 4, hipY) }, geo, coxa: Lr, canela: Lr, frente, escala: s,
          joelhos: j.joelhoL ? { L: P(j.joelhoL.x + qx, j.joelhoL.y), R: P(j.joelhoR.x + qx, j.joelhoR.y) } : undefined,
          tornozelos: j.tornL ? { L: P(j.tornL.x + qx, j.tornL.y), R: P(j.tornR.x + qx, j.tornR.y) } : undefined };
      } };
    },
  };
}

/* ================= 1. MATERNIDADE — gancho ================= */
function t01(lt, t) {
  const z = lerp(1.0, 1.13, E(lt, 0, 2.16, easeInOut));
  let s = `<g transform="${cam(540, 1000, z)}">`;
  s += C.gradV([[0, '#cfe8df'], [1, '#a9d2c4']]);
  // janela com luz da manhã (fonte motivada, à esquerda)
  s += `<rect x="70" y="250" width="520" height="640" rx="14" fill="#8fd0f0" stroke="${OL}" stroke-width="8"/>`;
  s += C.gradV([[0, '#7cc6ee'], [1, '#d8f0fb']], 78, 258, 504, 624);
  s += C.nuvem(220 + lt * 12, 380, 0.8) + C.nuvem(470 + lt * 8, 470, 0.6, '#fff', 0.85);
  for (let i = 0; i < 6; i++) s += `<rect x="${90 + i * 82}" y="${740 - (i % 3) * 40}" width="70" height="${150 + (i % 3) * 40}" fill="#9db7c9" opacity=".8"/>`;
  s += C.buriti(150, 890, 230, t, 4, '#4f8f45', '#3b7134', 4) + C.buriti(520, 890, 190, t, 7, '#4f8f45', '#3b7134', 4);
  s += `<path d="M330 258V882M78 570H582" stroke="${OL}" stroke-width="8"/>`;
  s += `<path d="M40 230Q110 560 60 920L150 920Q190 560 150 230z" fill="#f2b8a2" stroke="${OL}" stroke-width="6"/><path d="M560 230Q640 560 600 920L690 920Q700 560 640 230z" fill="#f2b8a2" stroke="${OL}" stroke-width="6"/>`;
  s += `<rect x="20" y="215" width="700" height="24" rx="10" fill="#c9a07a" stroke="${OL}" stroke-width="6"/>`;
  // feixe de luz
  s += `<path d="M90 260L600 260L1080 1700L320 1900z" fill="#fff8d8" opacity=".18"/>`;
  // quadro na parede + cabeceira da cama
  s += `<rect x="760" y="380" width="230" height="170" rx="10" fill="#f6efe2" stroke="${OL}" stroke-width="6"/><path d="M790 520l50-70l40 50l30-30l50 50z" fill="#7cb87a" stroke="${OL}" stroke-width="4"/><circle cx="930" cy="430" r="22" fill="#f6c945" stroke="${OL}" stroke-width="4"/>`;
  // mãe
  const bl = pisca(t, 11);
  const mae = { x: 560, y: 1700, s: 1.6, exp: mixExp('sorriso', 'feliz', E(lt, 1.25, 1.6)), look: { x: lerp(-0.2, 0.15, E(lt, 0.8, 1.4)), y: lerp(0.9, 0.5, E(lt, 1.2, 1.6)) },
    blink: bl, bob: respira(t, 1, 2), headTilt: lerp(-6, -3, E(lt, 0, 2)), turn: -0.1,
    armL: { a: 18, e: -92 }, armR: { a: 22, e: -100 },
    extra: (F, g) => bebe(15, g.shY + 128, 1.0, { abre: E(lt, 0.9, 1.25), blink: pisca(t, 19) * (lt > 1.3 ? 1 : 0), olhar: lerp(0, 0.6, E(lt, 1.2, 1.7)), mexe: Math.sin(t * 3) * 0.6 }) };
  s += pessoa(FICHAS.mae, mae, t);
  // lençol da cama em primeiro plano (mãe sentada no leito)
  s += forma('M-60 1330Q300 1290 560 1320Q820 1290 1140 1330V2100H-60z', '#f4f1ea', 7) + `<path d="M-60 1400Q540 1360 1140 1400" stroke="#cfd8dc" stroke-width="10" fill="none"/><path d="M200 1480q120 -30 240 0M640 1520q100 -30 200 0" stroke="#d5dde0" stroke-width="7" fill="none"/>`;
  s += `</g>`;
  // etiqueta diegética RORAIMA (estilo das referências) aparece em "Roraima"
  const k = pop(lt, 1.22, 0.4);
  if (k > 0) s += C.etiqueta(540, 330, 'RORAIMA', { tam: 78, esc: k, fundo: '#1e2430', cor: '#ffd43b', icone: '' }) + C.pino(540 - 175 * k, 340, 0.7 * k, '#e74c3c');
  s += vinheta(0.35);
  return s;
}

/* ================= 2. "Como seria a sua vida?" — casa em Boa Vista ================= */
function t02(lt, t) {
  const z = lerp(1.08, 1.0, E(lt, 0, 1.56, easeOut));
  let s = `<g transform="${cam(540, 1000, z)}">`;
  s += C.gradV([[0, '#58b4e8'], [0.55, '#a9dcf3'], [1, '#f3e3b8']]);
  s += C.sol(860, 300, 70);
  s += C.nuvem(200 + lt * 10, 360, 0.9) + C.nuvem(700 + lt * 6, 500, 0.6, '#fff', 0.9);
  // casas da vizinhança (parede 3,2 m; porta 2,1 m) em d = 5 m, mesma escala do garoto
  const chao = 1420, zz = 0.86;
  const lay = (d, c) => `<g transform="translate(540 ${chao}) scale(${f(zz)}) translate(0 ${f(MUNDO.chaoY(d))}) scale(${f(MUNDO.p(d))})">${c}</g>`;
  let viz = C.casa(-1150, 0, 640, MUNDO.m(3.2), '#f2d39b', '#d6b57a', '#c0573b', { porta: { w: MUNDO.m(0.9), h: MUNDO.m(2.1) } });
  viz += C.casa(-380, 0, 760, MUNDO.m(3.3), '#9fd6c8', '#7bb8a8', '#b3483a', { porta: { w: MUNDO.m(0.9), h: MUNDO.m(2.1) } });
  viz += C.casa(520, 0, 640, MUNDO.m(3.2), '#f4b6a6', '#d69485', '#a8483a', { porta: { w: MUNDO.m(0.9), h: MUNDO.m(2.1) } });
  viz += `<rect x="-2000" y="0" width="4000" height="${f(MUNDO.m(0.6))}" fill="#cbb88f"/>`;
  s += lay(5, viz);
  s += lay(2.5, C.buriti(820, 0, MUNDO.m(6), t, 3) + C.caimbe(-900, 0, MUNDO.m(2.4), t, 5) + `<rect x="-2000" y="-14" width="4000" height="28" fill="#8cbf5a"/>`);
  const gy = chao + MUNDO.chaoY(1.2) * zz;
  s += `<rect x="-200" y="${f(gy)}" width="1500" height="900" fill="#d9c08a"/><rect x="-200" y="${f(gy)}" width="1500" height="14" fill="#c4a96f"/>`;
  s += C.capim(-100, 1180, gy + 30, 30, t, 3, '#9db64e', '#7f9a3a', 26, 0.6);
  // garoto: olha em volta, coça a cabeça
  const coca = E(lt, 0.45, 0.75);
  const g = { x: 540, y: chao, s: zz, exp: mixExp('curioso', 'duvida', E(lt, 0.8, 1.1)), blink: pisca(t, 2), bob: respira(t, 2, 2),
    look: { x: chaves(lt, [[0, -0.8], [0.4, 0.8], [0.9, 0], [1.2, 0.3]]), y: -0.3 }, headTilt: chaves(lt, [[0, -4], [0.5, 6], [1.2, 3]]), turn: chaves(lt, [[0, -0.3], [0.4, 0.3], [0.9, 0]]),
    armR: { a: lerp(12, 160, coca), e: lerp(6, 70, coca), mao: 'punho' }, armL: { a: 14, e: 8 } };
  if (coca > 0.9) g.armR.a += Math.sin(t * 18) * 4;
  s += pessoa(G, g, t);
  s += `</g>`;
  const q = [[0.25, 300, 520, -12], [0.55, 790, 470, 10], [0.85, 560, 300, 0]];
  for (const [tq, x, y, r] of q) { const k = pop(lt, tq, 0.35); if (k > 0) s += interrogacao(x, y + Math.sin(t * 3 + x) * 8, 1.1 * k, 1, r + Math.sin(t * 2 + x) * 5); }
  s += vinheta(0.25);
  return s;
}

/* ================= 3–4. MAPA: menos populoso, extremo norte, fronteiras ================= */
function t03(lt, t) {
  const T = 3.72 + lt;
  const pr = proj(540, 760, 21.5, -54, -14);
  // câmera: geral → zoom em Roraima a partir de "localizado" (8,12)
  const rr = pr(BOA_VISTA);
  const kz = E(T, 8.12, 9.4, easeInOut);
  const z = lerp(lerp(1.0, 1.04, E(T, 3.72, 8)), 3.4, kz);
  const cx = lerp(540, rr.x + 12, kz), cy = lerp(760, rr.y + 40, kz);
  let s = C.gradV([[0, '#efe0bf'], [1, '#e1caa0']]);
  for (let i = 0; i < 14; i++) s += `<path d="M${i * 90 - 40} 0V1920" stroke="#d9c194" stroke-width="3" opacity=".5"/>`;
  s += C.grao(4, 220, 1080, 1920, '#7a5a30', 0.05);
  s += `<g transform="${cam(cx, cy, z)}">`;
  const vizOp = E(T, 9.4, 10.2);
  s += `<path d="${caminho(VENEZUELA, pr)}" fill="#d8c7a3" stroke="${OL}" stroke-width="${f(5 / z * 1.4)}" opacity="${f(0.5 + vizOp * 0.5)}"/>`;
  s += `<path d="${caminho(GUIANA, pr)}" fill="#d8c7a3" stroke="${OL}" stroke-width="${f(5 / z * 1.4)}" opacity="${f(0.5 + vizOp * 0.5)}"/>`;
  // destaques de fronteira
  const kv = E(T, 11.92, 12.35), kg = E(T, 12.92, 13.3);
  if (kv > 0) s += `<path d="${caminho(VENEZUELA, pr)}" fill="#e9a23b" opacity="${f(kv * 0.9)}" stroke="${OL}" stroke-width="${f(7 / z * 1.4)}"/>`;
  if (kg > 0) s += `<path d="${caminho(GUIANA, pr)}" fill="#5aa469" opacity="${f(kg * 0.9)}" stroke="${OL}" stroke-width="${f(7 / z * 1.4)}"/>`;
  s += `<path d="${caminho(BRASIL, pr)}" fill="#f6f0e0" stroke="${OL}" stroke-width="${f(8 / Math.sqrt(z))}" stroke-linejoin="round"/>`;
  // Roraima pulsando
  const kr = E(T, 4.24, 4.7), pulse = 0.5 + 0.5 * Math.sin(T * 5);
  s += `<path d="${caminho(RORAIMA, pr)}" fill="${kr > 0 ? '#ef7d3c' : '#f6f0e0'}" opacity="${f(lerp(1, 0.85 + pulse * 0.15, kr))}" stroke="${OL}" stroke-width="${f(6 / Math.sqrt(z))}"/>`;
  // densidade populacional ilustrativa
  const r = rng(77);
  DENSOS.forEach((c, i) => {
    const q = pr(c), k = pop(T, 5.6 + i * 0.08, 0.3);
    if (k <= 0) return;
    for (let j = 0; j < 9; j++) s += C.bonequinho(q.x + (r() - 0.5) * 70, q.y + (r() - 0.5) * 50 + 15, 0.75 * k, '#3c4a5c');
  });
  const kRR = pop(T, 6.7, 0.35);
  if (kRR > 0) s += C.bonequinho(rr.x, rr.y + 14, 0.75 * kRR, '#7a2e12');
  // Boa Vista
  if (T > 9.2) s += C.pino(rr.x, rr.y, 0.32 * pop(T, 9.3), '#e74c3c');
  // equador
  const eq = pr([-80, 0]).y;
  s += `<path d="M-200 ${f(eq)}H1400" stroke="#c0392b" stroke-width="${f(3 / z * 2)}" stroke-dasharray="${f(14 / z * 2)} ${f(10 / z * 2)}" opacity="${f(0.35 + kz * 0.4)}"/>`;
  s += `</g>`;
  // bússola "norte"
  const kn = pop(T, 9.56, 0.45);
  if (kn > 0) {
    s += `<g transform="translate(880 330) scale(${f(kn)}) rotate(${f(Math.sin(T * 6) * 6 * (1 - E(T, 9.6, 10.6)))})">${circ(0, 0, 70, '#f6f0e0', 7)}<path d="M0 -58L22 0L0 58L-22 0z" fill="#c0392b" stroke="${OL}" stroke-width="5"/><path d="M0 0L22 0L0 58L-22 0z" fill="#3c4a5c"/><text x="0" y="-82" text-anchor="middle" font-family="Anton" font-size="54" fill="${OL}">N</text></g>`;
  }
  // rótulos
  const kM = pop(T, 5.98, 0.4) * (1 - E(T, 8.0, 8.3));
  if (kM > 0) s += C.etiqueta(540, 300, 'MENOS POPULOSO', { tam: 62, esc: kM, cor: '#ffd43b' });
  const kNome = pop(T, 4.3, 0.4) * (1 - E(T, 7.9, 8.2));
  if (kNome > 0) { const q = { x: 540 + (rr.x - 540) * 1.04, y: 760 + (rr.y - 760) * 1.04 }; s += C.etiqueta(q.x - 120, q.y + 40, 'RR', { tam: 46, esc: kNome }); }
  if (T > 11.92) s += C.etiqueta(250, 640, 'VENEZUELA', { tam: 64, esc: pop(T, 11.92), fundo: '#7a4a12', cor: '#fff3d6' });
  if (T > 12.92) s += C.etiqueta(830, 1000, 'GUIANA', { tam: 64, esc: pop(T, 12.92), fundo: '#1f5a33', cor: '#eaffef' });
  if (T > 9.3 && T < 11.9) s += C.etiqueta(540, 560 + 0 * kz, 'BOA VISTA', { tam: 50, esc: pop(T, 9.4) * (1 - E(T, 11.5, 11.85)), op: 1 });
  // garoto apontando (em tela, plano de frente)
  const ex = T < 8.98 ? 'curioso' : T < 10.7 ? 'surpreso' : 'curioso';
  const gx = lerp(870, 900, kz);
  s += pessoa(G, { x: gx, y: 1450, s: 0.82, exp: EXP[ex], blink: pisca(T, 3), bob: respira(T, 3, 2), look: { x: -0.7, y: -0.9 }, turn: -0.3, headTilt: -4,
    armL: { a: lerp(20, 150, E(T, 4.0, 4.4)), e: lerp(5, 15, E(T, 4.0, 4.4)), mao: 'aponta' }, armR: { a: 12, e: 6 } }, T);
  return s;
}

/* ================= 5. BOA VISTA — caminhada pela avenida ================= */
export const CAM5 = criaCaminhada({ x0: 200, t0: 13.64, passo: 92, periodo: 0.4, n: 14, frente: 1 });
function t05(lt, t) {
  const T = 13.64 + lt;
  const ps = CAM5.pose(T);
  const z = 0.92;
  const camx = ps.x + 60;
  const chao = 1500;
  let s = C.gradV([[0, '#3fa6e6'], [0.5, '#9fd8f2'], [1, '#f6e4b5']]);
  s += C.sol(880, 260, 64);
  s += C.nuvem(180 - lt * 6, 330, 1.0) + C.nuvem(640 - lt * 4, 450, 0.7, '#fff', 0.9);
  const lay = (d, conteudo) => `<g transform="translate(540 ${chao}) scale(${f(z)}) translate(${f(-camx * MUNDO.p(d))} 0) translate(0 ${f(MUNDO.chaoY(d))}) scale(${f(MUNDO.p(d))})">${conteudo}</g>`;
  // prédios ao fundo (d = 14 m) — 2 andares ≈ 6,5 m
  let fundo = '';
  const cores = [['#f4d6a0', '#d6b57a'], ['#a6d8cf', '#82b9ae'], ['#f4b9a7', '#d79786'], ['#d9d4f0', '#b8b2d6'], ['#f6e3a1', '#d8c37c']];
  for (let i = -2; i < 9; i++) { const [c1, c2] = cores[(i + 10) % 5]; fundo += C.predio(i * 620, 0, 560, MUNDO.m(i % 2 ? 6.4 : 3.6), c1, c2, { seed: i + 20, porta: i % 2 ? null : { w: MUNDO.m(0.9), h: MUNDO.m(2.1) }, toldo: i % 3 === 0 ? ['#e74c3c', '#fff'] : null }); }
  s += lay(14, fundo + `<rect x="-3000" y="0" width="9000" height="${f(MUNDO.m(1.2))}" fill="#cfc4ad"/>`);
  // canteiro central da avenida larga com árvores (d = 7 m)
  let meio = `<rect x="-3000" y="-20" width="9000" height="40" fill="#8cbf5a" stroke="${OL}" stroke-width="5"/>`;
  for (let i = -3; i < 8; i++) if (i !== 0) meio += i % 2 ? C.buriti(i * 760 + 200, -10, MUNDO.m(6), T, i + 40) : C.caimbe(i * 760 + 200, -10, MUNDO.m(3.6), T, i + 50, '#5f9a3e', '#47792e');
  // placa BOA VISTA
  meio += `<g transform="translate(150 -10)"><rect x="-12" y="${f(-MUNDO.m(3.2))}" width="24" height="${f(MUNDO.m(3.2))}" fill="#7a7f87" stroke="${OL}" stroke-width="5"/><rect x="430" y="${f(-MUNDO.m(3.2))}" width="24" height="${f(MUNDO.m(3.2))}" fill="#7a7f87" stroke="${OL}" stroke-width="5"/>` +
    `<rect x="-40" y="${f(-MUNDO.m(4.6))}" width="520" height="${f(MUNDO.m(1.5))}" rx="16" fill="#1f7a46" stroke="${OL}" stroke-width="6"/><rect x="-26" y="${f(-MUNDO.m(4.6) + 14)}" width="492" height="${f(MUNDO.m(1.5) - 28)}" rx="10" fill="none" stroke="#fff" stroke-width="5"/>` +
    `<text x="220" y="${f(-MUNDO.m(4.6) + MUNDO.m(1.5) * 0.66)}" text-anchor="middle" font-family="Anton" font-size="140" fill="#fff" letter-spacing="6">BOA VISTA</text></g>`;
  s += lay(7, meio);
  // pista com carros (d = 3,5 m … 6 m)
  const yP = MUNDO.chaoY(5.5);
  s += `<rect x="0" y="${f(chao + MUNDO.chaoY(6.6) * z)}" width="1080" height="${f((MUNDO.chaoY(1.2) - MUNDO.chaoY(6.6)) * z)}" fill="#5b5f66"/>`;
  for (let i = -1; i < 14; i++) { const x = (i * 260 - camx * MUNDO.p(4) * z) % 3640; s += `<rect x="${f(((x % 1300) + 1300) % 1300 - 160)}" y="${f(chao + MUNDO.chaoY(4) * z)}" width="110" height="12" fill="#f4f1ea" opacity=".85"/>`; }
  s += lay(6.0, C.carro(-300 + (T - 13.64) * 900, 0, 1.0 * MUNDO.m(1.45) / 142, '#e74c3c', 1, T) + C.carro(2600 - (T - 13.64) * 700, 0, MUNDO.m(1.45) / 142, '#f6c945', -1, T));
  // calçada (d = 0)
  s += `<rect x="0" y="${f(chao + MUNDO.chaoY(1.2) * z)}" width="1080" height="${f(500)}" fill="#e3d6bd"/><rect x="0" y="${f(chao + MUNDO.chaoY(1.2) * z)}" width="1080" height="14" fill="#b9ab90"/>`;
  for (let i = -2; i < 10; i++) { const x = i * 200 - ((camx * z) % 200); s += `<path d="M${f(x)} ${f(chao + MUNDO.chaoY(1.2) * z)}L${f(x - 60)} 1920" stroke="#cbbd9f" stroke-width="5"/>`; }
  // garoto
  s += `<g transform="translate(540 ${chao}) scale(${f(z)}) translate(${f(-camx)} 0)">` + pessoa(G, { ...ps, y: 0, s: 1, exp: mixExp('sorriso', 'feliz', E(T, 15.9, 16.5)), blink: pisca(T, 4), look: { x: 0.6, y: -0.1 } }, T) + `</g>`;
  // primeiro plano: poste desfocado passando
  const fx = 1500 - (camx * 1.25) % 3400;
  s += `<rect x="${f(fx)}" y="0" width="34" height="1920" fill="#4a4f57" opacity=".7" filter="url(#desfoque)"/>`;
  if (T > 15.96) s += C.etiqueta(540, 330, 'ÚNICA CAPITAL', { tam: 54, esc: pop(T, 15.96) * (1 - E(T, 18.0, 18.26)) });
  s += vinheta(0.25);
  return s;
}

/* ================= 6. GLOBO — hemisfério norte ================= */
function t06(lt, t) {
  const T = 18.26 + lt;
  const R = 400, cx = 540, cy = 980;
  const lon0 = lerp(-50, -61, E(T, 18.26, 21.4, easeInOut)), lat0 = lerp(-8, 2, E(T, 18.26, 21.4, easeInOut));
  const ortho = ([lo, la]) => {
    const l = (lo - lon0) * Math.PI / 180, p = la * Math.PI / 180, p0 = lat0 * Math.PI / 180;
    return { x: cx + R * Math.cos(p) * Math.sin(l), y: cy - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)) };
  };
  let s = C.gradV([[0, '#0f1d3a'], [1, '#22355e']]);
  const r = rng(12); for (let i = 0; i < 90; i++) s += `<circle cx="${f(r() * 1080)}" cy="${f(r() * 1920)}" r="${f(1 + r() * 2.5)}" fill="#fff" opacity="${f(0.3 + 0.5 * Math.abs(Math.sin(T * 2 + i)))}"/>`;
  s += C.radial(cx, cy, R * 1.35, [[0.72, '#6fc3ff', 0.35], [1, '#6fc3ff', 0]]);
  const cg = 'clipGlobo';
  s += `<defs><clipPath id="${cg}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`;
  s += circ(cx, cy, R, '#2f86c9', 9);
  s += `<g clip-path="url(#${cg})">`;
  for (const pol of [VENEZUELA, GUIANA, BRASIL]) s += `<path d="${caminho(pol, ortho)}" fill="${pol === BRASIL ? '#7cc26a' : '#a4d07a'}" stroke="${OL}" stroke-width="5"/>`;
  s += `<path d="${caminho(RORAIMA, ortho)}" fill="#ef7d3c" stroke="${OL}" stroke-width="5"/>`;
  // hemisfério norte em destaque
  const kh = E(T, 19.3, 19.8);
  let eqd = ''; for (let lo = -140; lo <= 40; lo += 4) { const q = ortho([lo, 0]); eqd += `${eqd ? 'L' : 'M'}${f(q.x)} ${f(q.y)}`; }
  const top = ortho([lon0, 89.9]);
  s += `<path d="${eqd}L${cx + R + 10} ${cy - R - 10}L${cx - R - 10} ${cy - R - 10}z" fill="#ffe27a" opacity="${f(kh * 0.28)}"/>`;
  s += `<path d="${eqd}" stroke="#ff4d3d" stroke-width="7" fill="none" stroke-dasharray="22 12" stroke-dashoffset="${f(-T * 40)}"/>`;
  s += `<circle cx="${cx - 120}" cy="${cy - 140}" r="${R}" fill="#fff" opacity=".08"/></g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${OL}" stroke-width="9"/>`;
  const bv = ortho(BOA_VISTA);
  s += C.pino(bv.x, bv.y, 0.6 * pop(T, 18.5), '#e74c3c');
  if (T > 19.38) s += C.etiqueta(540, 410, 'HEMISFÉRIO NORTE', { tam: 70, esc: pop(T, 19.38), cor: '#ffd43b' });
  // garoto pequenino sobre o globo, acenando (escala de infográfico)
  const kg = pop(T, 18.7, 0.5);
  if (kg > 0) s += pessoa(G, { x: bv.x - 30, y: bv.y - 66, s: 0.26 * kg, exp: EXP.feliz, blink: pisca(T, 5), armR: { a: 150 + Math.sin(T * 9) * 18, e: 20, mao: 'aberta' }, armL: { a: 15, e: 5 }, sombraOp: 0 }, T);
  return s;
}

/* ================= 7. PLANO URBANO RADIAL (vista aérea) ================= */
function t07(lt, t) {
  const T = 21.48 + lt;
  const z = lerp(1.35, 1.0, E(T, 21.48, 24.3, easeInOut)), rot = lerp(-8, 4, E(T, 21.48, 24.3));
  const ox = 900, oy = 980;      // praça central junto ao rio
  let s = `<rect width="1080" height="1920" fill="#b9cf8a"/>`;
  s += `<g transform="${cam(620, 980, z, rot)}">`;
  s += `<rect x="-600" y="-400" width="2400" height="2800" fill="#c6d79a"/>`;
  // quadras em leque
  const r = rng(31);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const a0 = Math.PI * (0.52 + i * 0.11), a1 = a0 + 0.09, r0 = 140 + j * 150, r1 = r0 + 112;
    const pts = [[a0, r0], [a1, r0], [a1, r1], [a0, r1]].map(([a, rr]) => `${f(ox + Math.cos(a) * rr)} ${f(oy - Math.sin(a) * rr * 0.98)}`);
    s += `<path d="M${pts[0]}A${r0} ${r0} 0 0 0 ${pts[1]}L${pts[2]}A${r1} ${r1} 0 0 1 ${pts[3]}z" fill="${['#e8dcc0', '#d8e5b8', '#efd9b4'][(i + j) % 3]}" stroke="${OL}" stroke-width="4"/>`;
    for (let k = 0; k < 3; k++) { const a = lerp(a0, a1, 0.2 + k * 0.3), rr = lerp(r0, r1, 0.3 + r() * 0.4); s += r() > 0.4 ? `<rect x="${f(ox + Math.cos(a) * rr - 12)}" y="${f(oy - Math.sin(a) * rr - 12)}" width="24" height="24" fill="${['#f4b6a6', '#9fd6c8', '#f2d39b', '#fff'][k]}" stroke="${OL}" stroke-width="3"/>` : `<circle cx="${f(ox + Math.cos(a) * rr)}" cy="${f(oy - Math.sin(a) * rr)}" r="14" fill="#4f8f45" stroke="${OL}" stroke-width="3"/>`; }
  }
  // avenidas radiais largas
  for (let i = 0; i <= 9; i++) {
    const a = Math.PI * (0.515 + i * 0.11);
    const x1 = ox + Math.cos(a) * 1400, y1 = oy - Math.sin(a) * 1400;
    s += `<path d="M${ox} ${oy}L${f(x1)} ${f(y1)}" stroke="${OL}" stroke-width="40"/><path d="M${ox} ${oy}L${f(x1)} ${f(y1)}" stroke="#6b6f76" stroke-width="30"/><path d="M${ox} ${oy}L${f(x1)} ${f(y1)}" stroke="#f6e9a8" stroke-width="3" stroke-dasharray="20 18"/>`;
    // carros
    for (let c = 0; c < 3; c++) {
      const u = ((T * 0.09 + c * 0.33 + i * 0.07) % 1), rr = 120 + u * 1150, dir = c % 2 ? 1 : -1;
      const rr2 = dir > 0 ? rr : 1270 - rr + 120;
      s += `<rect x="${f(ox + Math.cos(a) * rr2 - 9)}" y="${f(oy - Math.sin(a) * rr2 - 6)}" width="18" height="12" rx="3" fill="${['#e74c3c', '#f6c945', '#2980b9'][c]}" stroke="${OL}" stroke-width="2" transform="rotate(${f(-a * 180 / Math.PI)} ${f(ox + Math.cos(a) * rr2)} ${f(oy - Math.sin(a) * rr2)})"/>`;
    }
  }
  // praça do centro cívico
  s += circ(ox, oy, 130, '#9cc46a', 6) + circ(ox, oy, 70, '#e8dcc0', 5) + circ(ox, oy, 26, '#5aa0d8', 4);
  // rio Branco
  s += `<path d="M1120 -300Q1020 600 1100 980Q1180 1500 1060 2300L1600 2300L1600 -300z" fill="#5aa0d8" stroke="${OL}" stroke-width="7"/>` + C.ondas(1080, 1500, 700, T, '#fff', 0.5) + C.ondas(1100, 1500, 1300, T + 1, '#fff', 0.5);
  s += `</g>`;
  if (T > 21.48) s += C.etiqueta(540, 330, 'AVENIDAS LARGAS', { tam: 66, esc: pop(T, 21.6), cor: '#ffd43b' });
  if (T > 22.98) s += C.etiqueta(540, 460, 'PLANEJAMENTO URBANO', { tam: 58, esc: pop(T, 22.98) });
  s += vinheta(0.3);
  return s;
}

/* ================= 8. "O que muita gente imagina" → floresta ================= */
function t08(lt, t) {
  const T = 24.34 + lt;
  let s = '';
  if (T < 27.1) {
    // pessoas imaginando a floresta (balão de pensamento)
    s += C.gradV([[0, '#f0e2c4'], [1, '#e0cba0']]);
    for (let i = 0; i < 12; i++) s += `<path d="M${i * 100 - 30} 0V1920" stroke="#e4d2ab" stroke-width="40" opacity=".5"/>`;
    s += `<rect x="0" y="1330" width="1080" height="600" fill="#cdb38a"/><rect x="0" y="1330" width="1080" height="16" fill="#b39a72"/>`;
    const k = E(T, 24.6, 25.3, backOut);
    s += `<g transform="translate(540 640) scale(${f(k)})">` + C.nuvem(-20, 120, 3.0, '#fff', 1, 7) + `<g clip-path="url(#nuvClip)">`;
    s += `<defs><clipPath id="nuvClip"><ellipse cx="0" cy="20" rx="300" ry="190"/></clipPath></defs>`;
    s += `<rect x="-320" y="-200" width="640" height="420" fill="#2f7a46"/>`;
    for (let i = 0; i < 9; i++) s += C.arvoreFloresta(-300 + i * 75, 230, 260 + (i % 3) * 40, T, i + 60);
    s += `</g></g>`;
    s += `<circle cx="420" cy="960" r="26" fill="#fff" stroke="${OL}" stroke-width="6" opacity="${f(k)}"/><circle cx="460" cy="1040" r="16" fill="#fff" stroke="${OL}" stroke-width="5" opacity="${f(k)}"/>`;
    const nod = Math.sin(T * 6) * 3;
    s += pessoa(figurante(0), { x: 220, y: 1700, s: 0.9, exp: EXP.sorriso, blink: pisca(T, 21), look: { x: 0.4, y: -0.8 }, headTilt: 4 + nod, armR: { a: 100, e: 70 } }, T);
    s += pessoa(figurante(1), { x: 540, y: 1730, s: 0.92, exp: EXP.curioso, blink: pisca(T, 22), look: { x: 0, y: -1 }, headTilt: -3 - nod }, T);
    s += pessoa(figurante(4), { x: 860, y: 1700, s: 0.9, exp: EXP.sorriso, blink: pisca(T, 23), look: { x: -0.4, y: -0.8 }, headTilt: -5 + nod, armL: { a: 30, e: 60 } }, T);
    s += vinheta(0.3);
    return s;
  }
  // garoto "cercado" por floresta densa
  const z = lerp(1.05, 1.18, E(T, 27.1, 30.84));
  s += `<g transform="${cam(540, 1050, z)}">`;
  s += C.gradV([[0, '#0f3b24'], [1, '#1b5a34']]);
  for (let L = 0; L < 3; L++) for (let i = 0; i < 8; i++) s += C.arvoreFloresta(-60 + i * 170 + L * 60, 900 + L * 260, 700 - L * 60, T, i * 3 + L * 20 + 80, [['#174d2c', '#123f24', '#1d5a33'], ['#1f6b3a', '#185a30', '#2a8048'], ['#2a8048', '#22703d', '#34925a']][L]);
  s += `<rect x="-200" y="1400" width="1500" height="700" fill="#2a4a22"/>`;
  // raios de luz filtrada
  for (let i = 0; i < 4; i++) s += `<path d="M${200 + i * 230} 0L${260 + i * 230} 0L${f(420 + i * 260)} 1500L${f(330 + i * 260)} 1500z" fill="#e9ffb0" opacity="${f(0.08 + 0.04 * Math.sin(T * 1.5 + i))}"/>`;
  // cipós
  for (let i = 0; i < 5; i++) s += `<path d="M${120 + i * 210} 0Q${f(140 + i * 210 + Math.sin(T + i) * 20)} 400 ${110 + i * 210} ${500 + (i % 3) * 120}" stroke="#3f7d3a" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  const pr = E(T, 28.66, 29.0);
  s += pessoa(G, { x: 540, y: 1500, s: 1.0, exp: mixExp('curioso', 'preocupado', E(T, 28.1, 28.6)), blink: pisca(T, 6), bob: respira(T, 6, 2),
    look: { x: chaves(T, [[27.1, -0.8], [27.9, 0.8], [28.8, -0.3], [29.6, 0.5]]), y: -0.4 }, turn: chaves(T, [[27.1, -0.3], [27.9, 0.3], [28.8, -0.1]]), headTilt: chaves(T, [[27.1, -3], [28, 4], [29, -2]]),
    armL: { a: lerp(14, 40, pr), e: lerp(6, 40, pr) }, armR: { a: lerp(14, 40, pr), e: lerp(6, 40, pr) } }, T);
  // folhagem de primeiro plano
  s += `<path d="M-60 1920Q60 1500 260 1420Q140 1700 200 1920z" fill="#123f24" stroke="${OL}" stroke-width="6"/><path d="M1140 1920Q1020 1480 820 1440Q950 1700 880 1920z" fill="#123f24" stroke="${OL}" stroke-width="6"/>`;
  s += `</g>`;
  if (T > 29.34) s += C.etiqueta(540, 320, 'FLORESTA AMAZÔNICA', { tam: 62, esc: pop(T, 29.34), cor: '#ffd43b', rot: -2 });
  s += vinheta(0.5, '#06140c');
  return s;
}

/* ================= 9. LAVRADO ================= */
export const CAM9 = criaCaminhada({ x0: -60, t0: 30.84, passo: 92, periodo: 0.42, n: 16, frente: 1, tParada: 33.6 });
function t09(lt, t) {
  const T = 30.84 + lt;
  const ps = CAM9.pose(T);
  const camx = lerp(-120, ps.x + 80, E(T, 30.84, 31.6)) * 0 + lerp(80, 560, E(T, 30.84, 34.2, easeInOut));
  const z = lerp(0.82, 0.88, E(T, 30.84, 37.16));
  const chao = 1480;
  let s = C.gradV([[0, '#3d9be0'], [0.55, '#9ad3ef'], [0.75, '#f3e2b0'], [1, '#e8cf8a']]);
  s += C.sol(220, 300, 70);
  s += C.nuvem(700 - lt * 8, 330, 1.1) + C.nuvem(240 - lt * 5, 520, 0.7, '#fff', 0.9) + C.nuvem(1000 - lt * 9, 600, 0.6, '#fff', 0.8);
  const lay = (p, conteudo, y0 = 0) => `<g transform="translate(540 ${chao}) scale(${f(z)}) translate(${f(-camx * p)} ${f(y0)})">${conteudo}</g>`;
  // serras azuladas
  s += lay(0.1, `<path d="M-1200 -330Q-900 -560 -620 -400Q-400 -640 -120 -420Q120 -560 420 -380Q700 -520 1000 -360Q1300 -500 1700 -330V0H-1200z" fill="#8fa9c4" stroke="${OL}" stroke-width="5" opacity=".9"/>`, -150);
  s += lay(0.25, `<path d="M-1400 -150Q-1000 -300 -600 -180Q-200 -320 200 -170Q600 -300 1000 -160Q1400 -280 1900 -150V200H-1400z" fill="#b6b77a" stroke="${OL}" stroke-width="5"/>`, -120);
  // planície dourada com árvores esparsas
  let meio = `<rect x="-2000" y="-120" width="5000" height="900" fill="#d6c069"/>`;
  meio += C.capim(-1500, 2600, -110, 120, T, 8, '#c4ad55', '#a8933f', 26, 0.8);
  const arv = [[-700, 'b', 500], [-200, 'c', 300], [420, 'b', 620], [900, 'c', 340], [1400, 'b', 540], [2000, 'c', 300]];
  for (const [x, k, h] of arv) meio += k === 'b' ? C.buriti(x, -110, h, T, x) : C.caimbe(x, -110, h, T, x);
  s += lay(0.55, meio, -0);
  // primeiro plano: chão de capim do personagem
  s += lay(1, `<rect x="-2000" y="0" width="5000" height="900" fill="#cfb45c"/><path d="M-2000 0H3000" stroke="#b39a48" stroke-width="10"/>`);
  // placa LAVRADO
  s += lay(1, `<g transform="translate(930 0)"><rect x="-10" y="-330" width="22" height="330" fill="#7b5a3c" stroke="${OL}" stroke-width="6"/>` +
    `<g transform="rotate(${f(Math.sin(T * 2) * 1.5)} 0 -300)"><rect x="-190" y="-430" width="380" height="140" rx="14" fill="#a8794c" stroke="${OL}" stroke-width="7"/><path d="M-170 -400H170M-170 -330H170" stroke="#8a613a" stroke-width="5"/>` +
    `<text x="0" y="-330" text-anchor="middle" font-family="Anton" font-size="96" fill="#fff6df" stroke="${OL}" stroke-width="6" paint-order="stroke" letter-spacing="4">LAVRADO</text></g></g>`);
  s += lay(1, pessoa(G, { ...ps, y: 0, s: 1, exp: T < 33.8 ? EXP.sorriso : mixExp('sorriso', 'maravilha', E(T, 33.8, 34.3)), blink: pisca(T, 7),
    look: CAM9.parado(T) ? { x: chaves(T, [[34, 0.8], [35.2, -0.6], [36.3, 0.9]]), y: -0.3 } : { x: 0.6, y: -0.1 },
    armL: CAM9.parado(T) ? { a: lerp(12, 60, E(T, 34.1, 34.6)), e: lerp(10, 30, E(T, 34.1, 34.6)), mao: 'aberta' } : ps.armL,
    armR: CAM9.parado(T) ? { a: lerp(12, 60, E(T, 34.1, 34.6)), e: lerp(10, 30, E(T, 34.1, 34.6)), mao: 'aberta' } : ps.armR,
    turn: CAM9.parado(T) ? chaves(T, [[34, 0.3], [35.2, -0.3], [36.3, 0.3]]) : ps.turn }, T));
  s += lay(1.25, C.capim(-1500, 2600, 60, 90, T, 9, '#b89f4a', '#9a8238', 60, 1.2));
  if (T > 34.24) s += C.etiqueta(540, 330, 'CAMPOS NATURAIS', { tam: 64, esc: pop(T, 34.24), cor: '#ffd43b' });
  s += vinheta(0.25);
  return s;
}

/* ================= 10. DIVERSIDADE CULTURAL — pátio da escola ================= */
function t10(lt, t) {
  const T = 37.16 + lt;
  // câmera: garoto → abre o grupo → amiga (indígenas) → família venezuelana
  const cx = chaves(T, [[37.16, 540], [40.0, 540], [40.9, 640], [42.9, 640], [43.4, 440], [44.0, 440], [44.6, 960], [45.94, 990]], easeInOut);
  const z = chaves(T, [[37.16, 1.45], [40.0, 1.45], [40.9, 0.78], [42.9, 0.78], [43.4, 1.05], [44.0, 1.05], [44.6, 1.0], [45.94, 1.04]], easeInOut);
  const cy = chaves(T, [[37.16, 1080], [40.0, 1080], [40.9, 1180], [42.9, 1180], [43.4, 1160], [44.6, 1160]], easeInOut);
  let s = `<g transform="${cam(cx, cy, z)}">`;
  s += `<rect x="-800" y="-600" width="2800" height="3200" fill="#8fd0f0"/>`;
  s += C.gradV([[0, '#5db7ea'], [1, '#c8ebf8']], -800, -600, 2800, 1600);
  s += C.nuvem(-200 + T * 4, 300, 1.1) + C.nuvem(900 + T * 3, 200, 0.8);
  // muro da escola com mural colorido (muro 2,2 m)
  const mh = MUNDO.m(2.2);
  s += `<rect x="-800" y="${1500 - mh - 120}" width="2800" height="${mh + 120}" fill="#f2e6cc" stroke="${OL}" stroke-width="6"/>`;
  const cores = ['#e74c3c', '#f39c12', '#27ae60', '#2980b9', '#8e44ad', '#f6c945'];
  for (let i = 0; i < 14; i++) s += `<circle cx="${-700 + i * 200}" cy="${1500 - mh + 60}" r="${60 + (i % 3) * 20}" fill="${cores[i % 6]}" opacity=".75"/>`;
  s += `<text x="560" y="${1500 - mh - 20}" text-anchor="middle" font-family="Anton" font-size="90" fill="#2d4a7a" letter-spacing="6">ESCOLA</text>`;
  // bandeirolas
  for (let k = 0; k < 2; k++) { let d = ''; for (let i = 0; i < 16; i++) { const x = -600 + i * 150, y = 560 + k * 160 + Math.sin(i * 0.9) * 30; d += `<path d="M${x} ${y}l${75} 0l-37 60z" fill="${cores[(i + k) % 6]}" stroke="${OL}" stroke-width="4" transform="rotate(${f(Math.sin(T * 2 + i) * 4)} ${x + 37} ${y})"/>`; } s += `<path d="M-620 ${560 + k * 160}Q600 ${640 + k * 160} 1900 ${560 + k * 160}" stroke="${OL}" stroke-width="4" fill="none"/>` + d; }
  s += `<rect x="-800" y="1500" width="2800" height="900" fill="#d9c9a6"/><rect x="-800" y="1500" width="2800" height="16" fill="#bfae8a"/>`;
  s += C.buriti(-350, 1380 - mh, 600, T, 101) + C.caimbe(1750, 1380 - mh, 400, T, 102);
  // personagens
  const aceno = k => 150 + Math.sin(T * 9) * 18 * k;
  const kA = E(T, 43.06, 43.3), kV = E(T, 44.24, 44.5);
  s += pessoa(figurante(2), { x: -60, y: 1500, s: 0.75, exp: EXP.sorriso, blink: pisca(T, 31), turn: 0.3, look: { x: 0.5, y: 0 } }, T);
  s += pessoa(FICHAS.amiga, { x: 260, y: 1520, s: 1, exp: mixExp('sorriso', 'feliz', kA), blink: pisca(T, 32), turn: 0.25, look: { x: kA > 0 ? 0 : 0.6, y: 0 }, bob: respira(T, 32, 2) + (kA > 0 ? -Math.abs(Math.sin(T * 7)) * 8 * (1 - E(T, 43.6, 44.2)) : 0),
    armR: { a: lerp(14, aceno(1), kA), e: lerp(6, 20, kA), mao: kA > 0.5 ? 'aberta' : 'punho' }, armL: { a: 14, e: 6 } }, T);
  // garoto com bola
  const bolaY = chaves(T, [[37.16, 0], [37.6, -260], [38.0, 0], [38.5, -200], [38.9, 0]], t => 1 - (1 - t) * (1 - t));
  s += pessoa(G, { x: 560, y: 1520, s: 1, exp: T < 43.2 ? EXP.feliz : EXP.sorriso, blink: pisca(T, 8), bob: respira(T, 8, 2),
    look: { x: T < 40.5 ? 0 : T < 44.2 ? -0.8 : 0.8, y: T < 39 ? -0.6 : 0 }, turn: T < 40.5 ? 0 : T < 44.2 ? -0.35 : 0.35,
    armL: { a: lerp(40, 14, E(T, 38.9, 39.3)), e: lerp(60, 6, E(T, 38.9, 39.3)) }, armR: { a: T > 44.5 ? aceno(1) : lerp(40, 14, E(T, 38.9, 39.3)), e: T > 44.5 ? 20 : 30, mao: T > 44.5 ? 'aberta' : 'punho' },
    extra: (F, g) => T < 39.1 ? circ(0, -420 + bolaY, 46, '#fff', 6) + `<path d="M-20 ${f(-440 + bolaY)}l20 -10l20 10l-6 22h-28z" fill="${OL}"/>` : '' }, T);
  if (T >= 39.1) s += circ(700, 1490, 46, '#fff', 6) + `<path d="M680 1470l20 -10l20 10l-6 22h-28z" fill="${OL}"/>`;
  // família venezuelana chegando (mala)
  s += pessoa(FICHAS.mae_ve, { x: 1180, y: 1500, s: 1, exp: mixExp('preocupado', 'sorriso', kV), blink: pisca(T, 33), turn: -0.3, look: { x: -0.6, y: 0 },
    armL: { a: lerp(14, aceno(0.8), kV), e: 20, mao: kV > 0.5 ? 'aberta' : 'punho' }, armR: { a: 6, e: 2 },
    extra: (F, g) => `<g transform="translate(${f(g.pR.x + 30)} ${f(g.pR.y - 10)})">${forma('M-50 40h150v170h-150z', '#c0392b', 6)}<path d="M-20 40v-30h90v30" stroke="${OL}" stroke-width="8" fill="none"/>${circ(-30, 215, 12, '#333', 4)}${circ(80, 215, 12, '#333', 4)}</g>` }, T);
  s += pessoa(FICHAS.menino_ve, { x: 900, y: 1530, s: 1, exp: mixExp('curioso', 'feliz', kV), blink: pisca(T, 34), turn: -0.35, look: { x: -0.7, y: 0 }, bob: respira(T, 34, 2),
    armR: { a: lerp(14, aceno(1.2), kV), e: 20, mao: kV > 0.5 ? 'aberta' : 'punho' } }, T);
  s += `</g>`;
  s += vinheta(0.25);
  return s;
}

/* ================= 11. ALIMENTAÇÃO — mesa da família ================= */
function t11(lt, t) {
  const T = 45.94 + lt;
  const z = chaves(T, [[45.94, 1.0], [47.6, 1.0], [48.2, 1.12], [52.8, 1.12], [54.6, 1.05]], easeInOut);
  const cx = chaves(T, [[45.94, 540], [47.6, 540], [48.2, 540]], easeInOut);
  let s = `<g transform="${cam(cx, 1050, z)}">`;
  s += C.gradV([[0, '#f2c98b'], [1, '#d99c5a']]);
  for (let i = 0; i < 12; i++) s += `<path d="M${i * 100 - 30} 0V1300" stroke="#e8b878" stroke-width="44" opacity=".45"/>`;
  // janela noturna e prateleira
  s += `<rect x="90" y="260" width="300" height="360" rx="12" fill="#2b3a6b" stroke="${OL}" stroke-width="7"/><path d="M240 260V620M90 440H390" stroke="${OL}" stroke-width="6"/><circle cx="330" cy="330" r="24" fill="#fff6c8"/>`;
  s += `<rect x="640" y="420" width="360" height="22" fill="#8a5a36" stroke="${OL}" stroke-width="5"/>` + circ(700, 390, 30, '#c0392b', 5) + `<rect x="760" y="340" width="50" height="80" rx="8" fill="#f6c945" stroke="${OL}" stroke-width="5"/>` + circ(880, 385, 35, '#2f7a46', 5) + `<rect x="940" y="360" width="40" height="60" fill="#9fd0e6" stroke="${OL}" stroke-width="5"/>`;
  // luminária pendente (fonte de luz)
  s += `<path d="M540 0V200" stroke="${OL}" stroke-width="6"/>` + forma('M440 290Q540 170 640 290z', '#f6c945', 6) + C.radial(540, 330, 600, [[0, '#fff3c4', 0.45], [1, '#fff3c4', 0]]);
  // família
  const ser = E(T, 50.3, 50.8) * (1 - E(T, 51.6, 52.1));
  s += pessoa(FICHAS.mae, { x: 230, y: 1500, s: 1.05, exp: EXP.sorriso, blink: pisca(T, 12), bob: respira(T, 12, 2), turn: 0.3, look: { x: 0.6, y: 0.4 }, armR: { a: lerp(30, 70, ser), e: lerp(-40, -10, ser) }, armL: { a: 20, e: -30 } }, T);
  s += pessoa(FICHAS.pai, { x: 860, y: 1510, s: 1.05, exp: E(T, 51.4, 51.8) > 0 ? EXP.feliz : EXP.sorriso, blink: pisca(T, 13), bob: respira(T, 13, 2), turn: -0.3, look: { x: -0.6, y: 0.4 }, armL: { a: 30, e: -40 }, armR: { a: 20, e: -30 } }, T);
  const lamb = E(T, 52.2, 52.5);
  s += pessoa(G, { x: 540, y: 1440, s: 1.0, exp: lamb > 0 ? mixExp('feliz', 'delicia', lamb) : EXP.feliz, blink: pisca(T, 9), bob: respira(T, 9, 2) - (lamb > 0 ? Math.abs(Math.sin(T * 8)) * 10 * (1 - E(T, 53.2, 53.8)) : 0),
    look: { x: chaves(T, [[46, 0], [48, -0.6], [49, 0.6], [50.1, -0.2], [51.4, 0.5]]), y: 0.6 }, armL: { a: 30, e: -50 }, armR: { a: 30, e: -50 } }, T);
  // mesa (primeiro plano)
  s += forma('M-40 1280H1120V2200H-40z', '#b57a45', 7) + `<rect x="-40" y="1280" width="1160" height="40" fill="#c98d55" stroke="${OL}" stroke-width="6"/>`;
  s += `<path d="M-40 1330H1120" stroke="#8a5a36" stroke-width="5"/>`;
  // toalha xadrez
  s += forma('M60 1286H1020L1060 1420H20z', '#f4f1ea', 6);
  for (let i = 0; i < 12; i++) s += `<path d="M${f(80 + i * 80)} 1290L${f(50 + i * 85)} 1418" stroke="#e74c3c" stroke-width="10" opacity=".6"/>`;
  // pratos aparecendo nas palavras
  const prato = (x, y, t0, conteudo, nome, ex = 0, ey = -170) => {
    const k = pop(T, t0, 0.4); if (k <= 0) return '';
    return `<g transform="translate(${x} ${y}) scale(${f(k)})">${conteudo}</g>` + C.etiqueta(x + ex, y + ey, nome, { tam: 40, esc: pop(T, t0 + 0.1, 0.35) });
  };
  const vapor = (x, y) => [0, 1, 2].map(i => `<path d="M${x + (i - 1) * 26} ${y}q${f(14 * Math.sin(T * 3 + i))} -30 0 -60q${f(-14 * Math.sin(T * 3 + i))} -30 0 -60" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${f(0.35 + 0.25 * Math.sin(T * 2 + i))}"/>`).join('');
  // damurida: panela de barro com caldo e pimentas
  s += prato(200, 1350, 47.94, forma('M-110 -30Q-110 60 0 60Q110 60 110 -30z', '#8e4a2a', 6) + elip(0, -30, 110, 26, '#c8462b', 6) + circ(-40, -34, 12, '#e74c3c', 3) + circ(20, -28, 10, '#f39c12', 3) + circ(55, -36, 10, '#e74c3c', 3) + `<path d="M-30 -30q20 -8 40 0" stroke="#f6e3a1" stroke-width="5" fill="none"/>` + vapor(0, -70), 'DAMURIDA', 0, -120);
  s += prato(430, 1370, 48.9, elip(0, 0, 140, 40, '#f4f1ea', 6) + C.peixe(0, -14, 1.3, '#c98a3a') + `<path d="M-40 -30l10 30M0 -36l10 32M40 -30l8 28" stroke="#6b3d1e" stroke-width="6"/>` + vapor(0, -50), 'PEIXE ASSADO', 0, -200);
  s += prato(660, 1360, 50.08, forma('M-90 -20Q-90 50 0 50Q90 50 90 -20z', '#8a5a36', 6) + elip(0, -20, 90, 22, '#f3dc8e', 6) + [[-40, -24], [-10, -18], [25, -26], [50, -20], [0, -28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e6c56a"/>`).join(''), 'FARINHA DE MANDIOCA', 40, -115);
  s += prato(890, 1370, 51.38, elip(0, 0, 130, 38, '#f4f1ea', 6) + forma('M-80 -30Q-60 -60 0 -50Q60 -64 90 -30Q60 0 0 -8Q-60 6 -80 -30z', '#9c3d27', 5) + `<path d="M-50 -34l90 -6M-40 -20l80 -4" stroke="#6e2a1b" stroke-width="5"/>` + vapor(0, -60), 'CARNE DE SOL', -20, -200);
  s += `</g>`;
  s += vinheta(0.35, '#3a1d0a');
  return s;
}

export const TOMADAS1 = [
  { id: 'maternidade', t0: 0, t1: 2.16, draw: t01 },
  { id: 'casa', t0: 2.16, t1: 3.72, draw: t02, entrada: 'flash' },
  { id: 'mapa', t0: 3.72, t1: 13.64, draw: t03, entrada: 'whip' },
  { id: 'boavista', t0: 13.64, t1: 18.26, draw: t05, entrada: 'whip' },
  { id: 'globo', t0: 18.26, t1: 21.48, draw: t06, entrada: 'zoom' },
  { id: 'radial', t0: 21.48, t1: 24.34, draw: t07, entrada: 'whip' },
  { id: 'imagina', t0: 24.34, t1: 30.84, draw: t08, entrada: 'fade' },
  { id: 'lavrado', t0: 30.84, t1: 37.16, draw: t09, entrada: 'whip' },
  { id: 'escola', t0: 37.16, t1: 45.94, draw: t10, entrada: 'whip' },
  { id: 'jantar', t0: 45.94, t1: 54.6, draw: t11, entrada: 'whip' },
];
