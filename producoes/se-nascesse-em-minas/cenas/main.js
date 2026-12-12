// Montagem: registra as cenas, transições, legendas dinâmicas e validação (locomoção + escala).
import { registrarCena, pronto } from '/lib/web/cena.js';
import { W, H, FPS, setPalavras, PAL, kf, ease, prog, MUNDO, K_RIG, ALTURA_RIG, PXM, VIDA } from './nucleo.js';
import { defs } from './arte.js';
import { resetIds, personagem, poseBase, PROTAGONISTA, JUNTAS, RIG } from './personagem.js';
import { validarLocomocao } from '/lib/web/locomocao.js';
import { registroEscala, REF } from '/lib/web/escala.js';
import { legendasDinamicas } from './legendas.js';

const BASE = new URL('.', import.meta.url).pathname;
const palavras = await fetch(BASE + '../audio/narracao.palavras.json').then(r => r.json());
setPalavras(palavras);
await document.fonts.load('700 60px Fredoka');
const m1 = await import('./cenas1.js');
const m2 = await import('./cenas2.js').catch(e => { console.warn('cenas2: ' + e.message); return {}; });
const CENAS = [m1.C1, m1.C2, m1.C3, m1.C4, ...(m2.CENAS || [])];
export const DUR = 100.9;

const svg = document.getElementById('cena');
let est = '';
for (const c of CENAS) { const o = c.estatico ? c.estatico() : {}; for (const k in o) est += `<g id="${k}">${o[k]}</g>`; }
svg.innerHTML = `<defs>${defs()}${est}</defs><g id="raiz"></g><rect width="${W}" height="${H}" fill="url(#vinheta)" pointer-events="none"/>`;
const raiz = document.getElementById('raiz');
const leg = legendasDinamicas(document.getElementById('legenda'), palavras);
const TR = 0.32;                                    // duração da transição (s)

function ativas(t) {
  const out = [];
  for (let i = 0; i < CENAS.length; i++) {
    const c = CENAS[i], prox = CENAS[i + 1];
    const ini = i === 0 ? -1 : c.ini, fim = prox ? prox.ini + TR : DUR + 1;
    if (t >= ini && t < fim) out.push(c);
  }
  return out;
}
const animEls = [...svg.querySelectorAll('defs [data-anim]')].map(el => ({ el, px: +el.dataset.px, py: +el.dataset.py, a: +el.dataset.a, ph: +el.dataset.ph }));
function animar(t) {          // vento na vegetação (árvores/arbustos nos estáticos e nos desenhos por quadro)
  const els = [...animEls, ...[...raiz.querySelectorAll('[data-anim]')].map(el => ({ el, px: +el.dataset.px, py: +el.dataset.py, a: +el.dataset.a, ph: +el.dataset.ph }))];
  for (const o of els) {
    const g = .55 + .45 * Math.sin(t * .37 + o.ph * .3);           // rajadas lentas
    const ang = o.a * g * (Math.sin(t * 2 * Math.PI / 2.9 + o.ph) * .75 + Math.sin(t * 2 * Math.PI / 1.27 + o.ph * 2.1) * .25);
    o.el.setAttribute('transform', `rotate(${ang.toFixed(3)} ${o.px} ${o.py})`);
  }
}

function quadro(t) {
  // histórico para a animação secundária (cabelo, cordões): mesmas cenas avaliadas em t-3f e t-6f, sem desenhar
  VIDA.hist = [];
  for (const dt of [VIDA.DT, 2 * VIDA.DT]) {
    VIDA.modo = 'registro'; VIDA.reg = []; VIDA.idx = 0; VIDA.t = t - dt;
    for (const c of ativas(t)) { try { c.quadro(t - dt); } catch (e) {} }
    VIDA.hist.push(VIDA.reg);
  }
  VIDA.modo = 'normal'; VIDA.idx = 0; VIDA.t = t;
  resetIds();
  let s = '';
  for (let i = 0; i < CENAS.length; i++) {
    const c = CENAS[i], prox = CENAS[i + 1];
    const ini = i === 0 ? -1 : c.ini, fim = prox ? prox.ini + TR : DUR + 1;
    if (t < ini || t >= fim) continue;
    let op = 1, tf = '';
    if (i > 0 && t < c.ini + TR) {                  // entrada: fade + leve zoom (empurrão de câmera)
      const k = ease('power2.out')(prog(t, c.ini, c.ini + TR));
      op = k; tf = `translate(540 960) scale(${(1.06 - .06 * k).toFixed(4)}) translate(-540 -960)`;
    }
    s += `<g opacity="${op.toFixed(3)}" transform="${tf}">${c.quadro(t)}</g>`;
  }
  raiz.innerHTML = s;
  animar(t);
  leg(t);
}
registrarCena({ width: W, height: H, fps: FPS, duration: DUR, seek: quadro });
window.__cena.cenas = CENAS.map(c => ({ id: c.id, ini: c.ini, fim: c.fim }));

// ---------------- validação: locomoção (juntas realmente desenhadas) + escala ----------------
window.__cena.validar = () => {
  const out = { erros: [], avisos: [], locomocao: [], escala: null };
  // altura do rig em pé (bbox real)
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.appendChild(g);
  g.innerHTML = personagem(PROTAGONISTA, poseBase()); const bb = g.getBBox(); g.remove();
  for (const c of CENAS) {
    if (!c._anda && c.quadro) { try { c.quadro(c.ini + 0.5); } catch (e) {} }
    if (c._andaL === undefined && c.quadro) { try { c.quadro(c.fim - 0.3); } catch (e) {} }
    for (const [nomeA, anda] of [['', c._anda], [' (2º)', c._andaL], ...Object.keys(c).filter(k => k.startsWith('_ped')).map(k => [' (' + k.slice(1) + ')', c[k]])]) { if (!anda) continue;
    const amostra = tt => {
      const st = anda.estado(tt);
      personagem(PROTAGONISTA, poseBase({ ...st }));
      return { pes: st.pes, geo: anda.geo, quadris: { N: JUNTAS.N.quadril, F: JUNTAS.F.quadril }, joelhos: { N: JUNTAS.N.joelho, F: JUNTAS.F.joelho },
        tornozelos: { N: JUNTAS.N.tornozelo, F: JUNTAS.F.tornozelo }, coxa: RIG.coxa, canela: RIG.canela, frente: anda.frente, escala: K_RIG };
    };
    const r = validarLocomocao(amostra, { de: anda.passos[2].t, ate: anda.tFim + 1, fps: FPS, subamostras: 2 });
    out.locomocao.push({ cena: c.id + nomeA, ...r.resumo });
    out.erros.push(...r.erros.map(e => c.id + nomeA + ': ' + e)); out.avisos.push(...r.avisos.map(e => c.id + nomeA + ': ' + e));
  } }
  const esc = registroEscala(MUNDO);
  esc.rig('protagonista (bbox medido)', bb.height * K_RIG, MUNDO.m(REF.adulto));
  for (const c of CENAS) for (const m of (c.medidas || [])) esc.objeto(c.id + ': ' + m.nome, { altura: m.altura, d: m.d || 0 }, m.ref);
  for (const c of CENAS) for (const r of (c.razoes || [])) esc.razao(c.id + ': ' + r.nome, r.a, r.b, r.esperado);
  const rel = esc.relatorio(); out.escala = rel.tabela; out.erros.push(...rel.erros);
  out.rig = { alturaBBox: +bb.height.toFixed(1), ALTURA_RIG, K_RIG: +K_RIG.toFixed(4) };
  return out;
};
// pousos dos pés de todas as caminhadas (para os passos sonoros): [{t, cena, x}]
window.__cena.pousos = () => {
  const out = [];
  for (const c of CENAS) { if (c.quadro) { try { c.quadro(c.ini + 0.5); c.quadro(c.fim - 0.3); } catch (e) {} }
    for (const a of [c._anda, c._andaL]) if (a) for (const p of a.passos) if (p.t >= c.ini - .3 && p.t <= c.fim + .3) out.push({ t: +p.t.toFixed(3), cena: c.id, lado: a.frente }); }
  return out.sort((a, b) => a.t - b.t);
};
pronto();
