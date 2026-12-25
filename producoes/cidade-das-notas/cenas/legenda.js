// Legendas palavra a palavra, sincronizadas à narração (até 2 linhas, faixa segura)
import { G } from './lib.js'; import { PAL } from './fala.js';
const FORTES = { nota: 1, notas: 1, popularidade: 1, dez: 1, zero: 2, mansões: 1, luxuosos: 1, restaurantes: 1, lixo: 2, três: 2, cachorro: 1, sobreviver: 2, entregador: 1, freios: 2, ônibus: 1, cruzamento: 2, filmavam: 1, agir: 1, desesperadamente: 2, parou: 1, crianças: 1, resgatadas: 1, gravou: 1, internet: 1, ultrapassou: 1, prefeito: 1, homenagem: 1, recusou: 2, privilégios: 1, exigiu: 1, fim: 2, pressionadas: 2, aboliram: 2, valor: 1, pessoa: 1, você: 1, mentir: 2, comenta: 1, segue: 1, bizarras: 1, sociedade: 0 };
const lim = s => s.toLowerCase().replace(/[^a-zà-ú]/g, '');
const FUNC = new Set('a o as os e de da do das dos um uma que em na no com para pela são sua suas seus como mais é havia estava todos sem não pode qual aqueles daquele melhores maior área'.split(' '));
export const GR = []; let g = [];
const fecha = () => { if (g.length) GR.push(g); g = []; };
const QUEBRA = ['que38.66', 'escolar39.32', 'freios40.84', 'atitude65.38', 'pública,74.94', 'privilégios76.82', 'pessoa87.54'];
PAL.forEach((w, i) => { g.push(w); if (QUEBRA.includes(w.texto + w.inicio.toFixed(2))) return fecha(); const n = g.map(x => x.texto).join(' ').length, pr = PAL[i + 1]; if (!pr) return fecha(); if (/[.!?]$/.test(w.texto)) return fecha(); if (/,$/.test(w.texto) && n > 9) return fecha(); const nn = n + 1 + pr.texto.length; if (nn > 30 || (n >= 17 && !FUNC.has(lim(w.texto)))) fecha(); });
// palavra solta que sobrou se junta ao grupo anterior quando cabe
for (let i = GR.length - 1; i > 0; i--) { const a = GR[i - 1], b = GR[i]; if (b.length === 1 && !/[.!?]$/.test(a[a.length - 1].texto) && [...a, ...b].map(x => x.texto).join(' ').length <= 34) { a.push(...b); GR.splice(i, 1); } }
export const BL = GR.map((ws, i) => { const ini = ws[0].inicio, fim = ws[ws.length - 1].fim, px = GR[i + 1]?.[0].inicio ?? 100.75; return { ws, ini, fim: ws[0].texto === 'acima' ? Math.min(px, 5.58) : px - fim < .7 ? px : fim + .35 }; });
function linhas(ws) { const tot = ws.map(x => x.texto).join(' ').length; if (tot <= 17 || ws.length < 2) return [ws]; let b = 1, m = 1e9; for (let k = 1; k < ws.length; k++) { const a = ws.slice(0, k).map(x => x.texto).join(' ').length, d = Math.abs(a - (tot - a)) + (FUNC.has(lim(ws[k - 1].texto)) ? 3 : 0); if (d < m) { m = d; b = k; } } return [ws.slice(0, b), ws.slice(b)]; }
// nas cenas em que os rostos ficam embaixo, a legenda sobe para o céu
const altura = i => i > 2.5 && i < 5.5 || i > 7.3 && i < 9.9 ? 440 : i > 84.6 && i < 90.8 ? 345 : 1500;
export function legenda(t) {
  const c = G.c, b = BL.find(x => t >= x.ini - .03 && t < x.fim - .03); if (!b) return; const ls = linhas(b.ws), u = b.ini < .1 ? 1 : Math.min(1, (t - b.ini + .03) / .13), esc = .82 + .18 * (1 - Math.pow(1 - u, 3)) + .05 * Math.sin(u * Math.PI);
  c.save(); c.globalAlpha = Math.min(1, u * 2); let tam = 98; c.font = `${tam}px Anton`; const tx = l => l.map(w => w.texto.toUpperCase()).join(' '); const mx = Math.max(...ls.map(l => c.measureText(tx(l)).width)); if (mx > 900) { tam *= 900 / mx; c.font = `${tam}px Anton`; }
  c.translate(540, altura(b.ini) - (ls.length - 1) * tam * .3); c.scale(esc, esc); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  for (const passo of [0, 1]) ls.forEach((l, i) => { const esp = c.measureText(' ').width; let x = -c.measureText(tx(l)).width / 2; const y = (i - (ls.length - 1) / 2) * tam * 1.22; for (const w of l) { const s = w.texto.toUpperCase(), f = FORTES[lim(w.texto)]; if (!passo) { c.strokeStyle = '#120c14'; c.lineWidth = tam * .2; c.strokeText(s, x, y + 5); c.strokeText(s, x, y); } else { c.fillStyle = f === 2 ? '#ff6a4d' : f ? '#ffd834' : '#ffffff'; c.fillText(s, x, y); } x += c.measureText(s).width + esp; } });
  c.restore();
}
const ts = s => { const m = Math.round(s * 1000), z = (n, k = 2) => String(n).padStart(k, '0'); return `${z(Math.floor(m / 36e5))}:${z(Math.floor(m / 6e4) % 60)}:${z(Math.floor(m / 1e3) % 60)},${z(m % 1000, 3)}`; };
export const srt = () => BL.map((b, i) => `${i + 1}\n${ts(b.ini)} --> ${ts(Math.min(b.fim, 100.75))}\n${linhas(b.ws).map(l => l.map(w => w.texto).join(' ')).join('\n')}\n`).join('\n');
