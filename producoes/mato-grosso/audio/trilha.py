#!/usr/bin/env python3
"""Trilha musical e efeitos sonoros sintetizados (sem serviços externos) + mixagem com a narração original.
A narração do ElevenLabs entra intacta (sem cortes, sem mudança de velocidade/tom); só recebe ganho linear
uniforme na normalização final do mix. Música com ducking pela energia da voz.
Uso: python3 audio/trilha.py <pasta-da-producao>"""
import sys, subprocess, json, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

BASE = sys.argv[1]
SR = 48000
DUR = 101.3
N = int(DUR * SR)
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def nota(n): return 440 * 2 ** ((n - 69) / 12)   # MIDI → Hz
def env(n, a, r, s=None):
    e = np.ones(n); A = min(n, max(1, int(a * SR))); R = min(n, max(1, int(r * SR)))
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e

M = np.zeros((2, N))      # música
X = np.zeros((2, N))      # efeitos

def add(buf, sig, t0, vol=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    if sig.ndim == 1: sig = np.vstack([sig * np.sqrt((1 - pan) / 2) * 1.414, sig * np.sqrt((1 + pan) / 2) * 1.414]) / 1.414
    j = min(N, i + sig.shape[1]); buf[:, i:j] += vol * sig[:, :j - i]

# ---------------- instrumentos ----------------
def pluck(f, d=0.6, brilho=1.0):
    t = t_(d); e = np.exp(-t * 6)
    s = np.sin(2 * np.pi * f * t) + 0.35 * brilho * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 10) + 0.15 * brilho * np.sin(2 * np.pi * 4.01 * f * t) * np.exp(-t * 18)
    return s * e * env(len(t), 0.003, 0.05)
def pad(fs, d, cut=1400):
    t = t_(d); s = np.zeros(len(t))
    for f in fs:
        for dt in (-0.12, 0.0, 0.13):
            ph = rng.random() * 2 * np.pi
            s += ((2 * ((f * (1 + dt / 100) * t + ph / 6.283) % 1) - 1)) * 0.33
    s = lp(s, cut, 2) / len(fs)
    return s * env(len(t), min(0.8, d / 3), min(1.0, d / 3))
def baixo(f, d):
    t = t_(d); s = np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.5)
    return s * env(len(t), 0.01, 0.08)
def bumbo(d=0.45):
    t = t_(d); f = 45 + 80 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9)
def chimbal(d=0.06):
    n = int(d * SR); return hp(rng.standard_normal(n), 7000) * np.exp(-np.arange(n) / SR * 60) * 0.5
def sino(f, d=1.6):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 4)) * np.exp(-t * 3)
def ruido(d): return rng.standard_normal(int(d * SR))

# ---------------- música por seções ----------------
BPM = 100; B = 60 / BPM
PROG_A = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]   # Am F C G
PROG_B = [(48, [48, 52, 55]), (55, [55, 59, 62]), (57, [57, 60, 64]), (53, [53, 57, 60])]   # C G Am F
PROG_D = [(50, [50, 53, 57]), (46, [46, 50, 53]), (45, [45, 49, 52]), (50, [50, 53, 57])]   # Dm Bb A Dm (tensão)

def secao(t0, t1, prog, vol=1.0, arp=True, bat=0, padv=0.5, baixov=0.6, oit=0, brilho=1.0, cut=1600):
    t = t0; k = 0
    while t < t1 - 0.05:
        raiz, acorde = prog[k % len(prog)]; dur = min(4 * B, t1 - t)
        add(M, pad([nota(n + 12 + oit) for n in acorde], dur + 0.4, cut), t, 0.22 * padv * vol)
        if baixov:
            add(M, baixo(nota(raiz - 12), min(dur, 2 * B)), t, 0.35 * baixov * vol)
            if dur > 2 * B + 0.1: add(M, baixo(nota(raiz - 12), min(dur - 2 * B, 2 * B)), t + 2 * B, 0.3 * baixov * vol)
        if arp:
            seq = [acorde[0], acorde[1], acorde[2], acorde[1] + 12, acorde[2], acorde[1], acorde[0] + 12, acorde[2]]
            for i, n in enumerate(seq):
                tt = t + i * B / 2
                if tt < t1: add(M, pluck(nota(n + 12 + oit), 0.5, brilho), tt, 0.12 * vol, pan=0.3 * np.sin(i))
        for i in range(8):
            tt = t + i * B / 2
            if tt >= t1: break
            if bat >= 1 and i % 4 == 0: add(M, bumbo(), tt, 0.5 * vol)
            if bat >= 2 and i % 2 == 1: add(M, chimbal(), tt, 0.25 * vol, pan=0.4)
            if bat >= 3 and i % 4 == 2: add(M, lp(ruido(0.18), 3000) * np.exp(-t_(0.18) * 25), tt, 0.25 * vol)
        t += 4 * B; k += 1

def riser(d, f0=200, f1=1200):
    t = t_(d); f = f0 * (f1 / f0) ** (t / d); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + bp(ruido(d), 500, 6000) * 0.5
    return s * (t / d) ** 2
def impacto(d=2.0):
    t = t_(d); return (np.sin(2 * np.pi * 48 * t) * np.exp(-t * 2.5) + lp(ruido(d), 900) * np.exp(-t * 6) * 0.8)
def drone(f, d, cut=500):
    t = t_(d); s = sum(np.sin(2 * np.pi * f * m * (1 + 0.002 * i) * t) / m for i, m in enumerate((1, 2, 3, 1.5)))
    return lp(s + 0.15 * ruido(d), cut) * env(len(t), 1.0, 1.2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t))
def batimento(t0, t1, per=0.75, vol=0.5):
    t = t0
    while t < t1: add(M, bumbo(0.35), t, vol); add(M, bumbo(0.3), t + 0.18, vol * 0.6); t += per

# 0–4.1: gancho
add(M, riser(1.4), 0.0, 0.35); add(M, impacto(), 1.42, 0.55); add(M, pad([nota(57), nota(60), nota(64)], 2.7, 1200), 1.42, 0.25)
# 4.1–14: calor (groove morno)
secao(4.1, 14.0, PROG_A, vol=0.9, bat=1, padv=0.5, cut=1300)
add(M, riser(0.9, 300, 1600), 11.7, 0.25); add(M, impacto(1.5), 12.64, 0.4)
# 14–22.2: mundo / biomas (encantamento)
secao(14.0, 22.2, PROG_B, vol=0.95, bat=2, padv=0.7, oit=0, brilho=1.2, cut=2200)
for k, tt in enumerate((18.64, 19.62, 20.48)): add(M, sino(nota(76 + k * 3)), tt, 0.18)
# 22.2–43: família, agro, riqueza (otimista e crescendo)
secao(22.2, 33.98, PROG_B, vol=1.0, bat=2, padv=0.6, cut=2000)
secao(33.98, 43.0, PROG_B, vol=1.1, bat=3, padv=0.8, oit=0, brilho=1.3, cut=2800)
add(M, riser(1.2, 300, 1800), 37.0, 0.25); add(M, impacto(1.6), 38.82, 0.35)
# 43–67.5: tensão (corte seco no "Mas")
add(M, impacto(2.5), 43.06, 0.35)
add(M, drone(nota(38), 24.6, 420), 43.0, 0.55)
secao(44.5, 59.6, PROG_D, vol=0.75, arp=False, bat=0, padv=0.9, baixov=0.4, cut=900)
batimento(48.1, 59.5, 0.8, 0.38)
add(M, riser(1.4, 150, 900), 50.2, 0.2)
secao(59.6, 67.5, PROG_D, vol=0.8, arp=True, bat=0, padv=1.0, baixov=0.5, brilho=0.6, cut=800)
batimento(61.25, 67.0, 0.62, 0.42)
# 67.5–83.5: comida, lazer, natureza (caloroso e luminoso)
secao(67.55, 73.9, PROG_B, vol=0.9, bat=1, padv=0.6, brilho=1.1, cut=2000)
secao(73.9, 83.56, PROG_B, vol=1.0, bat=2, padv=0.8, brilho=1.3, oit=12, cut=3000)
# melodia de flauta (seno com vibrato) na natureza
mel = [(74.0, 76, 0.9), (75.0, 79, 0.9), (76.0, 81, 1.4), (77.7, 79, 0.7), (78.4, 76, 0.8), (79.3, 84, 1.4), (80.9, 83, 0.8), (81.7, 79, 0.8), (82.5, 81, 1.0)]
for t0, n, d in mel:
    tt = t_(d); f = nota(n) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * tt)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.1 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    add(M, s * env(len(tt), 0.08, 0.25), t0, 0.1, pan=-0.2)
# 83.5–92.2: reflexão e crescendo
add(M, pad([nota(57), nota(60), nota(64), nota(67)], 3.4, 1500), 83.56, 0.28)
secao(86.85, 92.25, PROG_B, vol=1.05, bat=3, padv=0.9, brilho=1.2, cut=2600)
for tt in (87.0, 89.0, 90.56): add(M, impacto(1.2), tt, 0.28)
# 92.2–101.3: resolução
secao(92.25, 99.6, PROG_B, vol=0.95, bat=2, padv=0.7, brilho=1.2, cut=2400)
add(M, pad([nota(48), nota(55), nota(60), nota(64)], 2.6, 1800), 99.6, 0.3); add(M, sino(nota(72), 2.5), 99.6, 0.2); add(M, sino(nota(79), 2.5), 99.65, 0.15)
fade = np.ones(N); i0 = int(100.6 * SR); fade[i0:] = np.linspace(1, 0, N - i0); M *= fade

# ---------------- efeitos sonoros ----------------
def whoosh(d=0.45):
    t = t_(d); s = ruido(d); s = bp(s, 300, 4000) * np.sin(np.pi * t / d) ** 2; return s
def pop_(f=700):
    t = t_(0.12); return np.sin(2 * np.pi * (f + 500 * t / 0.12) * t) * np.exp(-t * 35)
def passo(): t = t_(0.09); return lp(ruido(0.09), 600) * np.exp(-t * 45)
def motor(d, f0=42, f1=42, cut=500):
    t = t_(d); f = np.linspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (2 * ((ph / 6.283) % 1) - 1) * 0.6 + lp(ruido(d), 300) * 0.8; return lp(s, cut)
def passagem(d, f0, f1):
    t = t_(d); s = motor(d, f0, f1, 900) + bp(ruido(d), 400, 3000) * 0.4; e = np.exp(-((t - d / 2) / (d / 4)) ** 2); return s * e
def sirene(d):
    t = t_(d); f = 850 + 300 * np.sin(2 * np.pi * 1.6 * t); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.2, 0.3)
def splash(d=0.9):
    t = t_(d); return hp(ruido(d), 900) * np.exp(-t * 5) * (1 - np.exp(-t * 80))
def cascata(d): return lp(hp(ruido(d), 200), 4000) * env(int(d * SR), 0.4, 0.4)
def passaro(): t = t_(0.14); f = 2600 + 1600 * np.sin(np.pi * t / 0.14); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.14)
def crepita(d):
    s = lp(ruido(d), 500) * 0.6; idx = rng.integers(0, len(s), int(d * 60)); cl = np.zeros(len(s)); cl[idx] = rng.standard_normal(len(idx)) * 3
    return s + hp(lp(cl, 6000), 1500)
def tosse(): t = t_(0.28); return bp(ruido(0.28), 250, 1800) * np.exp(-t * 14) * (1 - np.exp(-t * 200))
def caixa(): return sino(1760, 1.0) * 0.6 + sino(2637, 1.0) * 0.4
def vento(d): t = t_(d); return bp(ruido(d), 200, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)) * env(len(t), 0.5, 0.5)
def grilos(d):
    t = t_(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0.3) * (np.sin(2 * np.pi * 0.9 * t) > 0) * 0.3
def papel(): t = t_(0.12); return hp(ruido(0.12), 2000) * np.exp(-t * 30)
def clique(): t = t_(0.05); return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90)
def prato_(): return sino(3100, 0.5) * 0.5

# transições (whoosh) e pops de etiquetas
for tt in (2.36, 17.32, 27.18, 83.5 + 3.3, 92.2): add(X, whoosh(), tt, 0.35)
for tt in (1.5, 4.5, 14.98, 15.64, 18.64, 19.62, 20.48, 21.38, 31.14, 31.9, 32.46, 36.32, 38.82, 41.0, 56.3, 58.5, 76.5, 78.0, 79.4, 83.04, 95.3, 98.74):
    add(X, pop_(), tt, 0.25)
add(X, whoosh(0.5), 1.0, 0.3); add(X, impacto(1.0), 1.42, 0.25)
add(X, pop_(400), 3.35, 0.3)                                     # "?"
# passos (pés de apoio: instantes de contato)
def passos_(t0, T, t1, vol=0.18, pan=0.0):
    t = t0
    while t < t1: add(X, passo(), t, vol, pan); t += T
passos_(4.1, 0.42, 8.5, 0.16)
passos_(25.55, 0.5, 27.2, 0.2, 0.3)
passos_(51.5, 0.17, 52.95, 0.2); passos_(54.62, 0.275, 59.5, 0.12)
add(X, vento(4.4), 4.1, 0.05)                                    # ar quente
# termômetro / alarme de calor
for k in range(6): add(X, clique(), 10.3 + k * 0.45, 0.12)
add(X, caixa() * 0.5, 12.64, 0.18)
add(X, lp(ruido(3.4), 1500) * env(int(3.4 * SR), 0.6, 0.6), 17.4, 0.06)   # vento nos biomas
for tt in (17.8, 18.3, 19.9, 20.6, 21.1): add(X, passaro(), tt, 0.08, pan=0.5)
add(X, motor(5.5, 38, 40), 28.0, 0.05)                           # trator ao fundo
add(X, motor(3.8, 34, 36), 33.98, 0.06)
add(X, motor(1.9, 30, 33, 350), 37.78, 0.22)                     # colheitadeira
add(X, caixa(), 38.82, 0.16)
add(X, passagem(2.0, 55, 48), 39.9, 0.3); add(X, passagem(2.0, 50, 44), 41.0, 0.18)
add(X, sirene(1.6), 51.45, 0.07); add(X, grilos(1.5), 51.5, 0.02)
add(X, passo() * 2, 53.85, 0.25); add(X, splash(0.6), 53.93, 0.3)  # pulo na poça
for k in range(4): add(X, papel(), 59.6 + k * 0.42, 0.2)        # calendário
add(X, vento(1.7), 59.6, 0.07)
add(X, crepita(6.3), 61.25, 0.12)
for tt in (65.62, 66.32): add(X, tosse(), tt, 0.3)
for tt in (70.02, 71.3, 72.5): add(X, prato_(), tt, 0.16)
add(X, cascata(3.8), 73.95, 0.07); add(X, whoosh(0.5), 75.9, 0.2); add(X, splash(), 76.52, 0.32)
add(X, cascata(1.6), 77.7, 0.04)
for tt in (78.0, 78.6, 80.0, 81.3, 82.2): add(X, passaro(), tt, 0.07, pan=-0.4)
add(X, lp(ruido(2.7), 700) * env(int(2.7 * SR), 0.3, 0.3), 80.84, 0.05)   # água do Pantanal
add(X, clique(), 99.15, 0.25); add(X, pop_(900), 99.2, 0.2)

# ---------------- mixagem ----------------
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{BASE}/audio/narracao_original.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
V = np.frombuffer(raw, np.float32).astype(np.float64)
voz = np.zeros(N); voz[:len(V)] = V[:N]
# envelope da voz → ducking da música (−9 dB sob fala, retorno suave nas pausas)
rms = np.sqrt(sosfiltfilt(butter(2, 6, 'low', fs=SR, output='sos'), voz ** 2).clip(0))
fala = np.clip(rms / (np.percentile(rms[rms > 1e-4], 60) + 1e-9), 0, 1)
duck = 1 - 0.65 * sosfiltfilt(butter(1, 2.5, 'low', fs=SR, output='sos'), fala).clip(0, 1)
def norm(b, alvo):   # pico → alvo
    p = np.abs(b).max() + 1e-9; return b * alvo / p
M = norm(M, 1.0); X = norm(X, 1.0)
vpk = np.abs(voz).max()
mus = M * duck * vpk * 0.30
sfx = X * vpk * 0.55
mix = np.vstack([voz, voz]) + mus + sfx
json.dump({'pico_voz': float(vpk), 'ducking_min': float(duck.min())}, open(f'{BASE}/audio/mix.info.json', 'w'))
import wave
out = np.clip(mix / max(1.0, np.abs(mix).max() / 0.98), -1, 1)
with wave.open(f'{BASE}/audio/mix_bruto.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype(np.int16).tobytes())
print('ok', out.shape, 'ducking mínimo', round(float(duck.min()), 2))
