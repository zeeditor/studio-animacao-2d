#!/bin/bash
# Cria a estrutura de uma nova produção.
# Uso: npm run nova -- <slug> [--skill nome-da-skill] [--motor web|remotion]
set -euo pipefail
slug="${1:?uso: npm run nova -- <slug> [--skill nome] [--motor web|remotion]}"; shift
skill="(indicar)"; motor="web"
while [ $# -gt 0 ]; do case "$1" in --skill) skill="$2"; shift 2;; --motor) motor="$2"; shift 2;; *) shift;; esac; done
d="producoes/$slug"
[ -e "$d" ] && { echo "já existe: $d"; exit 1; }
mkdir -p "$d"/{roteiro,audio,assets,cenas,saida}
cat > "$d/PRODUCAO.md" <<MD
# $slug

- **Skill:** $skill
- **Motor principal:** $motor (justificar a escolha abaixo)
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz (salvo instrução da skill/usuário)
- **Status:** planejamento

## Decisões técnicas
-

## Plano de cenas (beat → tempo → ação → técnica)
| # | início | fim | narração | ação visual | técnica |
|---|--------|-----|----------|-------------|---------|

## Revisões
-
MD
touch "$d/roteiro/roteiro.txt"
echo "✔ $d criado (skill: $skill, motor: $motor)"
