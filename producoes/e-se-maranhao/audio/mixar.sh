#!/bin/bash
# Mixagem final: narração original (apenas ganho linear), música com ducking, efeitos. Limitador de pico.
set -e
cd "$(dirname "$0")"
GV=${GV:-6.4}; VM=${VM:-0.42}; VS=${VS:-0.55}
ffmpeg -y -loglevel error -i narracao_original.mp3 -i musica.wav -i sfx.wav -filter_complex \
"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=${GV}dB,apad=whole_dur=95.2,asplit=2[voz][sc];\
[1:a]aresample=48000,volume=${VM}[mus];[mus][sc]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=450:makeup=1[musd];\
[2:a]aresample=48000,volume=${VS}[fx];\
[voz][musd][fx]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.82:level=false:attack=3:release=60[out]" \
-map "[out]" -t 95.2 -c:a pcm_s16le mix.wav
ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E " I:|Peak:"
