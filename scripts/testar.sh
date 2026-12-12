#!/bin/bash
# Teste de fumaça: renderiza um trecho curto de cada template e valida com o QA.
set -euo pipefail
cd "$(dirname "$0")/.."
out=out/teste; mkdir -p "$out"
node scripts/doctor.mjs --render
node scripts/testar-modulos.mjs
for t in gsap-svg pixi paper three; do
  node lib/capture.mjs "templates/$t/index.html" -o "$out/$t.mp4" --preview --to 1 --workers 1 | tail -1
  python3 lib/qa.py "$out/$t.mp4" --esperado 540x960@30 | tail -1
done
npx remotion render Exemplo "$out/remotion.mp4" --frames=0-29 --log=error
python3 lib/qa.py "$out/remotion.mp4" | tail -1
echo "✔ todos os motores renderizaram"
