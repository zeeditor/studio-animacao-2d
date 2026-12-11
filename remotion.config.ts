// Configuração do Remotion para o container do Claude Code Web.
// O Chromium já vem instalado em /opt/pw-browsers (Playwright); não baixar outro navegador.
import { Config } from '@remotion/cli/config';

const headlessShell =
  process.env.REMOTION_BROWSER ??
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

Config.setEntryPoint('src/remotion/index.ts');
Config.setBrowserExecutable(headlessShell);
Config.setChromeMode('headless-shell');
Config.setVideoImageFormat('png');      // sem perdas entre quadros (vetores nítidos)
Config.setPixelFormat('yuv420p');       // compatível com todas as plataformas
Config.setCodec('h264');
Config.setCrf(16);
Config.setOverwriteOutput(true);
