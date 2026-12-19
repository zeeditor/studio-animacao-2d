// Compositor: tomadas + transições + legendas sincronizadas por palavra (áudio original ElevenLabs)
import { registrarCena, pronto } from '/lib/web/cena.js';
import { validarLocomocao } from '/lib/web/locomocao.js';
import { registroEscala } from '/lib/web/escala.js';
import { TOMADAS1, CAM5, CAM9, MUNDO } from './tomadas1.js';
import { TOMADAS2 } from './tomadas2.js';
import { resetIds, FICHAS } from './personagem.js';
import { gidReset } from './cenarios.js';
import { lerp, clamp, prog, smooth, easeOut, f } from './util.js';

const DUR = 111.96 + 0.6;       // narração 111,96 s + respiro final
const TOMADAS = [...TOMADAS1, ...TOMADAS2];
const palco = document.getElementById('cena');

/* ---------------- legendas ---------------- */
const palavras = await (await fetch('../audio/narracao.palavras.json')).json();
const DESTAQUES = /^(RORAIMA|BOA|VISTA|LAVRADO|VENEZUELA|GUIANA|NORTE|DAMURIDA|PERFEITO|GARIMPO|ILEGAL|MONTE|AMAZÔNICA|INDÍGENAS|VIOLÊNCIA|CACHOEIRAS|NUVENS|CONTRASTE|DESIGUALDADE|EMPREGO)$/;
function montarBlocos(ws) {
  const blocos = []; let cur = [];
  const len = a => a.map(w => w.texto).join(' ').length;
  for (let i = 0; i < ws.length; i++) {
    const w = { ...ws[i] };
    if (cur.length && (len([...cur, w]) > 30)) { blocos.push(cur); cur = []; }
    cur.push(w);
    const fim = /[.?!]$/.test(w.texto), virg = /,$/.test(w.texto);
    const prox = ws[i + 1], gap = prox ? prox.inicio - w.fim : 9;
    if (fim || (virg && len(cur) >= 12) || gap > 0.45) { blocos.push(cur); cur = []; }
  }
  if (cur.length) blocos.push(cur);
  return blocos.map((b, i) => {
    const prox = blocos[i + 1];
    const ini = b[0].inicio, fimFala = Math.min(b[b.length - 1].fim, 111.96);
    const fim = prox ? Math.min(fimFala + 0.35, prox[0].inicio) : fimFala + 0.5;
    // quebra em até 2 linhas equilibradas
    const txt = b.map(w => w.texto);
    let best = [txt.length], bd = 1e9;
    if (txt.join(' ').length > 16) for (let k = 1; k < txt.length; k++) { const a = txt.slice(0, k).join(' ').length, c = txt.slice(k).join(' ').length; const d = Math.abs(a - c); if (d < bd) { bd = d; best = [k, txt.length]; } }
    const linhas = best.length === 1 ? [b] : [b.slice(0, best[0]), b.slice(best[0])];
    return { ini, fim, linhas };
  });
}
const BLOCOS = montarBlocos(palavras);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function legenda(t) {
  const b = BLOCOS.find(b => t >= b.ini - 0.05 && t < b.fim);
  if (!b) return '';
  const kin = easeOut(prog(t, b.ini - 0.05, b.ini + 0.12)), kout = 1 - prog(t, b.fim - 0.1, b.fim);
  const op = Math.min(kin, kout), sc = lerp(0.9, 1, kin);
  const TAM = 84, LH = 98, y0 = 1470 - (b.linhas.length - 1) * LH;
  let s = `<g opacity="${f(op)}" transform="translate(540 ${f(1430)}) scale(${f(sc)}) translate(-540 ${f(-1430)})">`;
  b.linhas.forEach((ln, i) => {
    const spans = ln.map(w => {
      const up = w.texto.toUpperCase(), limpo = up.replace(/[.,?!]/g, '');
      const falada = t >= w.inicio, atual = t >= w.inicio && t < w.fim + 0.05;
      const cor = atual ? '#ffd43b' : DESTAQUES.test(limpo) && falada ? '#ffb347' : falada ? '#ffffff' : '#f1ece4';
      return `<tspan fill="${cor}">${esc(up)}</tspan>`;
    }).join(' ');
    s += `<text x="540" y="${f(y0 + i * LH)}" text-anchor="middle" font-family="Anton" font-size="${TAM}" letter-spacing="1.5" stroke="#120c0a" stroke-width="16" stroke-linejoin="round" paint-order="stroke" style="filter:drop-shadow(0 6px 0 rgba(18,12,10,.75))">${spans}</text>`;
  });
  return s + '</g>';
}

/* ---------------- transições ---------------- */
function desenhaTomada(i, t) {
  const tm = TOMADAS[i];
  return tm.draw(t - tm.t0, t);
}
function quadro(t) {
  resetIds(); gidReset();
  let i = TOMADAS.findIndex(s => t >= s.t0 && t < s.t1);
  if (i < 0) i = TOMADAS.length - 1;
  const tm = TOMADAS[i];
  let s = '';
  const dIn = t - tm.t0;
  const prev = i > 0 ? i - 1 : null;
  const prox = TOMADAS[i + 1];
  const dOut = prox ? prox.t0 - t : 9;
  const tipoIn = tm.entrada || 'cut', tipoOut = prox?.entrada || 'cut';
  const W = 0.17;
  const whip = (a, b, tb) => {   // a sai para a esquerda, b entra pela direita; tb = instante do corte
    const u = clamp((t - (tb - W)) / (2 * W)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    return `<g filter="url(#borrao)" transform="translate(${f(-1080 * e)} 0)">${desenhaTomada(a, t)}</g><g filter="url(#borrao)" transform="translate(${f(1080 * (1 - e))} 0)">${desenhaTomada(b, t)}</g>`;
  };
  if (tipoIn === 'whip' && dIn < W && prev != null) {
    s += whip(prev, i, tm.t0);
  } else if (tipoOut === 'whip' && dOut < W) {
    s += whip(i, i + 1, prox.t0);
  } else if ((tipoIn === 'fade' || tipoIn === 'zoom') && dIn < 0.4 && prev != null) {
    const k = smooth(dIn / 0.4);
    s += desenhaTomada(prev, t);
    const z = tipoIn === 'zoom' ? lerp(1.35, 1, easeOut(dIn / 0.4)) : 1;
    s += `<g opacity="${f(k)}" transform="translate(540 960) scale(${f(z)}) translate(-540 -960)">${desenhaTomada(i, t)}</g>`;
  } else s += desenhaTomada(i, t);
  // flash branco
  let fl = 0;
  if (tipoIn === 'flash' && dIn < 0.3) fl = 1 - dIn / 0.3;
  if (tipoOut === 'flash' && dOut < 0.12) fl = Math.max(fl, 1 - dOut / 0.12);
  if (fl > 0) s += `<rect width="1080" height="1920" fill="#fffaf0" opacity="${f(fl)}"/>`;
  // fade final
  if (t > 111.96) s += `<rect width="1080" height="1920" fill="#000" opacity="${f(prog(t, 111.96, DUR) * 0.9)}"/>`;
  s += legenda(t);
  return s;
}

const DEFS = `<defs><filter id="borrao" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="28 0"/></filter><filter id="desfoque"><feGaussianBlur stdDeviation="10"/></filter></defs>`;

registrarCena({ width: 1080, height: 1920, fps: 30, duration: DUR, seek: t => { palco.innerHTML = DEFS + quadro(t); } });
window.__cena.legendas = BLOCOS;
window.__cena.validar = () => {
  const erros = [], avisos = [], resumo = {};
  for (const [nome, c, de, ate] of [['boavista', CAM5, 13.64, 18.26], ['lavrado', CAM9, 30.84, 37.16]]) {
    const v = c.validar(de, ate);
    const r = validarLocomocao(v.amostra, { de, ate, fps: 30, subamostras: 2 });
    erros.push(...r.erros.map(e => `${nome}: ${e}`)); avisos.push(...r.avisos.map(e => `${nome}: ${e}`)); resumo[nome] = r.resumo;
  }
  const reg = registroEscala(MUNDO);
  reg.rig('garoto (≈10 anos, 1,35 m)', FICHAS.garoto.H, MUNDO.m(1.35));
  reg.rig('mãe', FICHAS.mae.H, MUNDO.m(1.69));
  reg.rig('pai', FICHAS.pai.H, MUNDO.m(1.78));
  reg.objeto('porta (casas/prédios)', { altura: 2.1, d: 0 }, 2.1);
  reg.objeto('muro da escola', { altura: 2.2, d: 0 }, [1.6, 2.4]);
  reg.objeto('prédio térreo', { altura: 3.6, d: 14 }, [3.0, 4.0]);
  reg.objeto('sobrado', { altura: 6.4, d: 14 }, [6.0, 7.5]);
  reg.razao('pai ÷ porta', FICHAS.pai.H, MUNDO.m(2.1), 0.85);
  reg.razao('garoto ÷ porta', FICHAS.garoto.H, MUNDO.m(2.1), 0.64);
  const e = reg.relatorio();
  erros.push(...e.erros);
  return { erros, avisos, resumo, escala: e.tabela };
};
await pronto([document.fonts.load('84px Anton')]);
