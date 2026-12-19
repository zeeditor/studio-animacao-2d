// Montagem: cenas + transições + legendas + acabamento. Contrato de página capturável (lib/capture.mjs).
import { registrarCena, pronto } from '/lib/web/cena.js';
import { validarLocomocao, ikPerna } from '/lib/web/locomocao.js';
import { registroEscala, REF } from '/lib/web/escala.js';
import { W, H, FPS, clamp, prog, easeOut, easeInOut, gradR, rng, ruido } from './util.js';
import { CENAS, CAMINHADAS } from './cenas.js';
import { MUNDO } from './cenarios.js';
import { PERS, geo } from './personagem.js';

const DUR = 101.3;
const BASE = new URL('.', import.meta.url).pathname;
const blocos = await fetch(BASE + '../audio/legendas_final.json').then(r => r.json());
await document.fonts.load('88px Anton');

const tela = document.getElementById('c'), c = tela.getContext('2d');
const off = [0, 1].map(() => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k; });
// granulação sutil pré-gerada
const graos = [0, 1, 2, 3].map(i => { const k = document.createElement('canvas'); k.width = 540; k.height = 960; const x = k.getContext('2d'), img = x.createImageData(540, 960), R = rng(i + 1);
  for (let j = 0; j < img.data.length; j += 4) { const v = 128 + (R() - 0.5) * 90; img.data[j] = img.data[j + 1] = img.data[j + 2] = v; img.data[j + 3] = 255; } x.putImageData(img, 0, 0); return k; });

function desenharCena(ctx, cena, t) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); cena.draw(ctx, t, t - cena.ini); ctx.restore(); }
const TR = { fade: 0.3, whip: 0.28 };

// ---------------- legendas ----------------
const CORES = { am: '#FFD43B', vm: '#FF5A48', vd: '#6BE36B', ci: '#5FE0F0' };
const TAM = 80, ESP = 92, BASEY = 1512, MAXW = 900;
c.font = `${TAM}px Anton`;
const LAYOUT = blocos.map(b => {
  const ws = b.palavras.map(w => ({ ...w, up: w.texto.toUpperCase(), larg: 0 }));
  c.font = `${TAM}px Anton`; const sp = c.measureText(' ').width * 1.05;
  ws.forEach(w => w.larg = c.measureText(w.up).width);
  const linhas = [[]]; let lw = 0;
  for (const w of ws) { const add = (linhas.at(-1).length ? sp : 0) + w.larg; if (lw + add > MAXW && linhas.at(-1).length) { linhas.push([]); lw = 0; } linhas.at(-1).push(w); lw += (linhas.at(-1).length > 1 ? sp : 0) + w.larg; }
  // equilibra duas linhas
  if (linhas.length === 1 && lw > MAXW * 0.72 && ws.length > 3) { let best = 1, dif = 1e9; for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).reduce((s, w) => s + w.larg + sp, -sp), bb = ws.slice(k).reduce((s, w) => s + w.larg + sp, -sp); if (Math.abs(a - bb) < dif) { dif = Math.abs(a - bb); best = k; } } linhas.splice(0, 1, ws.slice(0, best), ws.slice(best)); }
  linhas.forEach((l, i) => { const tot = l.reduce((s, w) => s + w.larg, 0) + sp * (l.length - 1); let x = W / 2 - tot / 2; l.forEach(w => { w.x = x + w.larg / 2; w.y = BASEY - (linhas.length - 1 - i) * ESP; x += w.larg + sp; }); });
  return { ...b, ws };
});
function legendas(t) {
  const b = LAYOUT.find(b => t >= b.inicio && t < b.fim); if (!b) return;
  const saida = clamp((b.fim - t) / 0.1), ent = easeOut(prog(t, b.inicio, b.inicio + 0.14));
  c.save(); c.font = `${TAM}px Anton`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  for (const w of b.ws) {
    const k = prog(t, w.inicio - 0.03, w.inicio + 0.09); if (k <= 0) continue;
    const s = 0.78 + 0.22 * easeOut(k) + (w.cor ? 0.06 * Math.sin(clamp(prog(t, w.inicio, w.inicio + 0.3)) * Math.PI) : 0);
    c.save(); c.globalAlpha = Math.min(k * 1.5, 1) * saida; c.translate(w.x, w.y + (1 - ent) * 12); c.scale(s, s);
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillText(w.up, 4, 7);
    c.strokeStyle = '#111'; c.lineWidth = 13; c.strokeText(w.up, 0, 0);
    c.fillStyle = w.cor ? CORES[w.cor] : '#ffffff'; c.fillText(w.up, 0, 0); c.restore();
  }
  c.restore();
}

function quadro(t) {
  const i = CENAS.findIndex(s => t >= s.ini && t < s.fim), cena = CENAS[Math.max(0, i === -1 ? CENAS.length - 1 : i)];
  const ant = CENAS[CENAS.indexOf(cena) - 1], dur = TR[cena.trans];
  desenharCena(off[0].getContext('2d'), cena, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  // câmera na mão sutil (respiração da câmera): deriva lenta, sem tremor
  { const dx = ruido(t * 0.35, 1) * 6, dy = ruido(t * 0.29, 2) * 6, r = ruido(t * 0.21, 3) * 0.0022;
    c.translate(W / 2 + dx, H / 2 + dy); c.rotate(r); c.scale(1.014, 1.014); c.translate(-W / 2, -H / 2); }
  if (ant && dur && t < cena.ini + dur) {
    desenharCena(off[1].getContext('2d'), ant, t);
    const k = easeInOut(prog(t, cena.ini, cena.ini + dur));
    if (cena.trans === 'fade') { c.drawImage(off[1], 0, 0); c.globalAlpha = k; c.drawImage(off[0], 0, 0); c.globalAlpha = 1; }
    else { const bl = Math.sin(k * Math.PI) * 26; c.filter = `blur(${bl.toFixed(1)}px)`; c.drawImage(off[1], -k * W, 0); c.drawImage(off[0], (1 - k) * W, 0); c.filter = 'none'; }
  } else c.drawImage(off[0], 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
  // vinheta + granulação
  c.fillStyle = gradR(c, W / 2, H * 0.45, H * 0.35, H * 0.8, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(20,10,5,.32)']]); c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.045; c.globalCompositeOperation = 'overlay'; c.drawImage(graos[Math.floor(t * FPS) % 4], 0, 0, W, H); c.restore();
  if (t < 0.25) { c.fillStyle = `rgba(0,0,0,${1 - t / 0.25})`; c.fillRect(0, 0, W, H); }
  legendas(t);
}
registrarCena({ width: W, height: H, fps: FPS, duration: DUR, seek: quadro });

// ---------------- validação (node lib/quadros.mjs cena.html --validar) ----------------
window.__cena.validar = () => {
  const loc = CAMINHADAS.map(w => {
    const g = geo(w.d), cena = CENAS.find(s => w.nome.startsWith(s.id.slice(0, 2)));
    const r = validarLocomocao(t => { const p = w.pose(t), q = p.pernas.q, qs = { N: { x: q.x + g.hx * 0.45, y: q.y }, F: { x: q.x - g.hx * 0.45, y: q.y } }, jo = {}, to = {};
      for (const n of ['N', 'F']) { const ik = ikPerna(qs[n], p.pernas[n].tornozelo, g.coxa, g.canela, w.cfg.frente); jo[n] = ik.joelho; to[n] = ik.tornozelo; }
      return { pes: p.estados, quadris: qs, joelhos: jo, tornozelos: to, geo: w.pes, coxa: g.coxa, canela: g.canela, frente: w.cfg.frente }; }, { de: Math.max(cena.ini, w.cfg.t0 + 0.01), ate: cena.fim, fps: FPS });
    return { caminhada: w.nome, ...r };
  });
  const esc = registroEscala(MUNDO);
  esc.objeto('porta das casas', { altura: REF.porta.altura, d: 3 }, REF.porta.altura);
  esc.objeto('parede casa térrea (cena 07)', { altura: 3.4, d: 3 }, REF.casaTerrea);
  esc.objeto('parede casa térrea (cena 03)', { altura: 3.3, d: 6 }, REF.casaTerrea);
  esc.objeto('janela peitoril', { altura: REF.janela.peitoril, d: 3 }, REF.janela.peitoril);
  esc.objeto('poste', { altura: 9, d: -2.5 }, REF.posteEnergia);
  esc.objeto('caminhonete (altura)', { altura: 1.85, d: 3 }, [1.75, 2.0]);
  for (const k of ['davi', 'mae', 'pai']) { const g = geo(PERS[k]); const topo = g.cabecaC + g.r * (k === 'davi' ? 1.06 : 0.97); esc.rig(PERS[k].nome, topo, PERS[k].alturaM * MUNDO.pxPorMetro); }
  esc.objeto('Davi (criança)', { altura: PERS.davi.alturaM, d: 0 }, REF.crianca8anos);
  esc.razao('pai ÷ porta', PERS.pai.alturaM, REF.porta.altura, 0.83);
  const rel = esc.relatorio();
  const erros = [...loc.flatMap(l => l.erros.map(e => `${l.caminhada}: ${e}`)), ...rel.erros];
  return { ok: erros.length === 0, erros, locomocao: loc.map(l => ({ caminhada: l.caminhada, ...l.resumo, avisos: l.avisos.length })), escala: rel.tabela };
};
await pronto();
