#!/usr/bin/env python3
"""Trilha musical original + efeitos sonoros sintetizados (numpy), sincronizados com os eventos das cenas.
Saídas: musica.wav e sfx.wav (48 kHz, estéreo). A narração NÃO é tocada aqui."""
import numpy as np, wave, os
SR = 48000
DUR = 112.6
N = int(SR * DUR)
rng = np.random.default_rng(7)
aqui = os.path.dirname(os.path.abspath(__file__))

def salvar(nome, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(aqui, nome), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.3):
    t = np.arange(n) / SR; L = n / SR
    e = np.where(t < a, t / max(a, 1e-4), np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = np.clip((L - t) / r, 0, 1)
    return e * rel

def lp(x, fc):  # passa-baixa 1 polo
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); z = 0.0
    for i in range(len(x)): z = (1 - a) * x[i] + a * z; y[i] = z
    return y

def lp_fast(x, fc, n=2):
    # passa-baixa por média móvel (rápido)
    k = max(1, int(SR / fc / 2))
    for _ in range(n): x = np.convolve(x, np.ones(k) / k, mode='same')
    return x

def hp_fast(x, fc): return x - lp_fast(x, fc)

def add(buf, t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    sig = sig[: len(buf) - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(sig), 0] += sig * gain * l * 1.414
    buf[i:i + len(sig), 1] += sig * gain * r * 1.414

nota = lambda m: 440 * 2 ** ((m - 69) / 12)

def pad(freqs, dur, bright=0.3):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            s += np.sin(2 * np.pi * ff * t + rng.random() * 6) + bright * 0.5 * np.sin(4 * np.pi * ff * t) + bright * 0.2 * np.sin(6 * np.pi * ff * t)
    s /= len(freqs) * 3
    return s * env_adsr(n, a=min(1.2, dur * 0.3), d=0.2, s=1, r=min(1.5, dur * 0.4))

def pluck(f, dur=0.9, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.45 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 9) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14))
    return s * np.exp(-t * 4.2) * np.clip(t / 0.004, 0, 1)

def sino(f, dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3) + 0.3 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)
    return s * np.exp(-t * 2.2) * np.clip(t / 0.002, 0, 1)

def bumbo(dur=0.6, f0=110, f1=42):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 6)

def ruido(dur): return rng.standard_normal(int(dur * SR))

# ===================== MÚSICA =====================
mus = np.zeros((N, 2))
# Seção A (0–54,6): curiosa e leve — C G Am F, 100 bpm, arpejo de marimba
bpm = 100; beat = 60 / bpm
A = [(60, [48, 55, 60, 64, 67]), (55, [43, 50, 55, 59, 62]), (57, [45, 52, 57, 60, 64]), (53, [41, 48, 53, 57, 60])]
t = 0.0; i = 0
while t < 54.2:
    raiz, ac = A[i % 4]
    add(mus, t, pad([nota(m) for m in ac[1:4]], beat * 4 + 0.6, 0.25), 0.16)
    add(mus, t, pluck(nota(ac[0] - 12), 1.4, 0.5), 0.12)
    if t > 1.2:
        seq = [ac[1], ac[3], ac[4], ac[3], ac[2] + 12, ac[4], ac[3], ac[1] + 12]
        for k, m in enumerate(seq):
            tt = t + k * beat / 2
            if tt < 54.4: add(mus, tt, pluck(nota(m + 12), 0.7), 0.075 * (0.8 if k % 2 else 1), pan=(-0.3 if k % 2 else 0.3))
    # leve percussão (shaker) a partir do mapa
    if t > 3.7:
        for k in range(8):
            tt = t + k * beat / 2
            if tt < 54.4: add(mus, tt, hp_fast(ruido(0.06), 4000) * env_adsr(int(0.06 * SR), 0.002, 0.02, 0.3, 0.03), 0.035 if k % 2 else 0.02, pan=0.4)
    t += beat * 4; i += 1
# Seção B (54,6–85,38): tensão — drone grave, pad dissonante, pulso
add(mus, 54.6, pad([nota(33), nota(40)], 31.0, 0.6), 0.22)
add(mus, 55.2, pad([nota(57), nota(58), nota(64)], 30.0, 0.15), 0.07)
t = 57.08; k = 0
while t < 85.0:
    add(mus, t, bumbo(0.5, 80, 38), 0.16 if k % 2 == 0 else 0.09)
    if k % 4 == 2: add(mus, t, pluck(nota(69 if (k // 8) % 2 else 68), 1.2, 0.3), 0.05, pan=0.3)
    t += 60 / 84; k += 1
for tt in np.arange(57.08, 85.0, 60 / 84 / 2):
    add(mus, tt, hp_fast(ruido(0.03), 6000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120), 0.03, pan=-0.3)
# Seção C (85,38–104,08): revelação/esperança — F C G Am, sinos
C_ = [(53, [53, 57, 60, 65]), (48, [52, 55, 60, 64]), (55, [55, 59, 62, 67]), (57, [57, 60, 64, 69])]
t = 85.38; i = 0; bc = 60 / 92
while t < 103.9:
    r_, ac = C_[i % 4]
    add(mus, t, pad([nota(m) for m in ac], bc * 4 + 0.8, 0.35), 0.17 * (1.25 if t > 89.9 else 0.8))
    add(mus, t, pluck(nota(r_ - 12), 1.6, 0.4), 0.13)
    if t > 89.5:
        for k2, m in enumerate([ac[0], ac[2], ac[3], ac[2] + 12]):
            add(mus, t + k2 * bc, sino(nota(m + 12), 1.8), 0.05, pan=(-0.25 + 0.5 * (k2 % 2)))
    t += bc * 4; i += 1
# Seção D (104,08–fim): leve, resolve em Dó maior
t = 104.08
for r_, ac in [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (48, [48, 52, 55, 60])]:
    d = 2.1 if r_ != 48 else 3.2
    add(mus, t, pad([nota(m) for m in ac], d + 0.6, 0.3), 0.17)
    for k in range(4): add(mus, t + k * d / 4, pluck(nota(ac[k % len(ac)] + 12), 0.8), 0.07, pan=0.2 * (-1) ** k)
    t += d
add(mus, 110.1, sino(nota(84), 2.5), 0.08)
# transições suaves entre seções
def fade(buf, t0, t1, a0, a1):
    i0, i1 = int(t0 * SR), int(t1 * SR); g = np.linspace(a0, a1, i1 - i0); buf[i0:i1] *= g[:, None]
fade(mus, 53.8, 54.6, 1, 0.0)
fade(mus, 84.6, 85.38, 1, 0.25)
fade(mus, 111.6, 112.6, 1, 0)
# brilho do teto: passa-baixa geral suave
for c in range(2): mus[:, c] = lp_fast(mus[:, c], 9000, 1)

# ===================== EFEITOS =====================
sfx = np.zeros((N, 2))
def whoosh(dur=0.45, sobe=True):
    n = int(dur * SR); x = ruido(dur); t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2
    lo = lp_fast(x, 900); hi = hp_fast(x, 2500)
    mixk = t / dur if sobe else 1 - t / dur
    return (lo * (1 - mixk) + hi * mixk * 0.6) * e
def pop_(f=700):
    n = int(0.12 * SR); t = np.arange(n) / SR
    fr = f * (1 + 1.5 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30)
def tick():
    n = int(0.03 * SR); t = np.arange(n) / SR; return hp_fast(ruido(0.03), 2000) * np.exp(-t * 200) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * 0.5
def passo(seed, gain=1.0, grama=False):
    r = np.random.default_rng(seed); n = int(0.11 * SR); t = np.arange(n) / SR
    x = r.standard_normal(n); x = lp_fast(x, 1400 if not grama else 3000)
    thump = np.sin(2 * np.pi * 85 * t) * np.exp(-t * 45)
    return (x * 0.8 + thump * 0.6) * np.exp(-t * 38) * gain
def ambiente(t0, t1, fc_lo, fc_hi, gain, pan=0.0, lfo=0.0):
    d = t1 - t0; x = ruido(d); x = lp_fast(x, fc_hi); x = hp_fast(x, fc_lo)
    tt = np.arange(len(x)) / SR; e = np.clip(tt / 0.4, 0, 1) * np.clip((d - tt) / 0.4, 0, 1)
    if lfo: e = e * (0.7 + 0.3 * np.sin(2 * np.pi * lfo * tt))
    add(sfx, t0, x * e / (np.std(x) + 1e-9) * 0.1, gain, pan)
def passaro(t0, base=3200, gain=0.04, pan=0.3):
    for k in range(3):
        n = int(0.09 * SR); t = np.arange(n) / SR
        fr = base * (1 + 0.25 * np.sin(2 * np.pi * 18 * t)) * (1.1 - 0.2 * t / 0.09)
        add(sfx, t0 + k * 0.13, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / 0.09), gain, pan)

# whooshes nas transições
for tt in [3.72, 13.64, 21.48, 30.84, 37.16, 45.94, 61.72, 65.08, 80.14, 96.22, 104.08]:
    add(sfx, tt - 0.22, whoosh(0.45), 0.35)
for tt in [24.34, 57.08, 75.6, 91.3]: add(sfx, tt - 0.3, whoosh(0.8, False), 0.18)
add(sfx, 8.0, whoosh(1.3, True), 0.22)        # zoom do mapa
add(sfx, 18.1, whoosh(0.9, True), 0.3)        # zoom no globo
# cintilância (flash) e pops de rótulos
def brilho(dur=0.9):
    out = np.zeros(int(dur * SR))
    for k in range(7):
        s = sino(2000 + k * 380, 0.5) * 0.4; i = int(k * 0.06 * SR); out[i:i + len(s)] += s[: len(out) - i]
    return out
for tt in [1.22, 2.16, 85.38]: add(sfx, tt, brilho(), 0.07)
for tt, f in [(2.41, 820), (2.71, 900), (3.01, 980), (4.3, 600), (5.98, 650), (6.7, 900), (9.4, 700), (11.92, 600), (12.92, 640), (15.96, 650), (18.5, 700), (19.38, 750),
              (21.6, 640), (22.98, 680), (24.6, 520), (29.34, 650), (34.24, 650), (57.2, 600), (61.24, 640), (68.14, 560), (70.0, 600), (71.6, 560), (74.24, 600), (77.16, 520),
              (78.54, 560), (80.2, 560), (83.72, 560), (90.16, 700), (91.6, 640), (94.5, 680), (98.2, 700), (99.5, 640), (100.96, 680), (102.66, 620),
              (105.08, 820), (106.46, 760), (110.1, 900), (47.94, 700), (48.9, 740), (50.08, 780), (51.38, 820)]:
    add(sfx, tt, pop_(f), 0.12, pan=0.0)
add(sfx, 9.56, tick(), 0.25); add(sfx, 9.7, tick(), 0.2)
# passos sincronizados com os pousos (Boa Vista e lavrado)
for k in range(-2, 15):
    tt = 13.64 + k * 0.4
    if 13.7 < tt < 18.2: add(sfx, tt, passo(k + 100, 1.0), 0.16, pan=-0.1 + 0.2 * (k % 2))
for k in range(-2, 8):
    tt = 30.84 + k * 0.42
    if 30.9 < tt <= 33.8: add(sfx, tt, passo(k + 200, 1.0, True), 0.14, pan=-0.1 + 0.2 * (k % 2))
# ambientes
ambiente(0, 2.16, 300, 3000, 0.05); [passaro(t0, 3400, 0.03, 0.5) for t0 in (0.3, 1.4)]
ambiente(2.16, 3.72, 400, 5000, 0.08); passaro(2.6, 3000, 0.03, -0.4)
ambiente(13.64, 18.26, 80, 900, 0.22, lfo=0.3)   # tráfego
add(sfx, 14.0, lp_fast(ruido(1.6), 700) * np.sin(np.pi * np.arange(int(1.6 * SR)) / (1.6 * SR)) ** 2, 0.25, pan=-0.5)
add(sfx, 15.4, lp_fast(ruido(1.6), 700) * np.sin(np.pi * np.arange(int(1.6 * SR)) / (1.6 * SR)) ** 2, 0.2, pan=0.5)
ambiente(21.48, 24.34, 100, 1200, 0.12)
ambiente(27.1, 30.84, 1500, 7000, 0.1, lfo=6)     # insetos da floresta
for t0 in (27.4, 28.5, 29.9): passaro(t0, 2600, 0.04, 0.6)
ambiente(30.84, 37.16, 150, 2200, 0.22, lfo=0.25) # vento no lavrado
passaro(32.0, 3600, 0.025, -0.5); passaro(35.4, 3300, 0.025, 0.5)
for tt in [37.62, 38.02, 38.52, 38.92, 39.12]: add(sfx, tt, bumbo(0.15, 300, 140), 0.12)
ambiente(37.16, 45.94, 600, 4000, 0.05); passaro(40.2, 3500, 0.025, 0.4)
add(sfx, 44.4, lp_fast(ruido(1.2), 500) * 0.5, 0.15, 0.5)   # rodinhas da mala
for tt in [47.94, 48.9, 50.08, 51.38]: add(sfx, tt + 0.05, sino(2600, 0.4) * 0.6, 0.06, pan=0.2)   # louça
ambiente(47.94, 54.4, 3000, 9000, 0.03)           # chiado/vapor
# virada
add(sfx, 54.25, whoosh(0.4, True)[::-1], 0.3)
add(sfx, 54.6, bumbo(1.8, 70, 30), 0.55)
ambiente(57.08, 61.72, 120, 1500, 0.2, lfo=0.2)   # vento da estrada
add(sfx, 57.3, lp_fast(ruido(4.4), 250) * np.sin(np.pi * np.arange(int(4.4 * SR)) / (4.4 * SR)), 0.35, pan=0.2)  # caminhão distante
for k in range(14): add(sfx, 62.76 + k * 0.07, tick(), 0.12, pan=-0.6 + k * 0.09)
add(sfx, 63.0, pop_(400), 0.12)
n = int(0.6 * SR); tt_ = np.arange(n) / SR
add(sfx, 68.5, np.sin(2 * np.pi * np.cumsum(220 - 90 * tt_ / 0.6) / SR) * np.exp(-tt_ * 3) * 0.6, 0.12)   # traço vermelho
add(sfx, 69.86, whoosh(0.4), 0.3)
n = int(1.9 * SR); tt_ = np.arange(n) / SR
add(sfx, 71.54, np.sin(2 * np.pi * np.cumsum(700 + 220 * np.sign(np.sin(2 * np.pi * 3.5 * tt_))) / SR) * 0.25 * np.clip(tt_ / 0.2, 0, 1) * np.clip((1.9 - tt_) / 0.3, 0, 1), 0.08, pan=0.6)
for k in range(24): add(sfx, 73.45 + k * 0.09, tick(), 0.12, pan=0.5)
ambiente(75.6, 80.14, 40, 400, 0.3, lfo=8)        # motor da balsa
ambiente(75.6, 85.38, 500, 2500, 0.06, lfo=0.5)   # água
for k in range(10): add(sfx, 78.6 + k * 0.17, pop_(260 + 40 * (k % 3)), 0.05, pan=-0.4)   # borbulhas
ambiente(80.14, 85.38, 100, 1000, 0.15, lfo=0.2)
add(sfx, 89.2, whoosh(1.0, True), 0.2); add(sfx, 89.9, bumbo(2.0, 60, 30), 0.3)
ambiente(91.3, 96.22, 200, 6000, 0.22)            # cachoeiras
for t0 in (86.0, 87.3, 92.2, 94.0): passaro(t0, 3000, 0.03, 0.5)
ambiente(96.22, 104.08, 150, 1800, 0.1, lfo=0.2)
for tt in [99.3, 100.76, 102.46]: add(sfx, tt - 0.05, whoosh(0.4), 0.28)
add(sfx, 110.1, sino(1320, 1.5), 0.08)

salvar('musica.wav', mus / max(1e-9, np.abs(mus).max()) * 0.9)
salvar('sfx.wav', sfx / max(1e-9, np.abs(sfx).max()) * 0.9)
print('ok', np.abs(mus).max(), np.abs(sfx).max())
