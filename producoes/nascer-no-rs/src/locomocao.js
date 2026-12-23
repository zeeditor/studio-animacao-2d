/**
 * Locomoção de personagens 2D (rigs vetoriais): IK anatômica, passos com pés travados no chão e validação.
 *
 *   import { ikPerna, ikBraco, criarPassos, passosRegulares, validarLocomocao } from '/lib/web/locomocao.js';
 *
 * Convenções (iguais às do SVG):
 *   - y cresce para BAIXO; o chão é y = 0 (no espaço do rig/mundo usado pelos pés).
 *   - `frente` = +1 quando o personagem olha/anda para +x (direita da tela), -1 para -x.
 *   - Ângulo do pé (ang, radianos): > 0 levanta o calcanhar (apoio na ponta, saída do passo);
 *     < 0 levanta a ponta (apoio no calcanhar, contato do passo).
 *
 * Regras anatômicas que este módulo garante (e que `validarLocomocao` confere):
 *   1. O JOELHO dobra sempre PARA A FRENTE (no sentido de `frente`). Joelho para trás = perna de ave/"Curupira".
 *   2. O COTOVELO dobra para TRÁS: o antebraço vai para a frente/para cima, nunca o contrário.
 *   3. O pé de apoio fica PARADO no mundo: o quadril é que se move. Durante o contato o pé gira em torno do
 *      calcanhar; no apoio fica plano; na saída gira em torno da ponta. O ponto de contato não pode deslizar.
 *   4. A perna nunca é esticada além do comprimento (quadril–tornozelo ≤ coxa + canela); se for, a IK
 *      "puxa" o pé e ele desliza ou flutua. Ajuste a altura do quadril ou o comprimento do passo.
 *   5. Os dedos do pé apontam para `frente` (o pé nunca aponta para o lado oposto ao do joelho).
 */

const P = (x, y) => ({ x, y });
const add = (a, b) => P(a.x + b.x, a.y + b.y);
const sub = (a, b) => P(a.x - b.x, a.y - b.y);
const len = a => Math.hypot(a.x, a.y);
const rot = (a, g) => P(a.x * Math.cos(g) - a.y * Math.sin(g), a.x * Math.sin(g) + a.y * Math.cos(g));
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = k => k * k * (3 - 2 * k);
const smoother = k => k * k * k * (k * (k * 6 - 15) + 10);
const easeOut = k => 1 - Math.pow(1 - k, 3);
const cross = (a, b) => a.x * b.y - a.y * b.x;

/**
 * IK de 2 ossos com o lado da dobra escolhido pela ANATOMIA, não por um sinal mágico.
 * `lado` é a direção (na tela) para onde a articulação do meio deve apontar: +1 = +x, -1 = -x
 * (para uma perna/braço aproximadamente vertical). Retorna { meio, fim, esticado }.
 */
export function ik2Lado(raiz, alvo, l1, l2, lado) {
  let d = sub(alvo, raiz); let D = len(d);
  const max = (l1 + l2) * 0.9995, min = Math.abs(l1 - l2) + 1e-3;
  let fim = alvo, esticado = false;
  if (D > max) { fim = add(raiz, P(d.x * max / D, d.y * max / D)); d = sub(fim, raiz); D = max; esticado = true; }
  if (D < min) { D = min; }
  const a = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  const base = Math.atan2(d.y, d.x);
  const c1 = P(raiz.x + Math.cos(base + a) * l1, raiz.y + Math.sin(base + a) * l1);
  const c2 = P(raiz.x + Math.cos(base - a) * l1, raiz.y + Math.sin(base - a) * l1);
  // escolhe o candidato cujo desvio em relação à reta raiz→fim aponta para `lado`
  const desvio = c => { const u = P(d.x / D, d.y / D), v = sub(c, raiz), proj = u.x * v.x + u.y * v.y; return v.x - u.x * proj; };
  const meio = Math.sign(desvio(c1) || 1) === Math.sign(lado) ? c1 : c2;
  return { meio, fim, esticado };
}

/** Perna: o joelho aponta para a frente do personagem. */
export function ikPerna(quadril, tornozelo, coxa, canela, frente = 1) {
  const r = ik2Lado(quadril, tornozelo, coxa, canela, frente);
  return { joelho: r.meio, tornozelo: r.fim, esticado: r.esticado };
}
/** Braço: o cotovelo aponta para trás do personagem (com o braço pendurado). */
export function ikBraco(ombro, punho, braco, antebraco, frente = 1) {
  const r = ik2Lado(ombro, punho, braco, antebraco, -frente);
  return { cotovelo: r.meio, punho: r.fim, esticado: r.esticado };
}

/**
 * Lista de passos regulares (caminhada com cadência constante).
 *  inicio: x do primeiro pouso (tornozelo) · comprimento: distância entre pousos consecutivos (pés alternados)
 *  periodo: segundos entre pousos · t0: tempo do primeiro pouso · de/ate: índices (podem ser negativos
 *  para passos que aconteceram antes do início do vídeo) · pes: nomes dos pés na ordem de alternância
 */
export function passosRegulares({ inicio, comprimento, periodo, t0 = 0, de = 0, ate = 5, pes = ['N', 'F'], frente = 1, angContato = -0.3 }) {
  const out = [];
  for (let k = de; k <= ate; k++) out.push({ k, pe: pes[((k % 2) + 2) % 2], t: t0 + k * periodo, x: inicio + frente * k * comprimento, angContato });
  return out;
}

/**
 * Cria a função de pé travado no chão a partir de uma lista de pousos.
 *  passos: [{ pe, t, x, angContato?, balanco?, final? }] — `t` é o instante do contato do calcanhar,
 *          `x` a posição do tornozelo no mundo com o pé plano; `final: true` = último passo (sem saída).
 *  pe: geometria do pé RELATIVA AO TORNOZELO com o pé plano: { calcanhar: P, ponta: P, alturaTornozelo }
 *      (calcanhar/ponta = pontos de contato com o chão; alturaTornozelo positivo = acima do chão).
 *  opcoes: balanco (s, duração do pé no ar), saida (s, giro na ponta antes de sair), angSaida (rad),
 *          elevacao (altura máxima do pé no ar), frente (+1/-1).
 * Retorna pe(nome, t) → { tornozelo, ang, apoio, fase, contato }  (contato = ponto no chão ou null)
 */
export function criarPassos(passos, pe, opcoes = {}) {
  const { balanco = 0.38, saida = 0.17, angSaida = 0.45, elevacao = 34, frente = 1, contato = 0.1 } = opcoes;
  const H = pe.alturaTornozelo;
  // geometria espelhada quando o personagem olha para -x
  const CAL = P(pe.calcanhar.x * frente, pe.calcanhar.y), PON = P(pe.ponta.x * frente, pe.ponta.y);
  const plano = x => P(x, -H);
  const pivo = (x, piv, ang) => sub(add(plano(x), piv), rot(piv, ang * frente));   // tornozelo girando em torno de um ponto fixo
  const porPe = {};
  for (const p of passos) (porPe[p.pe] ||= []).push(p);
  for (const k in porPe) porPe[k].sort((a, b) => a.t - b.t);

  function estado(nome, t) {
    const lista = porPe[nome];
    let i = -1; for (let j = 0; j < lista.length; j++) if (lista[j].t <= t) i = j;
    const cur = lista[Math.max(i, 0)], nxt = lista[i + 1];
    if (i < 0) return { tornozelo: plano(cur.x - frente * 1e4), ang: 0, apoio: true, fase: 'antes', contato: null };
    if (nxt) {
      const bal = nxt.balanco ?? balanco, tSai = nxt.t - bal;
      if (t >= tSai) {                                            // no ar
        const u = (t - tSai) / bal, e = smoother(u);
        const a1 = nxt.angContato ?? -0.3;
        const ini = pivo(cur.x, PON, angSaida), fim = pivo(nxt.x, CAL, a1);
        const lift = elevacao * Math.pow(Math.sin(Math.PI * u), 1.4) * (nxt.final ? 0.6 : 1);
        const ang = u < 0.5 ? lerp(angSaida, 0.05, smooth(u / 0.5)) : lerp(0.05, a1, smooth((u - 0.5) / 0.5));
        return { tornozelo: P(lerp(ini.x, fim.x, e), lerp(ini.y, fim.y, u) - lift), ang, apoio: false, fase: 'balanco', contato: null };
      }
      const tTO = tSai - saida;
      if (t >= tTO && !cur.final) {                               // calcanhar sobe, gira na ponta
        const ang = angSaida * smooth((t - tTO) / saida);
        return { tornozelo: pivo(cur.x, PON, ang), ang, apoio: true, fase: 'ponta', contato: add(plano(cur.x), PON) };
      }
    }
    const dt = t - cur.t, a0 = cur.angContato ?? -0.3;
    if (dt < contato) {                                           // contato: gira no calcanhar até o pé assentar
      const ang = a0 * (1 - easeOut(clamp(dt / contato)));
      return { tornozelo: pivo(cur.x, CAL, ang), ang, apoio: true, fase: 'calcanhar', contato: add(plano(cur.x), CAL) };
    }
    return { tornozelo: plano(cur.x), ang: 0, apoio: true, fase: 'plano', contato: add(plano(cur.x), CAL) };
  }
  estado.passos = passos; estado.pe = pe; estado.frente = frente;
  return estado;
}

/**
 * Validação numérica da locomoção (rodar antes do render; ver lib/quadros.mjs --validar).
 *  amostra(t) → { pes: { N: estado, F: estado }, quadris: { N: P, F: P }, joelhos?: { N: P, F: P },
 *                 tornozelos?: { N: P, F: P }, geo, coxa, canela, frente, escala? }
 *    - estado: retorno de criarPassos(...)(nome, t); geo: a própria função retornada por criarPassos
 *    - tornozelos: posição DESENHADA do tornozelo (saída da IK). Se omitida, usa a planejada.
 *    - escala converte unidades do rig em px de tela.
 *  O ponto de contato é recalculado a partir do tornozelo desenhado e do ângulo do pé: se a IK não alcança
 *  o alvo (perna curta/quadril alto), o pé desenhado desliza e o erro aparece aqui.
 * Confere: deslizamento do ponto de contato durante cada apoio, pé abaixo do chão, perna esticada além do
 * comprimento e joelho dobrado para trás. Retorna { erros: [], avisos: [], resumo }.
 */
export function validarLocomocao(amostra, { de = 0, ate = 10, fps = 30, subamostras = 4, tolDesliza = 0.75, tolChao = 0.5 } = {}) {
  const erros = [], avisos = [];
  const ancoras = {};           // por pé: ponto de contato atual
  let maxDesl = 0, maxEstic = 0, joelhosVerificados = 0;
  const passo = 1 / (fps * subamostras);
  for (let t = de; t <= ate + 1e-9; t += passo) {
    const a = amostra(t), k = a.escala ?? 1;
    for (const nome of Object.keys(a.pes)) {
      const e0 = a.pes[nome];
      let e = e0;
      if (e0.contato && a.geo) {
        const fr = a.geo.frente ?? 1, pg = a.geo.pe;
        const piv = e0.fase === 'ponta' ? P(pg.ponta.x * fr, pg.ponta.y) : P(pg.calcanhar.x * fr, pg.calcanhar.y);
        const tz = a.tornozelos?.[nome] ?? e0.tornozelo;
        e = { ...e0, contato: add(tz, rot(piv, e0.ang * fr)) };
      }
      if (e.contato) {
        const anc = ancoras[nome];
        // mesmo apoio = mesma fase de apoio contínua; o ponto de contato pode trocar calcanhar→ponta
        if (anc && anc.fase === e.fase) {
          const d = len(sub(e.contato, anc.p)) * k; maxDesl = Math.max(maxDesl, d);
          if (d > tolDesliza) erros.push(`t=${t.toFixed(3)} pé ${nome}: contato deslizou ${d.toFixed(2)} px na fase ${e.fase}`);
        }
        ancoras[nome] = { p: e.contato, fase: e.fase };
        if (e.contato.y * k > tolChao) erros.push(`t=${t.toFixed(3)} pé ${nome}: contato abaixo do chão (${(e.contato.y * k).toFixed(1)} px)`);
      } else ancoras[nome] = null;
      const q = a.quadris[nome];
      if (q) {
        const D = len(sub(e0.tornozelo, q)), L = a.coxa + a.canela;
        maxEstic = Math.max(maxEstic, D / L);
        if (D > L * 0.9995 && e.apoio) erros.push(`t=${t.toFixed(3)} perna ${nome} esticada além do comprimento (${(D / L * 100).toFixed(1)} %): o pé vai deslizar`);
        else if (D > L * 0.985 && e.apoio) avisos.push(`t=${t.toFixed(3)} perna ${nome} quase travada (${(D / L * 100).toFixed(1)} %)`);
      }
      const j = a.joelhos?.[nome];
      if (j && q) {
        joelhosVerificados++;
        // o joelho precisa ficar do lado da frente da reta quadril→tornozelo
        const lado = cross(sub(a.tornozelos?.[nome] ?? e0.tornozelo, q), sub(j, q));   // y para baixo: frente(+x) ⇒ lado < 0
        if (lado * (a.frente ?? 1) > 1e-6) erros.push(`t=${t.toFixed(3)} joelho ${nome} dobrado PARA TRÁS`);
      }
    }
  }
  const unicos = l => [...new Set(l)].slice(0, 25);
  return { erros: unicos(erros), avisos: unicos(avisos).slice(0, 10),
    resumo: { deslizamentoMax_px: +maxDesl.toFixed(3), extensaoMax: +(maxEstic * 100).toFixed(1) + ' %', joelhosVerificados } };
}
