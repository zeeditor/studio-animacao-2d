// Escala única da produção (ver lib/web/escala.js): todas as medidas do cenário em metros.
import { criarMundo, REF } from '/lib/web/escala.js';
import { RIG } from './personagem.js';

// 300 px por metro no plano onde o personagem anda; câmera na altura dos olhos de um adulto (1,5 m),
// a 12 m do personagem (lente moderadamente longa: ~30° de campo vertical em 9:16).
export const MUNDO = criarMundo({ pxPorMetro: 300, alturaOlho: 1.5, distancia: 12, largura: 1080, altura: 1920 });
export const m = MUNDO.m;
/** rig (unidades do desenho) → px de mundo: o personagem mede REF.adulto = 1,75 m */
export const K_RIG = MUNDO.escalaRig(RIG.altura, REF.adulto);

// Profundidades (m) em relação à linha onde o personagem caminha (meio da calçada).
export const PROF = {
  frente: -1.2,      // postes junto à guia
  guia: -1.4,        // borda da calçada
  pers: 0,
  arvore: 1.0,       // ipê no canteiro junto ao muro
  muros: 1.6,        // alinhamento dos lotes: muros, portões, fachada do mercadinho
  quintal: 3.0,      // jardim da casa amarela (o brilho, mangueira, arbusto)
  sobrado: 3.2,      // recuo do sobrado azul
  casas: 4.6,        // recuo das casas térreas
  distante: 40,      // árvores e torre da igreja (outra rua, mais acima)
};
export const P_ = Object.fromEntries(Object.entries(PROF).map(([k, d]) => [k, MUNDO.p(d)]));

// Ação no mundo (metros): começa diante do mercadinho e para em frente ao portão da casa amarela.
export const X_INICIO = 2.36;       // quadril no instante 0 (para parar em 5,0 m)
export const X_PORTAO = 5.95;       // centro do portão (casa Nº 127)
