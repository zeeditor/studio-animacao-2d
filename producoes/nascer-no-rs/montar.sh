#!/usr/bin/env bash
# Gera áudio, legendas e vídeo final. Requer: node, ffmpeg, python3 com numpy e scipy.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p out/p
[ -d node_modules ] || npm install
python3 src/legendas.py >/dev/null
python3 audio/som.py
for i in 0 1 2 3; do node src/render.js video $((i*929)) $((i*929+929)) out/p/$i.mp4 & done; wait
for i in 0 1 2 3; do echo "file '$PWD/out/p/$i.mp4'"; done > out/p/l.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/p/l.txt -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -t 123.873 -movflags +faststart out/final.mp4
python3 ../../lib/qa.py out/final.mp4 --duracao 123.87 --folha
