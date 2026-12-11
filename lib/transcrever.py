#!/usr/bin/env python3
"""
Transcreve uma narração FORNECIDA (com tempos por palavra) e gera os mesmos arquivos de lib/tts.py
(.palavras.json, .legendas.json, .srt). Requer scripts/instalar-whisper.sh.
Uso: python3 lib/transcrever.py narracao.mp3 -o prefixo [--modelo small] [--texto roteiro.txt]
Se o roteiro original for passado em --texto, ele é usado como prompt para corrigir grafias.
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from tts import salvar_legendas

ap = argparse.ArgumentParser()
ap.add_argument("audio"); ap.add_argument("-o", "--out", required=True)
ap.add_argument("--modelo", default="small"); ap.add_argument("--texto")
ap.add_argument("--max-chars", type=int, default=32); ap.add_argument("--max-palavras", type=int, default=6)
a = ap.parse_args()
os.environ.setdefault("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")
import whisper
m = whisper.load_model(a.modelo)
prompt = open(a.texto).read() if a.texto else None
r = m.transcribe(a.audio, language="pt", word_timestamps=True, initial_prompt=prompt)
palavras = [{"inicio": round(w["start"], 3), "fim": round(w["end"], 3), "texto": w["word"].strip()}
            for s in r["segments"] for w in s.get("words", [])]
salvar_legendas(palavras, a.out, a.max_chars, a.max_palavras)
print(f"✔ {len(palavras)} palavras → {a.out}.legendas.json / .srt")
