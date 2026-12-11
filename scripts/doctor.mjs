#!/usr/bin/env node
// Diagnóstico do estúdio: confirma que cada ferramenta está instalada e funcional.
// Uso: npm run doctor   (inclui teste real do Chromium/WebGL)
import { execSync } from 'node:child_process';
import fs from 'node:fs';
process.chdir(new URL('..', import.meta.url).pathname);
let falhou = false;
const ok = (m) => console.log('  ✔ ' + m);
const ruim = (m) => { console.log('  ✖ ' + m); falhou = true; };
const sh = (c) => execSync(c, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();

console.log('Estúdio de animação — diagnóstico');
for (const p of ['remotion', '@remotion/cli', '@remotion/renderer', 'gsap', 'pixi.js', 'paper', 'three', 'playwright', 'react']) {
  try { ok(`${p} ${JSON.parse(fs.readFileSync(`node_modules/${p}/package.json`)).version}`); } catch { ruim(`${p} ausente (rode: npm install)`); }
}
const chromium = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium';
const shell = process.env.REMOTION_BROWSER ||
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
fs.existsSync(chromium) ? ok(`Chromium (Playwright): ${chromium}`) : ruim(`Chromium não encontrado em ${chromium}`);
fs.existsSync(shell) ? ok(`Chrome headless shell (Remotion): ${shell}`) : ruim(`headless shell não encontrado em ${shell}`);
try { ok(sh('ffmpeg -version').split('\n')[0]); } catch { ruim('ffmpeg ausente'); }
try {
  ok('Python: ' + sh(`python3 -c "import edge_tts, cairo, PIL, numpy; print('edge-tts', 'pycairo', cairo.version, 'pillow', PIL.__version__, 'numpy', numpy.__version__)"`));
} catch { ruim('pacotes Python ausentes (rode: python3 -m pip install -r requirements.txt)'); }
try { sh('python3 -c "import whisper"'); ok('whisper (opcional) instalado'); }
catch { console.log('  · whisper (opcional) não instalado — bash scripts/instalar-whisper.sh'); }
const fontes = sh('fc-list : family').split('\n');
for (const f of ['Inter', 'Noto Color Emoji', 'DejaVu Sans']) {
  fontes.some((l) => l.includes(f)) ? ok(`fonte ${f}`) : console.log(`  · fonte ${f} ausente`);
}
if (process.argv.includes('--render')) {
  try {
    const { chromium: c } = await import('playwright');
    const b = await c.launch({ executablePath: chromium });
    const p = await b.newPage();
    const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    ok(`Playwright abre o Chromium ${gl ? '(WebGL2 disponível)' : '(SEM WebGL2)'}`);
    await b.close();
  } catch (e) { ruim('Playwright falhou: ' + e.message); }
}
process.exit(falhou ? 1 : 0);
