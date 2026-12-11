#!/bin/bash
# OPCIONAL e pesado (~2 GB com PyTorch CPU). Use só quando precisar transcrever/alinhar uma narração
# fornecida pelo usuário (tempos por palavra para legendas e lip-sync).
# Modelos baixados de openaipublic.azureedge.net (liberado na rede do ambiente).
set -euo pipefail
python3 -m pip install --quiet --index-url https://download.pytorch.org/whl/cpu torch 2>/dev/null \
  || python3 -m pip install --quiet torch
python3 -m pip install --quiet openai-whisper
echo "✔ whisper instalado. Ex.: python3 lib/transcrever.py narracao.mp3 -o producoes/x/audio/narracao"
