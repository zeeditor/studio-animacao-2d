#!/usr/bin/env node
// Testes dos módulos de locomoção e escala (rodam em Node, sem navegador). Saem com código 1 em falha.
import { ikPerna, ikBraco, criarPassos, passosRegulares, validarLocomocao } from '../lib/web/locomocao.js';
import { criarMundo, REF, registroEscala } from '../lib/web/escala.js';

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✔' : '✖'} ${msg}`); if (!cond) falhas++; };
const P = (x, y) => ({ x, y });

// 1. joelho para a frente nas duas direções, inclusive com o pé à frente e atrás do quadril
for (const frente of [1, -1]) for (const dx of [-120, 0, 120]) {
  const q = P(0, -390), tz = P(dx * frente, -36);
  const { joelho } = ikPerna(q, tz, 190, 182, frente);
  const lado = (tz.x - q.x) * (joelho.y - q.y) - (tz.y - q.y) * (joelho.x - q.x);
  ok(lado * frente < 0, `joelho à frente (frente=${frente}, pé ${dx > 0 ? 'adiante' : dx < 0 ? 'atrás' : 'sob o quadril'})`);
}
{ const { cotovelo } = ikBraco(P(0, -600), P(40, -380), 142, 128, 1); ok(cotovelo.x < 20, 'cotovelo aponta para trás'); }

// 2. caminhada com pés travados: sem deslizamento, sem perna esticada, joelho ok
{
  const TS = 0.55, S = 250, V = S / TS;
  const pe = { calcanhar: P(-34, 36), ponta: P(92, 36), alturaTornozelo: 36 };
  const passos = passosRegulares({ inicio: 0.12 * V + 0.4 * S, comprimento: S, periodo: TS, t0: 0.12, de: -3, ate: 8 });
  const pes = criarPassos(passos, pe, { balanco: 0.42, saida: 0.2, angSaida: 0.55 });
  const rel = validarLocomocao(t => {
    const hx = V * t, hy = -(376 - 9 * Math.cos(2 * Math.PI * (t - 0.16) / TS));
    const quadris = { N: P(hx - 8, hy), F: P(hx + 16, hy) };
    const N = pes('N', t), F = pes('F', t);
    const jN = ikPerna(quadris.N, N.tornozelo, 190, 182, 1), jF = ikPerna(quadris.F, F.tornozelo, 190, 182, 1);
    return { pes: { N, F }, quadris, joelhos: { N: jN.joelho, F: jF.joelho }, tornozelos: { N: jN.tornozelo, F: jF.tornozelo }, geo: pes, coxa: 190, canela: 182, frente: 1 };
  }, { de: 0.5, ate: 4 });
  ok(rel.erros.length === 0, `caminhada de referência válida (deslizamento ${rel.resumo.deslizamentoMax_px} px, extensão ${rel.resumo.extensaoMax})`);
  // passo longo demais deve ser DETECTADO
  const longos = criarPassos(passosRegulares({ inicio: 0.12 * 2 * V + 0.4 * 2 * S, comprimento: 2 * S, periodo: TS, t0: 0.12, de: -3, ate: 8 }), pe);
  const ruim = validarLocomocao(t => { const q = P(2 * V * t, -390), N = longos('N', t), F = longos('F', t);
    return { pes: { N, F }, quadris: { N: q, F: q }, geo: longos, coxa: 190, canela: 182 }; }, { de: 0.5, ate: 3 });
  ok(ruim.erros.length > 0, 'validador detecta perna esticada demais');
}

// 3. escala e perspectiva
{
  const M = criarMundo({ pxPorMetro: 300, alturaOlho: 1.5, distancia: 12 });
  ok(Math.abs(M.m(REF.adulto) - 525) < 1e-9, '1,75 m = 525 px no plano de referência');
  ok(M.p(0) === 1 && M.p(4) < 1 && M.p(-1) > 1, 'p = 1 no plano de referência, < 1 atrás, > 1 à frente');
  ok(Math.abs(M.chaoY(0)) < 1e-9 && M.chaoY(5) < 0 && M.chaoY(-2) > 0, 'linha do chão sobe com a distância');
  const h = M.paraTela({ x: 0, y: M.yHorizonte }, { x: 300, y: -500, z: 1.7, rot: 0 }, 0.3), h2 = M.paraTela({ x: 0, y: M.yHorizonte }, { x: 300, y: -500, z: 1.7, rot: 0 }, 1);
  ok(Math.abs(h.y - h2.y) < 1e-6, 'todas as camadas compartilham o horizonte');
  ok(Math.abs(M.escalaRig(920) * 920 - 525) < 1e-9, 'escalaRig leva o rig a 1,75 m');
  const esc = registroEscala(M); esc.objeto('porta errada', { altura: 1.2, d: 3 }, REF.porta.altura);
  ok(esc.relatorio().erros.length === 1, 'registroEscala acusa porta fora da referência');
}

console.log(falhas ? `✖ ${falhas} falha(s)` : '✔ módulos de locomoção e escala ok');
process.exit(falhas ? 1 : 0);
