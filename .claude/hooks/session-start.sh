#!/bin/bash
# Restaura o estúdio de animação em cada nova sessão do Claude Code na web.
# Idempotente: só reinstala quando package.json / package-lock.json / requirements.txt mudarem.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}"

# --- Navegador: usar o Chromium pré-instalado do container (nunca baixar outro) ---
CHROMIUM_PATH=/opt/pw-browsers/chromium
REMOTION_BROWSER=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | sort -V | tail -1 || true)

# --- Ferramentas de sistema (apenas se faltarem) ---
if ! command -v ffmpeg >/dev/null; then
  apt-get update -qq && apt-get install -y -qq ffmpeg
fi

# --- Node (npm) ---
hashes=node_modules/.session-start.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  rm -f "$hashes"
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-audit --no-fund
  sha256sum .claude/hooks/session-start.sh package.json package-lock.json > "$hashes" || rm -f "$hashes"
fi

# --- Python (pip no Python do sistema) ---
pyhashes="$(python3 -I -c 'import sysconfig; print(sysconfig.get_path("purelib"))')/.studio-session-start.sha256"
if ! sha256sum --check --status "$pyhashes" 2>/dev/null; then
  rm -f "$pyhashes"
  python3 -m pip install --quiet --root-user-action=ignore -r requirements.txt
  sha256sum requirements.txt > "$pyhashes" || rm -f "$pyhashes"
fi

# --- Variáveis da sessão ---
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  {
    echo "export CHROMIUM_PATH=$CHROMIUM_PATH"
    if [ -n "$REMOTION_BROWSER" ]; then echo "export REMOTION_BROWSER=$REMOTION_BROWSER"; fi
    echo "export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers"
    echo "export PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1"
  } >> "$CLAUDE_ENV_FILE"
fi

echo "Estúdio de animação pronto: $(node -p "['remotion','gsap','pixi.js','paper','three','playwright'].map(p=>p+' '+require('./node_modules/'+p+'/package.json').version).join(' · ')")"
