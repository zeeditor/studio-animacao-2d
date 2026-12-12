/**
 * Escala e perspectiva unificadas para cenas 2D em camadas (SVG/Pixi/Canvas).
 *
 *   import { REF, criarMundo } from '/lib/web/escala.js';
 *   const mundo = criarMundo({ pxPorMetro: 300, alturaOlho: 1.5, distancia: 12, largura: 1080, altura: 1920 });
 *
 * Modelo (câmera pinhole lateral, como numa rua filmada da calçada oposta):
 *   - Tudo é desenhado em METROS convertidos com `mundo.m(metros)`: x ao longo da rua, y para cima
 *     (no SVG: y negativo = acima do chão; chão = 0), na escala do PLANO DE REFERÊNCIA (onde anda o personagem).
 *   - Cada elemento tem uma PROFUNDIDADE d (m) em relação ao plano de referência (d > 0 = mais longe:
 *     muros, casas, morro; d < 0 = mais perto: postes, guia, asfalto). Disso sai o fator p = D0 / (D0 + d),
 *     que vale ao mesmo tempo para o TAMANHO aparente, a PARALAXE e a altura da LINHA DO CHÃO (que sobe
 *     em direção ao horizonte). Isso é perspectiva: não se escolhe tamanho e paralaxe separadamente.
 *   - O horizonte fica na altura dos olhos da câmera: y_h = -alturaOlho·pxPorMetro (em coordenadas do plano
 *     de referência). Todas as camadas compartilham o mesmo horizonte.
 *   - Câmera: cam = { x, y, z, rot }. x = pan/travelling lateral (aplicado ×p em cada camada), y = tilt
 *     (igual em todas as camadas), z = zoom de lente (igual em todas as camadas: zoom NÃO muda proporções).
 *
 * Personagens: um rig desenhado em unidades próprias é colocado no mundo com `mundo.escalaRig(alturaRigPx)`,
 * que devolve o fator para que ele tenha REF.adulto (1,75 m) — ou a altura que a produção definir.
 * Enquadramento vertical NÃO é desculpa para aumentar o personagem: use zoom/câmera para enquadrar.
 */

/** Medidas de referência (metros) para cenas urbanas/residenciais brasileiras. Use-as; não invente. */
export const REF = {
  adulto: 1.75, adolescente: 1.6, crianca8anos: 1.28,
  porta: { altura: 2.10, largura: 0.85 }, portaGaragem: { altura: 2.3, largura: 2.6 },
  portao: { altura: 2.1, largura: 1.1 },
  janela: { altura: 1.2, largura: 1.2, peitoril: 1.05 },
  peDireito: 2.8, casaTerrea: [3.0, 4.0], telhado: [0.9, 1.6], sobrado: [6.0, 7.5], predioPorAndar: 3.0,
  muro: [1.6, 2.4], gradeSobreMuro: [0.8, 1.2], degrau: 0.17, balcao: 1.0, mesa: 0.75, cadeiraAssento: 0.45,
  calcada: [2.0, 3.5], guia: 0.15, faixaRua: [3.0, 3.6], posteEnergia: [9, 11], fiosBaixaTensao: [5.5, 7],
  caboTelecom: [4.5, 5.5], arvoreCalcada: [4, 8], carro: { altura: 1.45, comprimento: 4.2 },
  lixeira: 1.0, gato: 0.25, cachorroMedio: 0.55,
};

export function criarMundo({ pxPorMetro = 300, alturaOlho = 1.5, distancia = 12, largura = 1080, altura = 1920 } = {}) {
  const K = pxPorMetro, D0 = distancia, YH = -alturaOlho * K;
  const f = n => (Math.round(n * 100) / 100).toString();
  const M = {
    pxPorMetro: K, distancia: D0, alturaOlho, yHorizonte: YH, largura, altura,
    /** metros → px no plano de referência */
    m: metros => metros * K,
    /** fator de perspectiva de um elemento a d metros atrás (+) ou à frente (−) do plano de referência */
    p: d => D0 / (D0 + d),
    /** profundidade d a partir do fator p */
    d: p => D0 / p - D0,
    /** y (coordenadas do plano de referência) da linha do chão na profundidade d */
    chaoY: d => YH * (1 - D0 / (D0 + d)),
    /** px de tela por metro de profundidade, no chão em d (para desenhar faixas/ladrilhos do piso) */
    chaoDy: d => -YH * D0 / ((D0 + d) ** 2),
    /** fator para escalar um rig desenhado com `alturaRigPx` de altura total até `metros` */
    escalaRig: (alturaRigPx, metros = REF.adulto) => metros * K / alturaRigPx,
    /** ponto do mundo (px de mundo, autorado na escala do plano de referência) projetado no plano de referência */
    projetar: (pt, p) => ({ x: pt.x * p, y: pt.y * p + YH * (1 - p) }),
    /** transform SVG de uma camada AUTORADA EM METROS (px de mundo) na profundidade de fator p */
    camada(cam, p) {
      return `translate(${largura / 2} ${altura / 2}) rotate(${f(cam.rot || 0)}) scale(${(cam.z).toFixed(4)}) ` +
        `translate(${f(-cam.x * p)} ${f(-cam.y)}) translate(0 ${f(YH * (1 - p))}) scale(${p.toFixed(5)})`;
    },
    /** transform de uma faixa de CHÃO já autorada em y do plano de referência (chaoY), com paralaxe p */
    camadaChao(cam, p) {
      return `translate(${largura / 2} ${altura / 2}) rotate(${f(cam.rot || 0)}) scale(${(cam.z).toFixed(4)}) translate(${f(-cam.x * p)} ${f(-cam.y)})`;
    },
    /** ponto de mundo (camada p) → coordenadas de tela */
    paraTela(pt, cam, p) {
      const q = M.projetar(pt, p), a = (cam.rot || 0) * Math.PI / 180;
      const x = (q.x - cam.x * p) * cam.z, y = (q.y - cam.y) * cam.z;
      return { x: largura / 2 + x * Math.cos(a) - y * Math.sin(a), y: altura / 2 + x * Math.sin(a) + y * Math.cos(a) };
    },
    /** altura aparente (px de tela) de um objeto de `metros` na profundidade d, com zoom z */
    alturaTela: (metros, d, z = 1) => metros * K * (D0 / (D0 + d)) * z,
  };
  return M;
}

/**
 * Registro de medidas para validar a escala da cena antes do render.
 *   const esc = registroEscala(mundo);
 *   esc.objeto('porta casa D', { altura: 2.1, d: 4.6 }, REF.porta.altura);   // em metros (autorado)
 *   esc.rig('Caio', alturaRigPx * fator, mundo.m(REF.adulto));                 // conferência do personagem
 *   esc.relatorio() → { erros, avisos, tabela }
 * Uma medida fora de ±tol da referência vira erro. Use para TODOS os elementos de escala humana
 * (portas, portões, janelas, muros, casas, carros, móveis, personagens).
 */
export function registroEscala(mundo, { tol = 0.12 } = {}) {
  const linhas = [], erros = [], avisos = [];
  const fora = (v, ref) => Array.isArray(ref) ? (v < ref[0] * (1 - tol) || v > ref[1] * (1 + tol)) : Math.abs(v / ref - 1) > tol;
  return {
    objeto(nome, { altura, d = 0 }, ref) {
      const px = mundo.alturaTela(altura, d);
      linhas.push({ nome, metros: +altura.toFixed(2), d, p: +mundo.p(d).toFixed(3), px_tela_z1: Math.round(px), ref });
      if (ref != null && fora(altura, ref)) erros.push(`${nome}: ${altura.toFixed(2)} m fora da referência ${JSON.stringify(ref)}`);
    },
    rig(nome, alturaPx, alturaEsperadaPx) {
      const m = alturaPx / mundo.pxPorMetro;
      linhas.push({ nome, metros: +m.toFixed(2), d: 0, p: 1, px_tela_z1: Math.round(alturaPx) });
      if (Math.abs(alturaPx / alturaEsperadaPx - 1) > 0.05) erros.push(`${nome}: altura ${m.toFixed(2)} m ≠ ${(alturaEsperadaPx / mundo.pxPorMetro).toFixed(2)} m`);
    },
    /** razão entre dois elementos no MESMO plano (ex.: personagem/porta ≈ 0,83) */
    razao(nome, a, b, esperado, tolR = 0.1) {
      const r = a / b; linhas.push({ nome, razao: +r.toFixed(3), esperado });
      if (Math.abs(r / esperado - 1) > tolR) erros.push(`${nome}: razão ${r.toFixed(2)} (esperado ≈ ${esperado})`);
    },
    aviso: s => avisos.push(s),
    relatorio: () => ({ erros, avisos, tabela: linhas }),
  };
}
