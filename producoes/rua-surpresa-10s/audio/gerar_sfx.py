#!/usr/bin/env python3
"""Efeitos sonoros originais sintetizados (sem bancos de som de terceiros):
passos de tênis na calçada sincronizados com os pousos dos pés, ambiente de rua (pássaros, vento, trânsito distante),
brilho mágico do objeto misterioso e o 'whoosh' da surpresa. Saída: sfx.wav (10 s, estéreo, 48 kHz)."""
import os, subprocess
import numpy as np
SR, DUR = 48000, 10.0
N = int(SR * DUR)
rng = np.random.default_rng(42)
L = np.zeros(N); R = np.zeros(N)
t = np.arange(N) / SR

def add(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR); j = min(N, i + len(sig)); s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2); R[i:j] += s * np.sqrt((1 + pan) / 2)

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

def passo(forte=1.0):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    calc = bandnoise(n, 250, 3200) * np.exp(-tt / 0.018) * 0.9           # calcanhar (borracha no concreto)
    baque = np.sin(2 * np.pi * (95 + rng.uniform(-10, 10)) * tt) * np.exp(-tt / 0.03) * 0.8
    ponta = np.zeros(n); k = int(0.075 * SR); m = n - k
    ponta[k:] = bandnoise(m, 400, 4500) * np.exp(-np.arange(m) / SR / 0.012) * 0.45   # ponta do pé encostando
    raspa = bandnoise(n, 1500, 7000) * np.exp(-tt / 0.05) * 0.05
    return (calc + baque + ponta + raspa) * forte

# pousos dos pés (mesmos parâmetros de cenas/animacao.js: TS=0.55, primeiro pouso 0.12 s; passo final 3.32 s)
TS = 0.55
pousos = [0.12 + k * TS for k in range(6)] + [3.32]
for i, tp in enumerate(pousos):
    forte = 0.62 if i == len(pousos) - 1 else rng.uniform(0.85, 1.0)
    add(passo(forte), tp - 0.005, pan=-0.05 + 0.03 * i, gain=0.36)
# micro-arrasto do tênis ao parar
add(bandnoise(int(0.12 * SR), 900, 5000) * np.hanning(int(0.12 * SR)) * 0.12, 3.42, 0.0)

# ambiente: vento suave + trânsito distante + pássaros
vento = bandnoise(N, 200, 1400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t + 1.3)) * 0.035
transito = bandnoise(N, 40, 260) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * t)) * 0.06
L += vento * 0.9 + transito; R += vento * 1.1 + transito * 0.9
def passaro(f0):
    n = int(rng.uniform(0.07, 0.14) * SR); tt = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.sin(2 * np.pi * rng.uniform(18, 30) * tt)) * (1 + 0.3 * tt / tt[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n)
for at in [0.4, 0.55, 1.9, 2.05, 2.2, 4.6, 6.1, 6.25, 8.3, 8.45, 9.4]:
    add(passaro(rng.uniform(2600, 4200)), at, pan=rng.uniform(-0.8, 0.8), gain=rng.uniform(0.025, 0.045))

# brilho mágico (aparece em ~2.6 s, à direita) — arpejo cristalino + cintilação contínua discreta
notas = [1046.5, 1318.5, 1568.0, 1975.5, 2093.0, 2637.0]
def sino(f, d=0.9):
    n = int(d * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2.01 * f * tt)) * np.exp(-tt / 0.28) * np.minimum(1, tt / 0.004)
for i, f in enumerate(notas):
    add(sino(f), 2.58 + i * 0.055, pan=0.55, gain=0.05)
for at in np.arange(3.2, 9.9, 0.37):
    add(sino(rng.choice(notas) * 2, 0.5), at + rng.uniform(-0.08, 0.08), pan=0.6, gain=0.012)
zumbido = np.sin(2 * np.pi * 220 * t) * 0.5 + np.sin(2 * np.pi * 330.5 * t) * 0.3
zum = zumbido * np.clip((t - 2.6) / 0.6, 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.03 * t)) * 0.008
R += zum; L += zum * 0.5
# arbusto mexendo (2.55–3.2)
n = int(0.65 * SR); add(bandnoise(n, 1200, 6500) * np.hanning(n) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 6 * np.arange(n) / SR))), 2.55, 0.5, 0.05)

# surpresa: whoosh ascendente + "pop" (3.50–3.62)
n = int(0.22 * SR); tt = np.arange(n) / SR; wh = np.zeros(n); src = rng.standard_normal(n)
fc = 400 + 3000 * (tt / tt[-1]) ** 1.5
y = 0.0; a = 0.0
for i in range(n):          # passa-banda variável simples
    w = 2 * np.pi * fc[i] / SR; a += w * (src[i] - a) * 0.5; wh[i] = a
wh = wh / np.abs(wh).max() * np.sin(np.pi * tt / tt[-1]) ** 2
add(wh, 3.40, 0.0, 0.10)
n = int(0.09 * SR); tt = np.arange(n) / SR
add(np.sin(2 * np.pi * (500 + 900 * tt / tt[-1]) * tt) * np.exp(-tt / 0.025), 3.54, 0.0, 0.07)

mix = np.stack([L, R], 1)
mix *= 0.5 / np.abs(mix).max()
pcm = (mix * 32767).astype('<i2').tobytes()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sfx.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', out], input=pcm, check=True)
print('✔', out)
