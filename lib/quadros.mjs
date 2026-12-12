#!/usr/bin/env node
/**
 * Inspeção rápida de uma página de cena (contrato de lib/capture.mjs): captura quadros em instantes
 * escolhidos e/ou executa medições dentro da página.
 *
 * Uso:
 *   node lib/quadros.mjs <pagina.html> --t 0.5,1.2,3 [-o pasta] [--escala 0.5]
 *   node lib/quadros.mjs <pagina.html> --t 1,2 --medir "window.__cena.medir?.(t)"
 *   node lib/quadros.mjs <pagina.html> --validar          # roda window.__cena.validar() se existir
 *
 * --t        instantes em segundos (vírgulas). Gera <pasta>/t<tempo>.png
 * --medir    expressão JS avaliada em cada instante, depois do seek (variável `t` disponível); imprime JSON
 * --validar  chama window.__cena.validar() (ex.: lib/web/locomocao.js + lib/web/escala.js) e sai com
 *            código 1 se o relatório tiver erros
 * --sem-png  não salva imagens (só medições)
 */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';

const a = process.argv.slice(2);
const o = { escala: 1, out: 'quadros', t: [] };
for (let i = 0; i < a.length; i++) {
  const k = a[i], v = () => a[++i];
  if (k === '--t') o.t = v().split(',').map(Number);
  else if (k === '-o') o.out = v();
  else if (k === '--escala') o.escala = +v();
  else if (k === '--medir') o.medir = v();
  else if (k === '--validar') o.validar = true;
  else if (k === '--sem-png') o.semPng = true;
  else if (!o.page) o.page = k;
}
if (!o.page) { console.error('uso: node lib/quadros.mjs pagina.html --t 1,2,3 [-o pasta]'); process.exit(1); }

const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const srv = http.createServer((req, res) => {
  const p = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': tipos[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const rel = path.relative(RAIZ, path.resolve(o.page)).split(path.sep).join('/');
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--no-sandbox', '--font-render-hinting=none'] });
const page = await browser.newPage({ deviceScaleFactor: o.escala });
let erros = 0;
page.on('pageerror', e => { erros++; console.error('[página] erro:', e.message); });
page.on('console', m => { if (m.type() === 'error') { erros++; console.error('[página]', m.text()); } else if (m.type() === 'warning') console.warn('[página]', m.text()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/${rel}`);
await page.waitForFunction(() => window.__cena && window.__pronto === true, null, { timeout: 60000 });
const cena = await page.evaluate(() => ({ width: __cena.width, height: __cena.height }));
await page.setViewportSize(cena);
if (!o.semPng && o.t.length) fs.mkdirSync(o.out, { recursive: true });
let falhou = false;
if (o.validar) {
  const rel = await page.evaluate(async () => (window.__cena.validar ? await window.__cena.validar() : null));
  if (!rel) console.log('a página não expõe __cena.validar()');
  else {
    console.log(JSON.stringify(rel, null, 1));
    if (rel.erros?.length) falhou = true;
  }
}
for (const t of o.t) {
  await page.evaluate(t => __cena.seek(t), t);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (o.medir) console.log(`t=${t}`, JSON.stringify(await page.evaluate(new Function('t', `return (${o.medir})`), t)));
  if (!o.semPng) { const arq = path.join(o.out, `t${t.toFixed(2)}.png`); await page.screenshot({ path: arq }); console.log(arq); }
}
await browser.close(); srv.close();
if (erros) console.error(`${erros} erro(s) na página`);
process.exit(falhou || erros ? 1 : 0);
