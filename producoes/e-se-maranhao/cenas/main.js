import { registrarCena, pronto } from '/lib/web/cena.js';
import { validarLocomocao } from '/lib/web/locomocao.js';
import { registroEscala } from '/lib/web/escala.js';
import { resetUid, clamp, E, f, rng } from './util.js';
import { CENAS, DURACAO, CAMINHADAS, MUNDO } from './cenas.js';
import { BLOCOS } from './legendas.js';
import * as B from './boneco.js';
import { DEFS_AMB, setT } from './ambiente.js';

const palco = document.getElementById('palco'), leg = document.getElementById('leg'), grao = document.getElementById('grao');
const TR = 0.32;   // duração das transições
const DEFS = `<defs><pattern id="papel" width="240" height="240" patternUnits="userSpaceOnUse"><rect width="240" height="240" fill="#C9A86A" opacity=".25"/>` +
  [...Array(40)].map((_, i) => { const r = rng(i + 1); return `<circle cx="${f(r() * 240)}" cy="${f(r() * 240)}" r="${f(1 + r() * 10)}" fill="#8A6A3A" opacity="${f(0.05 + r() * 0.12)}"/>`; }).join('') +
  `</pattern><filter id="whip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="40 0"/></filter></defs>`;

function desenha(t) {
  setT(t);
  const i = CENAS.findIndex(c => t >= c.ini && t < c.fim);
  const c = CENAS[i < 0 ? CENAS.length - 1 : i];
  const lt = t - c.ini, prev = CENAS[(i < 0 ? CENAS.length - 1 : i) - 1];
  let s = c.draw(t);
  if (prev && lt < TR) {
    const k = lt / TR;
    if (c.entrada === 'fade') s = `<g>${prev.draw(t)}</g><g opacity="${f(E.sine(k))}">${s}</g>`;
    else if (c.entrada === 'whip') {
      const e = E.io(k);
      s = `<g filter="url(#whip)" transform="translate(${f(-e * 1080)} 0)">${prev.draw(t)}</g><g ${k < 0.85 ? 'filter="url(#whip)"' : ''} transform="translate(${f((1 - e) * 1080)} 0)">${s}</g>`;
    }
  }
  if (c.entrada === 'flash' && lt < 0.45) s += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${f(1 - E.out(lt / 0.45))}"/>`;
  if (c.entrada === 'puff' && lt < 0.25) s += `<rect width="1080" height="1920" fill="#FFFFFF" opacity="${f(0.7 * (1 - lt / 0.25))}"/>`;
  // fade final
  if (t > DURACAO - 0.5) s += `<rect width="1080" height="1920" fill="#000" opacity="${f(clamp((t - (DURACAO - 0.5)) / 0.5) * 0.9)}"/>`;
  return DEFS + DEFS_AMB + s;
}

let blocoAtual = null;
function legendas(t) {
  const b = BLOCOS.find(b => t >= b.inicio - 0.04 && t < b.saida) || null;
  if (b !== blocoAtual) {
    blocoAtual = b;
    if (!b) leg.innerHTML = '';
    else {
      const sp = (w, j) => `<span data-j="${j}" style="${w.c ? `color:${w.c}` : ''}">${w.t}</span>`;
      const q = b.quebra || b.palavras.length;
      leg.innerHTML = `<div class="l">${b.palavras.slice(0, q).map(sp).join('')}</div>` + (q < b.palavras.length ? `<div class="l">${b.palavras.slice(q).map((w, j) => sp(w, j + q)).join('')}</div>` : '');
    }
  }
  if (!b) return;
  const sai = clamp((b.saida - t) / 0.14);
  leg.querySelectorAll('span').forEach(el => {
    const w = b.palavras[+el.dataset.j];
    const k = clamp((t - (w.i - 0.06)) / 0.12);
    el.style.opacity = f(k * sai);
    const pop = k < 1 ? 0.82 + 0.18 * E.back(k) : 1;
    const ativo = t >= w.i && t < w.f + 0.05 ? 1.06 : 1;
    el.style.transform = `translateY(${f((1 - k) * 18)}px) scale(${f(pop * ativo)})`;
  });
}

// granulação determinística
const gctx = grao.getContext('2d'), gimg = gctx.createImageData(540, 960);
function granulacao(t) {
  const r = rng(Math.floor(t * 30) + 7);
  for (let i = 0; i < gimg.data.length; i += 4) { const v = r() * 255; gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v; gimg.data[i + 3] = 255; }
  gctx.putImageData(gimg, 0, 0);
}

registrarCena({ width: 1080, height: 1920, fps: 30, duration: DURACAO, seek: t => { resetUid(); palco.innerHTML = desenha(t); legendas(t); granulacao(t); } });

// validação: locomoção (juntas desenhadas) + escala
window.__cena.validar = () => {
  const rel = { erros: [], avisos: [], locomocao: {}, escala: null };
  for (const [nome, { cw, de, ate }] of Object.entries(CAMINHADAS)) {
    const R = cw.D.prop, coxa = R.perna * 0.52, canela = R.perna * 0.48;
    const amostra = t => {
      const q = cw.quadril(t), eN = cw.pe('N', t), eF = cw.pe('F', t);
      const r = B.bonecoPerfil(cw.D, { quadril: q, tornN: eN.tornozelo, tornF: eF.tornozelo, angN: eN.ang, angF: eF.ang, frente: cw.frente, braco: 0 });
      return { pes: { N: eN, F: eF }, quadris: { N: q, F: q }, joelhos: { N: r.juntas.joelhoN, F: r.juntas.joelhoF }, tornozelos: { N: r.juntas.tornN, F: r.juntas.tornF }, geo: cw.pe, coxa, canela, frente: cw.frente, escala: 3 };
    };
    const v = validarLocomocao(amostra, { de, ate, fps: 30 });
    rel.locomocao[nome] = v.resumo; rel.erros.push(...v.erros.map(e => `${nome}: ${e}`)); rel.avisos.push(...v.avisos.map(e => `${nome}: ${e}`));
  }
  // escala: medir personagens desenhados (bbox) e referências do cenário
  const esc = registroEscala(MUNDO);
  const medir = D => { const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tmp.innerHTML = B.boneco(D, {}).svg; palco.appendChild(tmp); const bb = tmp.getBBox(); tmp.remove(); return bb.height; };
  esc.rig('Você (adulto)', medir(B.VOCE), MUNDO.m(1.75));
  esc.rig('Pai', medir(B.PAI), MUNDO.m(1.78));
  esc.rig('Mãe', medir(B.MAE), MUNDO.m(1.68));
  esc.objeto('porta casarão', { altura: 2.5, d: 3.2 }, [2.1, 2.9]);
  esc.objeto('porta casa simples', { altura: 2.1, d: 3.5 }, 2.1);
  esc.objeto('casarão (sobrado)', { altura: 6.8, d: 3.2 }, [6.0, 7.5]);
  esc.objeto('casa térrea', { altura: 3.0, d: 4 }, [3.0, 4.0]);
  esc.objeto('poste', { altura: 9.5, d: 1 }, [9, 11]);
  esc.razao('você ÷ porta (2,10)', medir(B.VOCE), 210, 0.83, 0.1);
  esc.rig('Você (criança)', medir(B.VOCE_CRIANCA), MUNDO.m(1.27));
  rel.escala = esc.relatorio(); rel.erros.push(...rel.escala.erros);
  return rel;
};
pronto();
