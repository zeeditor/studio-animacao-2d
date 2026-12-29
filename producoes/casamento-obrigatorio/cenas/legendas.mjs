import { words } from './fala.mjs'; import { clamp, back, INK } from './core.mjs';
const RUIM = /^(solteiro|obrigatórios|desistir|fraude|anular|revolta|cegas|arranjado|escapar|prazo|manipulado|ninguém|Pressionado)/i, BOM = /^(25|governo|automaticamente|tudo|aplicativos?|namoro|amigos|aniversário|notificação|esposa|rico|mansão|piscina|carros|esportivos|empregados|milhões|reais|5|cinco|fingisse|apaixonando|verdade|internet|lei|livres|juntos|sim|não|segue|perfil|bizarras|casar)/i;
const FIX = { 5: '5' };
const G = []; let cur = [];
const fecha = () => { if (cur.length) G.push(cur); cur = []; };
for (let i = 0; i < words.length; i++) { const w = words[i], n = words[i + 1]; const c = cur.reduce((s, x) => s + x[2].length + 1, 0); if (cur.length && (c + w[2].length > 17 || cur.length >= 3)) fecha(); cur.push(w); if (/[.,!?]$/.test(w[2]) || (n && n[0] - w[1] > .25)) fecha(); } fecha();
// evita preposição solta no fim do bloco
for (let i = 0; i < G.length - 1; i++) { const u = G[i].at(-1); if (G[i].length > 1 && /^(o|a|os|e|de|da|do|dos|um|uma|se|com|para|que|por|na|às|seu|sua|seus)$/i.test(u[2]) && G[i + 1].reduce((s, x) => s + x[2].length + 1, 0) + u[2].length < 21) G[i + 1].unshift(G[i].pop()); }
export const grupos = G;
export function legenda(g, t) {
  const i = G.findIndex((q, k) => t >= q[0][0] - .04 && t < Math.min(G[k + 1] ? G[k + 1][0][0] - .04 : 1e9, q.at(-1)[1] + .35)); if (i < 0) return;
  const q = G[i], t0 = q[0][0] - .04, k = back(clamp((t - t0) / .16)); g.save(); g.translate(540, 1500); g.scale(.8 + .2 * k, .8 + .2 * k); g.globalAlpha = clamp((t - t0) / .07);
  const T = q.map(w => w[2].toUpperCase()); let sz = 96; g.font = `400 ${sz}px Anton`; const sp = 26; let W = T.reduce((s, x) => s + g.measureText(x).width, 0) + sp * (T.length - 1); if (W > 900) { sz *= 900 / W; g.font = `400 ${sz}px Anton`; W = T.reduce((s, x) => s + g.measureText(x).width, 0) + sp * (T.length - 1); }
  let x = -W / 2; g.textBaseline = 'middle'; g.lineJoin = 'round';
  T.forEach((s, j) => { const w = g.measureText(s).width, on = t >= q[j][0] - .03, a = clamp((t - q[j][0]) / .12), b = on ? 1 + .1 * Math.sin(Math.PI * a) : 1; g.save(); g.translate(x + w / 2, 0); g.scale(b, b); g.strokeStyle = 'rgba(20,8,20,.45)'; g.lineWidth = 30; g.strokeText(s, -w / 2, 8); g.strokeStyle = INK; g.lineWidth = 22; g.strokeText(s, -w / 2, 0); g.fillStyle = !on ? '#cfcad2' : RUIM.test(q[j][2]) ? '#ff5a5a' : BOM.test(q[j][2]) ? '#ffd93b' : '#fff'; g.fillText(s, -w / 2, 0); g.restore(); x += w + sp; }); g.restore();
}
