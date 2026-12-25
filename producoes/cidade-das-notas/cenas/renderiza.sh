#!/bin/bash
# bash renderiza.sh <pasta de segmentos> — 12 trechos, 4 processos em paralelo
P=$1; seq 0 251 3023 | while read a; do b=$((a+251)); [ $b -gt 3024 ] && b=3024; echo $a $b; done | xargs -P 4 -n 2 bash -c 'node render.js $0 $1 '"$P"'/$(printf %04d $0) || exit 255'
