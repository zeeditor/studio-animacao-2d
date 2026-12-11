#!/usr/bin/env node
/**
 * Captura determinística de páginas HTML animadas (GSAP / PixiJS / Paper.js / Three.js / SVG / Canvas)
 * quadro a quadro com Playwright + Chromium, enviando os quadros direto para o FFmpeg.
 *
 * Contrato da página (ver templates/):
 *   window.__cena = { width, height, fps, duration, seek(tSegundos) => void|Promise }
 *   window.__pronto = true  (quando assets/fontes estiverem carregados)
 *
 * Uso:
 *   node lib/capture.mjs <pagina.html> -o saida.mp4 [--workers 4] [--from 0] [--to 5]
 *                        [--audio narracao.mp3] [--frames pasta/] [--scale 1] [--crf 16] [--preview]
 *
 * --preview  : metade da resolução, crf 28, rápido (para prévias de aprovação)
 * --frames   : salva também PNGs (útil para inspeção quadro a quadro)
 * --from/--to: renderiza só um trecho (segundos) — para corrigir cenas isoladas
 */
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';

function args() {
  const a = process.argv.slice(2);
  const o = { workers: Math.max(1, Math.min(4, os.cpus().length - 1)), scale: 1, crf: 16 };
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    const v = () => a[++i];
    if (k === '-o' || k === '--out') o.out = v();
    else if (k === '--workers') o.workers = +v();
    else if (k === '--from') o.from = +v();
    else if (k === '--to') o.to = +v();
    else if (k === '--audio') o.audio = v();
    else if (k === '--frames') o.frames = v();
    else if (k === '--scale') o.scale = +v();
    else if (k === '--crf') o.crf = +v();
    else if (k === '--preview') { o.scale = 0.5; o.crf = 28; o.preview = true; }
    else if (!o.page) o.page = k;
  }
  if (!o.page) { console.error('uso: node lib/capture.mjs pagina.html -o saida.mp4'); process.exit(1); }
  o.out ||= o.page.replace(/\.html?$/, '') + (o.preview ? '.preview.mp4' : '.mp4');
  return o;
}

/** Servidor estático na raiz do repositório: páginas importam /node_modules/... e /lib/... */
function servidor() {
  const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
  const srv = http.createServer((req, res) => {
    const p = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

function ffmpegSegmento(arquivo, fps, crf) {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-r', String(fps), arquivo],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, err) => ff.on('close', c => c === 0 ? ok() : err(new Error('ffmpeg saiu com ' + c))));
  return { ff, fim };
}

async function abrir(browser, url, scale) {
  const page = await browser.newPage({ deviceScaleFactor: scale });
  page.on('pageerror', e => console.error('[página] erro:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('[página]', m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__cena && window.__pronto === true, null, { timeout: 60000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const cena = await page.evaluate(() => ({ width: __cena.width, height: __cena.height, fps: __cena.fps, duration: __cena.duration }));
  await page.setViewportSize({ width: cena.width, height: cena.height });
  return { page, cena };
}

async function worker(browser, url, o, ini, fim, arquivo, fps) {
  const { page } = await abrir(browser, url, o.scale);
  const { ff, fim: done } = ffmpegSegmento(arquivo, fps, o.crf);
  for (let f = ini; f < fim; f++) {
    await page.evaluate(t => __cena.seek(t), f / fps);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const png = await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
    if (o.frames) fs.writeFileSync(path.join(o.frames, `f${String(f).padStart(6, '0')}.png`), png);
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 30 === 0) process.stdout.write(`  quadro ${f}\r`);
  }
  ff.stdin.end();
  await done;
  await page.close();
}

async function main() {
  const o = args();
  const srv = await servidor();
  const rel = path.relative(RAIZ, path.resolve(o.page)).split(path.sep).join('/');
  const url = `http://127.0.0.1:${srv.address().port}/${rel}`;
  const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--no-sandbox', '--font-render-hinting=none', '--disable-lcd-text'] });
  const { page, cena } = await abrir(browser, url, o.scale);
  await page.close();
  const fps = cena.fps;
  const f0 = Math.round((o.from ?? 0) * fps);
  const f1 = Math.round((o.to ?? cena.duration) * fps);
  if (o.frames) fs.mkdirSync(o.frames, { recursive: true });
  const n = Math.max(1, Math.min(o.workers, Math.ceil((f1 - f0) / fps)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
  console.log(`▶ ${rel}: ${cena.width}x${cena.height}@${fps} (escala ${o.scale}), quadros ${f0}–${f1}, ${n} worker(s)`);
  const t = Date.now();
  const passo = Math.ceil((f1 - f0) / n);
  const segs = [];
  await Promise.all(Array.from({ length: n }, (_, i) => {
    const a = f0 + i * passo, b = Math.min(f1, a + passo);
    const arq = path.join(tmp, `seg${i}.mp4`); segs.push(arq);
    return a < b ? worker(browser, url, o, a, b, arq, fps) : null;
  }));
  await browser.close(); srv.close();
  const lista = path.join(tmp, 'lista.txt');
  fs.writeFileSync(lista, segs.filter(fs.existsSync).map(s => `file '${s}'`).join('\n'));
  fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true });
  const mux = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista];
  if (o.audio) mux.push('-ss', String(o.from ?? 0), '-i', o.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
  mux.push('-c:v', 'copy', '-movflags', '+faststart', o.out);
  await new Promise((ok, err) => spawn('ffmpeg', mux, { stdio: 'inherit' }).on('close', c => c === 0 ? ok() : err(new Error('mux falhou'))));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`✔ ${o.out} em ${((Date.now() - t) / 1000).toFixed(1)} s`);
}

main().catch(e => { console.error(e); process.exit(1); });
