#!/usr/bin/env python3
"""Trilha musical original e efeitos sonoros sintetizados (numpy), sincronizados com a decupagem.
Saída: audio/musica.wav e audio/sfx.wav (48 kHz, estéreo, duração total do vídeo)."""
import numpy as np, wave, os
SR = 48000
DUR = 95.2
N = int(DUR * SR)
D = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)

def env(n, a=0.005, d=0.1, s=0.6, r=0.1, dur=None):
    a_, d_, r_ = int(a * SR), int(d * SR), int(r * SR)
    e = np.ones(n) * s
    e[:a_] = np.linspace(0, 1, a_) if a_ else 1
    if d_: e[a_:a_ + d_] = np.linspace(1, s, len(e[a_:a_ + d_]))
    if r_: e[-r_:] *= np.linspace(1, 0, len(e[-r_:]))
    return e
def dec(n, tau):  return np.exp(-np.arange(n) / (tau * SR))
def t_(n): return np.arange(n) / SR
def lp(x, fc):   # passa-baixas de 1 polo
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); z = 0.0
    b = 1 - a
    for i in range(len(x)): z = b * x[i] + a * z; y[i] = z
    return y
def lpf(x, fc):  # passa-baixas rápido via FFT (suave)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def hpf(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1)) ** 4); return np.fft.irfft(X, len(x))
def bpf(x, lo, hi): return hpf(lpf(x, hi), lo)
def nota(n): return 440 * 2 ** ((n - 69) / 12)
NT = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def m(nome, oit): return 12 * (oit + 1) + NT[nome]

# ------------------------------------------------------------ instrumentos
def pluck(f, dur, brilho=0.5):
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = (1 - brilho * 0.5) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + brilho * 0.25 * (buf[i % p] - buf[(i + 1) % p]) * 0 + 0.002 * 0
    return out * 0.6
def ks(f, dur, decay=0.996):
    n = int(dur * SR); p = max(2, int(round(SR / f))); buf = rng.uniform(-1, 1, p); out = np.zeros(n); idx = 0
    for i in range(n):
        v = buf[idx]; nxt = buf[(idx + 1) % p]; buf[idx] = decay * 0.5 * (v + nxt); out[i] = v; idx = (idx + 1) % p
    return out * 0.5
def marimba(f, dur):
    n = int(dur * SR); tt = t_(n)
    return (np.sin(2 * np.pi * f * tt) * dec(n, 0.35) + 0.35 * np.sin(2 * np.pi * f * 4 * tt) * dec(n, 0.06) + 0.15 * np.sin(2 * np.pi * f * 10 * tt) * dec(n, 0.02)) * env(n, 0.002, 0, 1, 0.02)
def piano(f, dur):
    n = int(dur * SR); tt = t_(n); s = np.zeros(n)
    for k, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.12), (5, 0.06)]: s += a * np.sin(2 * np.pi * f * k * tt * (1 + 0.0004 * k)) * dec(n, 1.2 / k)
    return s * env(n, 0.003, 0, 1, 0.05) * 0.5
def pad(f, dur, brilho=1800):
    n = int(dur * SR); tt = t_(n); s = np.zeros(n)
    for dt in (-0.12, 0, 0.11):
        ph = (f * (1 + dt / 100) * tt) % 1; s += 2 * ph - 1
    s = lpf(s, brilho) / 3
    return s * env(n, min(0.6, dur * 0.3), 0, 1, min(0.6, dur * 0.3))
def baixo(f, dur):
    n = int(dur * SR); tt = t_(n); s = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)
    return np.tanh(1.5 * s) * env(n, 0.005, 0.1, 0.7, 0.06) * 0.6
def orgao(freqs, dur):
    n = int(dur * SR); tt = t_(n); s = np.zeros(n)
    for f in freqs:
        for k, a in [(1, 1), (2, 0.6), (3, 0.3), (4, 0.2)]: s += a * np.sin(2 * np.pi * f * k * tt)
    return s / len(freqs) * env(n, 0.004, 0.03, 0.5, 0.03) * 0.35
def bumbo(dur=0.4, f0=110, f1=42):
    n = int(dur * SR); tt = t_(n); fr = f1 + (f0 - f1) * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * dec(n, 0.14)
def caixa(dur=0.25):
    n = int(dur * SR); return (bpf(rng.uniform(-1, 1, n), 800, 7000) * dec(n, 0.06) + 0.4 * np.sin(2 * np.pi * 190 * t_(n)) * dec(n, 0.05)) * 0.8
def chimbal(dur=0.06, op=False):
    n = int((0.25 if op else dur) * SR); return hpf(rng.uniform(-1, 1, n), 7000) * dec(n, 0.08 if op else 0.015) * 0.5
def madeira(f=1800, dur=0.05):
    n = int(dur * SR); return bpf(rng.uniform(-1, 1, n), f * 0.8, f * 1.4) * dec(n, 0.008) * 1.4 + np.sin(2 * np.pi * f * t_(n)) * dec(n, 0.01) * 0.4
def zabumba(dur=0.5): return bumbo(dur, 150, 60) * 1.1 + 0.2 * bpf(rng.uniform(-1, 1, int(dur * SR)), 100, 600) * dec(int(dur * SR), 0.05)
def tambor(f=180, dur=0.4):
    n = int(dur * SR); tt = t_(n); return (np.sin(2 * np.pi * f * tt * (1 + 0.5 * np.exp(-tt * 40))) * dec(n, 0.12) + 0.3 * bpf(rng.uniform(-1, 1, n), 200, 2000) * dec(n, 0.03))
def cravo(f, dur): return ks(f, dur, 0.993) * 0.9 + ks(f * 2, dur, 0.99) * 0.3

# ------------------------------------------------------------ mixagem
musica = np.zeros((2, N)); sfx = np.zeros((2, N))
def put(buf, x, t, vol=1.0, pan=0.0):
    i = int(t * SR);
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + len(x)] += x * vol * l * 1.41; buf[1, i:i + len(x)] += x * vol * r * 1.41
def secao(t0, t1, fade=0.4):
    """envelope de seção para crossfades"""
    e = np.zeros(N); i0, i1 = int(t0 * SR), int(t1 * SR); e[i0:i1] = 1
    fa = int(fade * SR)
    e[i0:i0 + fa] = np.linspace(0, 1, fa); e[max(i0, i1 - fa):i1] = np.linspace(1, 0, len(e[max(i0, i1 - fa):i1]))
    return e

def acordes(prog_, t0, t1, bpm, f_inst, vol=0.3, oit=4, padrao=(0, 1, 2, 1), sub=4, pan=0.0):
    """arpejo: prog_ = lista de (raiz, tipo) por compasso (4 tempos)"""
    beat = 60 / bpm; step = beat / (sub / 1) * (4 / sub) if False else beat * 4 / (sub * 2)
    t = t0; c = 0
    while t < t1:
        raiz, tipo = prog_[c % len(prog_)]
        tri = [0, 4, 7, 12] if tipo == 'M' else [0, 3, 7, 12]
        for k in range(sub * 2):
            tt = t + k * step
            if tt >= t1: break
            n = m(raiz, oit) + tri[padrao[k % len(padrao)]]
            put(musica, f_inst(nota(n), step * 3), tt, vol, pan)
        t += beat * 4; c += 1

def pads(prog_, t0, t1, bpm, vol=0.12, oit=3, brilho=1500):
    beat = 60 / bpm; t = t0; c = 0
    while t < t1 - 0.05:
        raiz, tipo = prog_[c % len(prog_)]; d = min(beat * 4, t1 - t)
        for iv in ([0, 4, 7] if tipo == 'M' else [0, 3, 7]):
            put(musica, pad(nota(m(raiz, oit) + iv), d + 0.3, brilho), t, vol / 3, -0.3 + iv * 0.08)
        t += beat * 4; c += 1

def baixos(prog_, t0, t1, bpm, vol=0.35, padrao=(0, 2), oit=2):
    beat = 60 / bpm; t = t0; c = 0
    while t < t1 - 0.05:
        raiz, _ = prog_[c % len(prog_)]
        for b in padrao:
            if t + b * beat < t1: put(musica, baixo(nota(m(raiz, oit)), beat * 0.9), t + b * beat, vol)
        t += beat * 4; c += 1

P1 = [('C', 'M'), ('A', 'm'), ('F', 'M'), ('G', 'M')]
# 0–4,85 · intro curiosa
pads([('A', 'm'), ('F', 'M')], 0, 4.9, 100, 0.10)
acordes([('A', 'm'), ('F', 'M')], 0.0, 3.55, 100, lambda f, d: ks(f, d, 0.995), 0.16, oit=4, padrao=(0, 2, 1, 3))
# 4,85–8,9 · tropical (calor)
acordes(P1, 4.85, 8.9, 108, marimba, 0.20, oit=4, padrao=(0, 1, 2, 3, 2, 1))
pads(P1, 4.85, 8.9, 108, 0.08)
baixos(P1, 4.85, 8.9, 108, 0.28)
for k in range(int((8.9 - 4.85) / (60 / 108 / 2))): put(musica, chimbal() * 0.6, 4.85 + k * 60 / 108 / 2, 0.25, 0.4)
# 8,9–10,9 · Bumba-meu-boi (zabumba + matracas)
bpm = 120; b = 60 / bpm
for k in range(int(2.0 / b) + 1):
    t = 8.9 + k * b
    put(musica, zabumba(), t, 0.55); put(musica, zabumba() * 0.5, t + b * 0.75, 0.35)
    for j in range(4): put(musica, madeira(1700 + 200 * (j % 2)), t + j * b / 4, 0.32, -0.5 + (j % 2))
pads([('G', 'M'), ('C', 'M')], 8.9, 10.95, 120, 0.08)
# 10,9–14,5 · comida (marimba alegre)
acordes([('F', 'M'), ('G', 'M'), ('E', 'm'), ('A', 'm')], 10.9, 14.5, 112, marimba, 0.18, oit=5, padrao=(0, 2, 1, 2))
baixos([('F', 'M'), ('G', 'M'), ('E', 'm'), ('A', 'm')], 10.9, 14.5, 112, 0.24)
# 14,5–20,85 · passeio em São Luís / praia
acordes(P1, 14.5, 20.85, 104, lambda f, d: ks(f, d, 0.996), 0.17, oit=4, padrao=(0, 1, 2, 3, 2, 1, 0, 2))
pads(P1, 14.5, 20.85, 104, 0.08); baixos(P1, 14.5, 20.85, 104, 0.25, (0, 1.5, 2, 3))
for k in range(int(6.35 / (60 / 104))): put(musica, madeira(900) * 0.6, 14.5 + k * 60 / 104 + 60 / 104 / 2, 0.18, 0.3)
# 20,85–26,45 · reggae (one drop + skank)
bpm = 78; b = 60 / bpm; t = 20.85; c = 0
PR = [('A', 'm'), ('D', 'm'), ('A', 'm'), ('E', 'm')]
while t < 26.45:
    raiz, tipo = PR[c % 4]; tri = [0, 3, 7]
    for k in range(4):
        tk = t + k * b
        if tk >= 26.45: break
        put(musica, orgao([nota(m(raiz, 4) + i) for i in tri], b * 0.35), tk + b / 2, 0.5, 0.25)    # skank no contratempo
        put(musica, chimbal(), tk, 0.25, -0.3); put(musica, chimbal(), tk + b / 2, 0.2, -0.3)
        if k == 2: put(musica, bumbo(), tk, 0.6); put(musica, caixa(), tk, 0.35)            # one drop
    for k, nn in enumerate([0, 0, 7, 5, 3, 0]):
        tk = t + k * b * 0.66
        if tk < 26.45: put(musica, baixo(nota(m(raiz, 2) + nn), b * 0.6), tk, 0.45)
    t += 4 * b; c += 1
# 26,45 · corte (fita desacelerando) — em sfx
# 26,5–35,3 · reflexão melancólica (piano + pad menor)
pads([('A', 'm'), ('F', 'M'), ('D', 'm'), ('E', 'm')], 26.6, 35.3, 70, 0.10, brilho=900)
for k, (n_, tt) in enumerate([(m('E', 5), 27.0), (m('C', 5), 28.4), (m('A', 4), 29.8), (m('F', 5), 31.4), (m('E', 5), 32.6), (m('D', 5), 33.8), (m('B', 4), 34.6)]):
    put(musica, piano(nota(n_), 2.0), tt, 0.32, 0.1)
# 35,3–44,6 · dificuldades (pulso grave, tique-taque)
pads([('D', 'm'), ('A#', 'M'), ('A', 'm')], 35.3, 44.6, 72, 0.09, oit=2, brilho=700)
for k in range(int(9.3 / 0.83)): put(musica, piano(nota(m('D', 3)), 0.8) * 0.8, 35.3 + k * 0.83, 0.25)
for k in range(int(9.3 / 0.415)): put(musica, madeira(2600, 0.03), 35.3 + k * 0.415, 0.07, 0.4)
# 44,6–52,95 · capital à noite (drone + batimento)
n0 = int(44.6 * SR); n1 = int(52.95 * SR); tt = t_(n1 - n0)
drone = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt) + 0.2 * lpf(rng.uniform(-1, 1, len(tt)), 300) * 6) * 0.12
drone *= secao(44.6, 52.95, 0.8)[n0:n1]
musica[:, n0:n1] += drone
for k in range(int(8.3 / 0.9)):
    put(musica, bumbo(0.3, 70, 40) * 0.8, 44.9 + k * 0.9, 0.45); put(musica, bumbo(0.25, 65, 40) * 0.5, 44.9 + k * 0.9 + 0.22, 0.35)
# 52,95–60,45 · interior (violão dedilhado, esperança)
PI = [('G', 'M'), ('E', 'm'), ('C', 'M'), ('D', 'M')]
acordes(PI, 52.95, 60.45, 96, lambda f, d: ks(f, d, 0.997), 0.20, oit=3, padrao=(0, 2, 1, 3, 2, 1))
pads(PI, 52.95, 60.45, 96, 0.07); baixos(PI, 52.95, 60.45, 96, 0.22)
# 60,45–71,6 · Lençóis (deslumbre: pad brilhante + arpejo cintilante)
PL = [('C', 'M'), ('G', 'M'), ('A', 'm'), ('F', 'M')]
pads(PL, 60.45, 71.7, 84, 0.13, oit=3, brilho=3000)
acordes(PL, 60.6, 71.6, 84, marimba, 0.13, oit=5, padrao=(0, 1, 2, 3, 2, 1, 2, 3))
baixos(PL, 63.3, 71.6, 84, 0.24, (0, 2.5))
for k in range(int(8.3 / (60 / 84))): put(musica, chimbal(op=True) * 0.5, 63.3 + k * 60 / 84 + 0.35, 0.12, 0.5)
# 71,6–78,4 · história (cravo)
PH = [('D', 'm'), ('A', 'M'), ('D', 'm'), ('C', 'M'), ('F', 'M'), ('A', 'M')]
acordes(PH, 71.6, 78.4, 100, cravo, 0.16, oit=4, padrao=(0, 1, 2, 3, 2, 1, 0, 1))
baixos(PH, 71.6, 78.4, 100, 0.18, (0,))
# 78,4–86,3 · culturas (tambores crescendo → festa)
for k in range(int((84.4 - 78.4) / 0.25)):
    tt = 78.4 + k * 0.25; v = 0.15 + 0.45 * (tt - 78.4) / 6
    put(musica, tambor(160 if k % 4 in (0, 3) else 240, 0.3), tt, v * (1 if k % 2 == 0 else 0.6), -0.2 + 0.4 * (k % 2))
pads([('F', 'M'), ('G', 'M')], 78.4, 84.4, 80, 0.10, brilho=1200)
bpm = 128; b = 60 / bpm
for k in range(int((86.3 - 84.4) / b)):
    tt = 84.4 + k * b; put(musica, zabumba(), tt, 0.5); put(musica, madeira(1800), tt + b / 2, 0.3); put(musica, chimbal(), tt + b / 4, 0.2)
acordes([('C', 'M'), ('F', 'M'), ('G', 'M')], 84.4, 86.35, 128, marimba, 0.20, oit=5)
# 86,3–89,75 · pergunta (pizzicato brincalhão)
for k, (n_, tt) in enumerate([(m('C', 5), 86.4), (m('E', 5), 86.75), (m('G', 5), 87.1), (m('A', 5), 87.6), (m('G', 5), 88.0), (m('E', 5), 88.4), (m('D', 5), 88.9), (m('G', 5), 89.3)]):
    put(musica, ks(nota(n_), 0.5, 0.985), tt, 0.3, 0.2)
pads([('C', 'M'), ('G', 'M')], 86.3, 89.8, 70, 0.07)
# 89,75–95,2 · encerramento animado
acordes(P1, 89.75, 94.6, 120, marimba, 0.19, oit=5, padrao=(0, 1, 2, 3))
baixos(P1, 89.75, 94.6, 120, 0.25, (0, 1, 2, 3))
for k in range(int(4.85 / 0.5)): put(musica, bumbo(), 89.75 + k * 0.5, 0.35); put(musica, chimbal(), 89.75 + k * 0.5 + 0.25, 0.2)
for iv in (0, 4, 7, 12): put(musica, piano(nota(m('C', 4) + iv), 2.5), 94.4, 0.3)

# reverberação simples na música
ir_n = int(1.6 * SR); ir = rng.uniform(-1, 1, ir_n) * np.exp(-np.arange(ir_n) / (0.35 * SR)); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum()) * 4
for ch in range(2):
    rev = np.fft.irfft(np.fft.rfft(musica[ch], N + ir_n) * np.fft.rfft(ir, N + ir_n), N + ir_n)[:N]
    musica[ch] = musica[ch] + rev * 0.35

# ------------------------------------------------------------ EFEITOS SONOROS
def mx(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def whoosh(dur=0.45, up=True):
    n = int(dur * SR); x = rng.uniform(-1, 1, n); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return bpf(x, 300, 4000) * e * 0.8
def pop(f=700, dur=0.12):
    n = int(dur * SR); tt = t_(n); fr = f * (1 + 1.5 * np.exp(-tt * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * dec(n, 0.03) * 0.8
def boing(dur=0.5):
    n = int(dur * SR); tt = t_(n); fr = 220 + 160 * np.sin(2 * np.pi * 9 * tt) * dec(n, 0.2); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * dec(n, 0.18) * 0.6
def chime(f=1320, dur=1.2):
    n = int(dur * SR); tt = t_(n); return sum(a * np.sin(2 * np.pi * f * k * tt) * dec(n, 0.5 / k) for k, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)]) * 0.35
def brilho(dur=0.8):
    s = np.zeros(int(dur * SR))
    for k in range(8):
        c = chime(1800 + 300 * k, 0.4) * 0.4; i = int(k * 0.06 * SR); s[i:i + len(c)] += c[:len(s) - i]
    return s
def passo(terra=False):
    n = int(0.12 * SR); x = bpf(rng.uniform(-1, 1, n), 200 if terra else 400, 2000 if terra else 5000) * dec(n, 0.025) + 0.5 * np.sin(2 * np.pi * 90 * t_(n)) * dec(n, 0.02)
    return x * 0.5
def thud(): return bumbo(0.3, 90, 40) * 0.8
def clink(f=2600): n = int(0.4 * SR); tt = t_(n); return (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 2.4 * tt)) * dec(n, 0.08) * 0.35
def scratch():
    n = int(0.6 * SR); tt = t_(n); fr = 800 * (1 - tt / 0.6) ** 2 + 40
    return (bpf(rng.uniform(-1, 1, n), 300, 3000) * 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(fr) / SR)) * np.linspace(1, 0, n) * 0.7
def sirene(dur=1.1):
    n = int(dur * SR); tt = t_(n); fr = 750 + 250 * np.sin(2 * np.pi * 2.2 * tt); return np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * 0.12 * env(n, 0.1, 0, 1, 0.3)
def splash(dur=1.2, grande=True):
    n = int(dur * SR); x = bpf(rng.uniform(-1, 1, n), 300, 6000) * dec(n, 0.25 if grande else 0.1)
    return mx(x, 0.6 * bumbo(dur, 80, 40) * (1 if grande else 0.3)) * 0.7
def zumbido(dur):
    n = int(dur * SR); tt = t_(n); fr = 220 + 30 * np.sin(2 * np.pi * 3 * tt) + 20 * np.sin(2 * np.pi * 7.3 * tt)
    return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(fr) / SR)) * 0.05 * env(n, 0.3, 0, 1, 0.3)
def ambiente(dur, fc=(200, 1200), vol=0.06):
    n = int(dur * SR); return bpf(rng.uniform(-1, 1, n), *fc) * vol * env(n, 0.4, 0, 1, 0.4)
def ondas(dur):
    n = int(dur * SR); tt = t_(n); return bpf(rng.uniform(-1, 1, n), 200, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * tt)) ** 2 * 0.12 * env(n, 0.3, 0, 1, 0.4)
def passaros(dur):
    s = np.zeros(int(dur * SR))
    for k in range(int(dur * 2)):
        t0 = rng.uniform(0, dur - 0.3); n = int(0.18 * SR); tt = t_(n); fr = 2800 + 900 * np.sin(2 * np.pi * 14 * tt)
        c = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / 0.18) * 0.05; i = int(t0 * SR); s[i:i + n] += c[:len(s) - i]
    return s
def batida_enxada(): return mx(madeira(400, 0.12) * 0.8, bumbo(0.15, 120, 60) * 0.3)
def neon(dur=0.5): n = int(dur * SR); tt = t_(n); return np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.04 * (rng.uniform(0, 1, n) > 0.3) * env(n, 0.01, 0, 1, 0.1)
def rangido(dur=0.6): n = int(dur * SR); tt = t_(n); fr = 300 + 200 * np.sin(2 * np.pi * 1.5 * tt); return bpf(np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)), 400, 2000) * 0.05 * env(n, 0.05, 0, 1, 0.1)
def asa(dur=1.2): n = int(dur * SR); tt = t_(n); return bpf(rng.uniform(-1, 1, n), 200, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * tt)) * 0.08 * env(n, 0.1, 0, 1, 0.2)
def errado(): return mx(piano(nota(m('E', 4)), 0.5), piano(nota(m('A#', 3)), 0.6)) * 0.6

S = lambda x, t, v=1.0, p=0.0: put(sfx, x, t, v, p)
S(pop(900), 0.42, 0.4)                                   # etiqueta "SEU ESTADO"
S(boing(), 1.95, 0.5, 0.2)                               # pin cai no mapa
S(whoosh(0.5), 2.85, 0.5); S(whoosh(0.6), 3.0, 0.4, -0.3)   # voo do pin
S(chime(1320), 3.6, 0.55); S(brilho(), 3.62, 0.4)          # Maranhão acende
S(whoosh(0.3), 4.0, 0.4); S(boing(0.4), 4.18, 0.45); S(pop(1200), 4.27, 0.4); S(thud(), 4.62, 0.5)
S(mx(splash(0.4, False) * 0.5, pop(500, 0.3)), 4.86, 0.5)   # puff
S(ambiente(4.0, (2000, 6000), 0.03), 4.85, 1.0)           # cigarras/calor
S(ambiente(2.0, (300, 1500), 0.05), 8.9, 1.0)             # povo na festa
for i in range(8): S(madeira(2200, 0.04), 9.0 + i * 0.23, 0.25, -0.4)   # palmas da criança
S(pop(800), 12.05, 0.4); S(pop(1000), 13.25, 0.4)
S(bpf(rng.uniform(-1, 1, int(0.15 * SR)), 1000, 6000) * dec(int(0.15 * SR), 0.03), 13.75, 0.45)   # mordida crocante
S(whoosh(0.4), 14.45, 0.5)
for k in range(0, 11):
    tt = 14.62 + k * 0.36
    if tt < 16.55: S(passo(), tt, 0.32, -0.1 + 0.2 * (k % 2))
for k in range(0, 9):
    tt = 16.6 + k * 0.5
    if tt < 19.8: S(passo(), tt, 0.4, -0.1 + 0.2 * (k % 2))
S(ambiente(5.3, (150, 900), 0.03), 14.5, 1.0)
S(whoosh(0.4), 19.75, 0.5); S(ondas(1.3), 19.8, 1.0)
S(ambiente(5.6, (250, 1300), 0.035), 20.85, 1.0)          # público da festa
S(neon(0.35), 24.85, 1.0, 0.2); S(chime(990, 0.6), 24.9, 0.25)
S(scratch(), 26.42, 0.6)
S(whoosh(0.3), 28.33, 0.3)
for i in range(14): S(pop(400 + i * 40, 0.06), 31.0 + i * 0.07, 0.2)
S(errado(), 32.5, 0.45)
S(rangido(0.4), 33.0, 0.8); S(asa(1.4), 33.4, 1.0)
S(whoosh(0.25), 37.6, 0.3); S(pop(300, 0.15), 37.8, 0.4)
for i in range(3): S(clink(2400 + i * 300), 38.95 + i * 0.22, 0.5)
for k in range(0, 6):
    tt = 40.0 + k * 0.55
    if tt < 41.6: S(passo(True), tt, 0.45)
S(zumbido(3.0), 41.6, 1.0, 0.3); S(zumbido(3.0) * 0.7, 41.7, 1.0, -0.3)
S(ambiente(2.45, (100, 600), 0.05), 44.6, 1.0)
S(mx(chime(220, 1.0) * 0.8, bumbo(0.6, 60, 35)), 46.1, 0.5)   # sustos/tensão
S(sirene(1.05), 47.08, 0.9)
S(bumbo(1.2, 55, 30), 48.15, 0.6)
S(whoosh(0.4), 52.9, 0.5); S(passaros(7.4), 53.0, 1.0); S(ambiente(7.4, (300, 2000), 0.025), 53.0, 1.0)
for k in range(2): S(batida_enxada(), 54.45 + 0.28 + k * 1.142, 0.5)
S(whoosh(0.5), 56.45, 0.4); S(splash(0.6, False), 57.0, 0.5); S(ondas(1.3), 56.3, 0.8)
S(pop(900), 57.95, 0.35)
for i in range(4): S(clink(2600 + i * 200), 58.8 + i * 0.28 + 0.15, 0.4)
S(brilho(1.0), 60.45, 0.5); S(brilho(0.8), 61.45, 0.4)
S(ambiente(8.3, (200, 1500), 0.04), 63.3, 1.0)               # vento nas dunas
S(chime(1567, 1.0), 63.4, 0.35)
for k in range(6): S(passo(True) * 0.6, 69.25 + k * 0.17, 0.35)
S(whoosh(0.4), 69.9, 0.4); S(splash(1.3, True), 70.62, 0.75)
S(ondas(6.8), 71.6, 1.0); S(rangido(0.8), 72.0, 0.8, 0.4); S(rangido(0.8), 75.5, 0.8, 0.5)
S(whoosh(0.5), 73.6, 0.3); S(pop(500), 74.3, 0.35); S(whoosh(0.5), 76.5, 0.3); S(pop(500), 77.26, 0.35)
S(brilho(1.0), 78.4, 0.5)
for tt in (80.76, 81.82, 82.68): S(pop(700, 0.15), tt, 0.45)
S(whoosh(0.6), 83.6, 0.5); S(mx(chime(1320, 1.2), brilho(1.0)), 84.4, 0.5)
S(rangido(0.6), 86.4, 0.6)
S(whoosh(0.4), 89.7, 0.5); S(pop(900), 89.92, 0.45); S(pop(700), 91.32, 0.4); S(madeira(3000, 0.05), 91.62, 0.6)
for i in range(6): S(pop(600 + i * 120, 0.1), 92.5 + i * 0.12 + 0.15, 0.35)
S(chime(1760, 1.0), 93.6, 0.4)

def salva(nome, buf):
    buf = buf / max(1e-9, np.abs(buf).max()) * 0.89
    x = (np.clip(buf.T, -1, 1) * 32767).astype('<i2')
    with wave.open(f"{D}/{nome}", 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
salva('musica.wav', musica); salva('sfx.wav', sfx)
print('ok', DUR)
