#!/usr/bin/env python3
"""
Mixagem final de áudio: narração + música/efeitos opcionais, com ducking da música sob a voz
e normalização de loudness (padrão -14 LUFS, 48 kHz, AAC-ready).

Uso:
  python3 lib/mix.py --voz narracao.mp3 [--musica trilha.mp3 --vol-musica 0.25]
                     [--sfx "porta.wav@3.2" --sfx "pop.wav@5.0:0.8"] [--lufs -14] -o mix.wav
Depois: node lib/capture.mjs cena.html --audio mix.wav   (ou <Audio src=...> no Remotion)
Use apenas músicas/efeitos originais, licenciados ou fornecidos pelo usuário.
"""
import argparse, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("--voz", required=True)
ap.add_argument("--musica")
ap.add_argument("--vol-musica", type=float, default=0.25)
ap.add_argument("--sfx", action="append", default=[], help="arquivo@segundos[:volume]")
ap.add_argument("--lufs", type=float, default=-14)
ap.add_argument("-o", "--out", required=True)
a = ap.parse_args()

ins, filtros, rot = ["-i", a.voz], ["[0:a]aresample=48000,aformat=channel_layouts=stereo,asplit=2[voz][vozsc]"], ["[voz]"]
idx = 1
if a.musica:
    ins += ["-stream_loop", "-1", "-i", a.musica]
    filtros.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={a.vol_musica}[mus]")
    filtros.append("[mus][vozsc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[musd]")
    rot.append("[musd]"); idx += 1
else:
    filtros[0] = "[0:a]aresample=48000,aformat=channel_layouts=stereo[voz]"
for s in a.sfx:
    arq, _, resto = s.partition("@")
    t, _, vol = resto.partition(":")
    ins += ["-i", arq]
    ms = int(float(t) * 1000)
    filtros.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={vol or 1},adelay={ms}|{ms}[s{idx}]")
    rot.append(f"[s{idx}]"); idx += 1
filtros.append(f"{''.join(rot)}amix=inputs={len(rot)}:duration=first:normalize=0,loudnorm=I={a.lufs}:TP=-1.5:LRA=11,aresample=48000[out]")
cmd = ["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(filtros), "-map", "[out]", a.out]
sys.exit(subprocess.call(cmd))
