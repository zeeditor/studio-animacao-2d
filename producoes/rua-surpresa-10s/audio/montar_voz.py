#!/usr/bin/env python3
"""Gera a fala frase a frase (edge-tts), apara silêncios, posiciona na linha do tempo de 10 s
e grava voz.wav + palavras.json + legendas.json com tempos absolutos do vídeo."""
import asyncio, json, os, subprocess, sys
import numpy as np
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
sys.path.insert(0, os.path.join(RAIZ, 'lib'))
from tts import sintetizar, _anexar_pontuacao, agrupar, srt

AQUI = os.path.dirname(os.path.abspath(__file__))
SR = 48000
FRASES = ["Pera aí!", "Você também viu aquilo?", "Eu nunca imaginei encontrar algo assim por aqui!"]
INICIO = 5.05         # início da fala no vídeo (s)
RESPIRO = [0.24, 0.20]  # pausa entre frases
VOZ, TAXA, TOM = "pt-BR-AntonioNeural", "+18%", "+10Hz"

def decodificar(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

faixa = np.zeros(int(SR * 10.0), np.float32)
palavras_abs, t = [], INICIO
for i, fr in enumerate(FRASES):
    pref = os.path.join(AQUI, f"tmp_frase{i}")
    pal = _anexar_pontuacao(asyncio.run(sintetizar(fr, VOZ, TAXA, TOM, pref)), fr)
    sig = decodificar(pref + ".mp3")
    a = max(0, int((pal[0]["inicio"] - 0.04) * SR)); b = min(len(sig), int((pal[-1]["fim"] + 0.12) * SR))
    trecho = sig[a:b]
    trecho[:240] *= np.linspace(0, 1, 240); trecho[-480:] *= np.linspace(1, 0, 480)
    off = t - a / SR
    for p in pal:
        palavras_abs.append({"inicio": round(p["inicio"] + off, 3), "fim": round(p["fim"] + off, 3), "texto": p["texto"]})
    s = int(t * SR); assert s + len(trecho) <= len(faixa), "fala longa demais"; faixa[s:s + len(trecho)] += trecho
    t += len(trecho) / SR + (RESPIRO[i] if i < len(RESPIRO) else 0)
    os.remove(pref + ".mp3")
print(f"fala: {INICIO:.2f}s → {palavras_abs[-1]['fim']:.2f}s")
assert palavras_abs[-1]["fim"] < 9.85, "fala ultrapassa o limite"
pk = np.abs(faixa).max(); faixa *= 0.89 / pk
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-c:a", "pcm_s16le", os.path.join(AQUI, "voz.wav")], input=faixa.tobytes(), check=True)
json.dump(palavras_abs, open(os.path.join(AQUI, "voz.palavras.json"), "w"), ensure_ascii=False, indent=1)
blocos = agrupar(palavras_abs, max_chars=30, max_palavras=5)
for b in blocos: b["fim"] = min(b["fim"], 9.97)
json.dump(blocos, open(os.path.join(AQUI, "voz.legendas.json"), "w"), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, "voz.srt"), "w").write(srt(blocos))
# envelope de energia por quadro (30 fps) para a abertura da boca
env = [float(np.sqrt(np.mean(faixa[int(f/30*SR):int((f+1)/30*SR)]**2))) for f in range(300)]
m = max(env); json.dump([round(e / m, 3) for e in env], open(os.path.join(AQUI, "voz.envelope.json"), "w"))
for b in blocos: print(f"  {b['inicio']:.2f}-{b['fim']:.2f} {b['texto']}")
