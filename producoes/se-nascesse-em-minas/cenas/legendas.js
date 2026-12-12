// Legendas dinâmicas: blocos curtos (máx. 4 palavras / 24 caracteres), sem quebrar nomes compostos,
// palavra falada em destaque, entrada suave (sobe + escala) e palavras-chave em amarelo.
const JUNTOS = ['minas gerais', 'belo horizonte', 'pão de', 'de queijo', 'norte de', 'de minas'];
const CHAVE = /^(minas|gerais|“uai”|“trem”|“sô”|pão|queijo|café|belo|horizonte|montanhas|prédios|trânsito|ônibus|emprego|aluguéis|assaltos|desigualdade|interior|históricas|cachoeiras|fazendas|tranquila|médico|especializado|minerais|ambientais|mariana|brumadinho|seca|água|853|municípios|litoral|rios|represas|culinárias|comente|siga|próximo)/i;
export function blocosDe(pal) {
  const out = []; let cur = [];
  const fecha = () => { if (cur.length) out.push(cur); cur = []; };
  for (let i = 0; i < pal.length; i++) {
    const w = pal[i], txt = cur.map(x => x.texto).join(' ');
    const junto = cur.length && JUNTOS.includes((cur[cur.length - 1].texto + ' ' + w.texto).toLowerCase().replace(/[^a-zà-ú ]/g, ''));
    if (cur.length && !junto && (cur.length >= 4 || (txt + ' ' + w.texto).length > 24 || w.inicio - cur[cur.length - 1].fim > 0.45)) fecha();
    cur.push(w);
    if (/[.?!,]$/.test(w.texto) && !(pal[i + 1] && JUNTOS.includes((w.texto + ' ' + pal[i + 1].texto).toLowerCase()))) fecha();
  }
  fecha();
  return out.map((b, i) => ({ palavras: b, inicio: b[0].inicio, fim: Math.min(b[b.length - 1].fim + 0.35, out[i + 1] ? out[i + 1][0].inicio : 1e9) }));
}
export function legendasDinamicas(el, pal) {
  const blocos = blocosDe(pal);
  let atual = null;
  return t => {
    const b = blocos.find(b => t >= b.inicio - 0.05 && t < b.fim) || null;
    if (b !== atual) {
      atual = b;
      el.innerHTML = b ? b.palavras.map(p => `<span class="${CHAVE.test(p.texto) ? 'k' : ''}">${p.texto}</span>`).join(' ') : '';
    }
    if (!b) { el.style.opacity = 0; return; }
    const k = Math.min(1, (t - b.inicio + 0.05) / 0.16), e = 1 - Math.pow(1 - k, 3);
    el.style.opacity = Math.min(1, k * 1.5);
    el.style.transform = `translateX(-50%) translateY(${(1 - e) * 26}px) scale(${0.92 + 0.08 * e})`;
    el.querySelectorAll('span').forEach((s, i) => {
      const p = b.palavras[i], on = t >= p.inicio - 0.02;
      s.classList.toggle('on', on);
      const kk = Math.min(1, Math.max(0, (t - p.inicio + 0.02) / 0.12));
      s.style.transform = on ? `translateY(${(-8 * Math.sin(kk * Math.PI)).toFixed(1)}px) scale(${(1 + .1 * Math.sin(kk * Math.PI)).toFixed(3)})` : '';
    });
  };
}
