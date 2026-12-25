#!/bin/bash
# bash junta.sh <pasta de segmentos> — une trechos e áudio masterizado em ../saida
cd "$(dirname "$0")"; P=$1
for n in legenda:cidade-das-notas limpo:cidade-das-notas_sem-legenda; do k=${n%%:*}; o=${n##*:}
 ls $P/*_$k.mp4 | sort | sed "s/.*/file '&'/" > $P/$k.txt
 ffmpeg -y -v error -f concat -safe 0 -i $P/$k.txt -i ../saida/mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -t 100.8 -movflags +faststart ../saida/$o.mp4
done
