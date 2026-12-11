/**
 * Utilitários para páginas animadas capturadas por lib/capture.mjs.
 * Importe como módulo ES:  import { registrarCena, legendas, rng } from '/lib/web/cena.js';
 *
 * Princípio: o tempo é SEMPRE um parâmetro (seek(t)), nunca o relógio. Nada de Date.now(),
 * requestAnimationFrame como fonte de tempo, Math.random() sem semente ou CSS animations soltas.
 */

/** Registra a cena. `seek(t)` deve desenhar o estado exato do tempo t (segundos). */
export function registrarCena({ width = 1080, height = 1920, fps = 30, duration, seek }) {
  window.__cena = { width, height, fps, duration, seek };
  // modo de pré-visualização no navegador: ?play toca em tempo real; ?t=3.2 congela num instante
  const q = new URLSearchParams(location.search);
  if (q.has('t')) seek(parseFloat(q.get('t')));
  else if (q.has('play')) {
    const t0 = performance.now();
    const loop = () => { seek(((performance.now() - t0) / 1000) % duration); requestAnimationFrame(loop); };
    loop();
  } else seek(0);
}

/** Marca a página como pronta depois de fontes e imagens carregadas. */
export async function pronto(promessas = []) {
  await Promise.all([document.fonts?.ready, ...promessas]);
  window.__pronto = true;
}

/** Registra uma timeline GSAP (pausada) como cena. */
export function cenaGSAP(tl, opts = {}) {
  tl.pause(0);
  registrarCena({ ...opts, duration: opts.duration ?? tl.duration(), seek: t => { tl.seek(t, false); opts.onSeek?.(t); } });
}

/** Gerador pseudoaleatório com semente (mulberry32) — determinístico entre workers. */
export function rng(semente = 1) {
  let a = semente >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * Legendas sincronizadas a partir de blocos [{inicio, fim, texto, palavras?:[{inicio,fim,texto}]}]
 * (formato gerado por lib/tts.py → *.legendas.json). Destaca a palavra falada se houver tempos por palavra.
 */
export function legendas(el, blocos, { destaque = '#FFD43B' } = {}) {
  let atual = null;
  return t => {
    const b = blocos.find(b => t >= b.inicio && t < b.fim) || null;
    if (b !== atual) {
      atual = b;
      el.innerHTML = b ? (b.palavras?.length ? b.palavras.map((p, i) => `<span data-i="${i}">${p.texto}</span>`).join(' ') : b.texto) : '';
    }
    if (b?.palavras) el.querySelectorAll('span').forEach((s, i) => {
      s.style.color = t >= b.palavras[i].inicio ? destaque : '';
    });
    el.style.opacity = b ? 1 : 0;
  };
}

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Mapeia t de [a,b] para [0,1] com clamp. */
export const prog = (t, a, b) => clamp((t - a) / (b - a));
