#!/usr/bin/env python3
"""Efeitos, ambiências e trilha originais sintetizados (sem bancos de som de terceiros) para
"Se nascesse em Minas". Saídas (48 kHz, estéreo): sfx.wav e musica.wav, com a duração do vídeo.

- Passos: lidos de pousos.json (exportado de window.__cena.pousos(), os mesmos contatos de calcanhar
  usados pela animação), por isso caem exatamente quando o pé toca o chão.
- Ambiências por cena (cozinha com fogão a lenha, cidade, interior com pássaros, cachoeira, mina,
  vento seco, água/represa) com cruzamento suave nas trocas de cena.
- Pontuações: pops de rótulos, buzina, mordida, café sendo servido, sino de alerta, contador, splash, clique.
- Trilha: violão dedilhado (Karplus-Strong) + baixo, tom maior; trecho das tragédias/seca em menor e mais vazio.
"""
import json, os, subprocess
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SR, DUR = 48000, 100.9
N = int(SR * DUR)
rng = np.random.default_rng(853)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

def add(sig, at, pan=0.0, gain=1.0, buf=None):
    i = int(at * SR)
    if i >= N: return
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig)); s = sig[: j - i] * gain
    bl, br = (L, R) if buf is None else buf
    bl[i:j] += s * np.sqrt((1 - pan) / 2); br[i:j] += s * np.sqrt((1 + pan) / 2)

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

def janela(a, b, fade=0.35):
    """envelope 0..1 ativo entre a e b, com rampas suaves"""
    return np.clip((t - a + fade) / fade, 0, 1) * np.clip((b + fade - t) / fade, 0, 1)

# ---------------- cenas (mesmos limites de window.__cena.cenas) ----------------
C = {'c1': (0, 4.98), 'c2': (4.98, 12.11), 'c3': (12.11, 17.1), 'c4': (17.1, 26.28), 'c5': (26.28, 32.16),
     'c6': (32.16, 34.16), 'c7': (34.16, 40.26), 'c8': (40.26, 41.38), 'c9': (41.38, 44.26), 'c10': (44.26, 51.54),
     'c11': (51.54, 59.92), 'c12': (59.92, 66.6), 'c13': (66.6, 73.82), 'c14': (73.82, 82.06), 'c15': (82.06, 87.6),
     'c16': (87.6, 91.98), 'c17': (91.98, 100.9)}
def cena(*ids): return janela(C[ids[0]][0], C[ids[-1]][1])

# ---------------- ambiências ----------------
LONG = N
ruido_grave = bandnoise(LONG, 40, 300)
ruido_medio = bandnoise(LONG, 300, 2500)
ruido_agudo = bandnoise(LONG, 2500, 9000)
ruido_ar = bandnoise(LONG, 150, 1200)

# cozinha (c2–c3): fogão a lenha crepitando + chiado baixo
amb = ruido_grave * 0.03 * cena('c2', 'c3')
for at in np.arange(C['c2'][0], C['c3'][1], 0.045):
    if rng.random() < 0.35:
        n = int(rng.uniform(0.004, 0.012) * SR)
        add(bandnoise(n, 1500, 8000) * np.exp(-np.arange(n) / SR / 0.003), at + rng.uniform(0, .04), pan=-0.5, gain=rng.uniform(.02, .07))
L += amb; R += amb * .8

# cidade (c4–c6): ronco de trânsito, motores passando, burburinho
cid = cena('c4', 'c6')
tran = (ruido_grave * 0.10 + ruido_medio * 0.025) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.13 * t)) * cid
L += tran; R += tran * 0.95
for at in [18.2, 20.0, 21.9, 23.6, 24.4, 27.5, 29.9, 32.6]:
    n = int(2.6 * SR); tt = np.arange(n) / SR
    motor = (np.sin(2 * np.pi * (70 + 12 * np.sin(tt * 3)) * tt) * 0.5 + bandnoise(n, 80, 900)) * np.sin(np.pi * tt / tt[-1]) ** 2
    pan = np.linspace(-0.8, 0.8, n) if rng.random() < .5 else np.linspace(0.8, -0.8, n)
    i = int(at * SR); j = min(N, i + n); m = motor[: j - i] * 0.06
    L[i:j] += m * np.sqrt((1 - pan[: j - i]) / 2); R[i:j] += m * np.sqrt((1 + pan[: j - i]) / 2)
# freio/ônibus (pneumático) quando o ônibus lotado aparece
n = int(0.55 * SR); add(bandnoise(n, 2500, 9000) * np.exp(-np.arange(n) / SR / 0.25), 25.35, 0.3, 0.06)

# interior (c7–c9) e campo: pássaros + vento leve + grilos no fim da tarde
inte = cena('c7', 'c9')
L += ruido_ar * 0.025 * inte; R += ruido_ar * 0.028 * inte
def passaro(f0):
    n = int(rng.uniform(0.07, 0.16) * SR); tt = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.sin(2 * np.pi * rng.uniform(16, 30) * tt)) * (1 + 0.3 * tt / tt[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.hanning(n)
for a, b, dens in [(34.3, 44.2, 0.55), (86.0, 87.6, 0.3), (87.6, 91.9, 0.25)]:
    for at in np.arange(a, b, 0.21):
        if rng.random() < dens:
            for k in range(rng.integers(1, 4)):
                add(passaro(rng.uniform(2500, 4300)), at + k * 0.13, pan=rng.uniform(-.8, .8), gain=rng.uniform(.018, .04))
# mugido na fazenda
n = int(1.1 * SR); tt = np.arange(n) / SR
mu = sum(np.sin(2 * np.pi * h * (118 + 10 * np.sin(np.pi * tt / tt[-1])) * tt) / h for h in range(1, 6)) * np.sin(np.pi * tt / tt[-1]) ** 1.5
add(mu * 0.5 + bandnoise(n, 100, 700) * 0.05, 42.0, -0.4, 0.05)

# cachoeira (c8) e água (c15): ruído branco filtrado forte
cach = janela(40.1, 41.5, 0.4)
L += (ruido_medio * 0.07 + ruido_agudo * 0.05) * cach; R += (ruido_medio * 0.07 + ruido_agudo * 0.06) * cach
rep = cena('c15') * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t))
L += ruido_medio * 0.022 * rep + ruido_grave * 0.03 * rep; R += ruido_medio * 0.024 * rep + ruido_grave * 0.03 * rep

# posto de saúde (c10): sala silenciosa, relógio de parede (tique-taque)
for at in np.arange(45.0, 51.4, 0.5):
    n = int(0.03 * SR); add(bandnoise(n, 2000, 6000) * np.exp(-np.arange(n) / SR / 0.004), at, 0.4, 0.035 if int(at * 2) % 2 else 0.025)
L += ruido_ar * 0.012 * cena('c10'); R += ruido_ar * 0.012 * cena('c10')

# mina (c11): motor diesel pesado do caminhão (aproxima-se), britador ao fundo
mina = cena('c11')
diesel = (np.sin(2 * np.pi * 42 * t) * 0.6 + np.sign(np.sin(2 * np.pi * 21 * t)) * 0.2 + ruido_grave * 0.6)
apro = np.clip((t - 51.5) / 6.5, 0, 1) ** 1.3
L += diesel * 0.06 * mina * (0.35 + 0.65 * apro); R += diesel * 0.06 * mina * (0.25 + 0.75 * apro)
L += ruido_medio * 0.015 * mina; R += ruido_medio * 0.015 * mina
# trovão/rumor grave quando o céu fica cinza ("porém")
n = int(2.4 * SR); add(bandnoise(n, 30, 160) * np.exp(-np.arange(n) / SR / 0.8), 56.4, 0, 0.12)

# tragédias (c12): vento triste, silêncio respeitoso
trist = cena('c12')
L += ruido_ar * 0.03 * trist * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t)); R += ruido_ar * 0.03 * trist * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t + 1))

# seca (c13): vento quente com rajadas, cigarras
seca = cena('c13')
raj = 0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * t) ** 2
L += ruido_ar * 0.05 * seca * raj; R += ruido_ar * 0.045 * seca * raj
cig = np.sin(2 * np.pi * 5200 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t))
L += cig * 0.006 * seca; R += cig * 0.004 * seca
# gota d'água no fim da seca ("água")
n = int(0.25 * SR); tt = np.arange(n) / SR
add(np.sin(2 * np.pi * (600 + 1400 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.08), 73.15, 0.1, 0.09)

# ---------------- passos (pousos reais da animação) ----------------
def passo(forte=1.0, terra=False):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    calc = bandnoise(n, 250 if not terra else 150, 3200 if not terra else 2200) * np.exp(-tt / 0.018) * 0.9
    baque = np.sin(2 * np.pi * (95 + rng.uniform(-10, 10)) * tt) * np.exp(-tt / 0.03) * 0.8
    ponta = np.zeros(n); k = int(0.075 * SR); m = n - k
    ponta[k:] = bandnoise(m, 400, 4500) * np.exp(-np.arange(m) / SR / 0.012) * 0.45
    raspa = bandnoise(n, 1500, 7000) * np.exp(-tt / (0.05 if not terra else 0.09)) * (0.05 if not terra else 0.16)
    return (calc + baque + ponta + raspa) * forte
pousos = json.load(open(os.path.join(AQUI, 'pousos.json')))
for p in pousos:
    terra = p['cena'] in ('c13',)
    g = {'c4': .16, 'c5': .14, 'c7': .3, 'c10': .3, 'c13': .22}.get(p['cena'], .2)
    add(passo(rng.uniform(.8, 1.0), terra), p['t'] - 0.004, pan=rng.uniform(-.1, .1), gain=g)

# ---------------- pontuações ----------------
def pop(at, g=0.06, f0=520):
    n = int(0.09 * SR); tt = np.arange(n) / SR
    add(np.sin(2 * np.pi * (f0 + 900 * tt / tt[-1]) * tt) * np.exp(-tt / 0.025), at, 0, g)
def whoosh(at, d=0.35, g=0.07, sobe=True):
    n = int(d * SR); tt = np.arange(n) / SR; src = rng.standard_normal(n)
    fc = (400 + 3200 * (tt / tt[-1]) ** 1.5) if sobe else (3600 - 3200 * (tt / tt[-1]) ** .7)
    y = np.zeros(n); a = 0.0
    for i in range(n):
        w = 2 * np.pi * fc[i] / SR; a += w * (src[i] - a) * 0.5; y[i] = a
    add(y / np.abs(y).max() * np.sin(np.pi * tt / tt[-1]) ** 2, at, 0, g)
def sino(f, d=0.9):
    n = int(d * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2.01 * f * tt)) * np.exp(-tt / 0.28) * np.minimum(1, tt / 0.004)

# transições de cena: whoosh leve
for k, (a, b) in C.items():
    if a > 0: whoosh(a - 0.22, 0.32, 0.035)
# C1: pin voando para MG + brilho
whoosh(3.6, 0.45, 0.06); [add(sino(f), 4.1 + i * .06, 0.4, .03) for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0])]
# C2: balões uai/trem/sô
for at in [9.5, 10.7, 11.48]: pop(at, 0.06)
# C3: mordida crocante + café servido
n = int(0.12 * SR); add(bandnoise(n, 900, 7000) * np.exp(-np.arange(n) / SR / 0.03), 14.56 + 0.45, 0, 0.12)
for k in range(5):
    n = int(0.06 * SR); add(bandnoise(n, 300, 2000) * np.exp(-np.arange(n) / SR / 0.02), 15.2 + k * 0.18, 0, 0.05)
n = int(1.2 * SR); tt = np.arange(n) / SR
add(bandnoise(n, 400, 3000) * np.sin(np.pi * tt / tt[-1]) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * tt)), 13.3, 0.45, 0.05)
# C4: buzina "bi-bi"
def buzina(at):
    for k in range(2):
        n = int(0.16 * SR); tt = np.arange(n) / SR
        s = np.sign(np.sin(2 * np.pi * 415 * tt)) * .5 + np.sign(np.sin(2 * np.pi * 523 * tt)) * .5
        add(s * np.minimum(1, tt / .01) * np.minimum(1, (tt[-1] - tt) / .02), at + k * 0.22, 0.4, 0.045)
buzina(23.72 + 0.2)
# C5: rótulos + preço subindo (ticks) + assalto (whoosh rápido + susto)
pop(27.0); pop(30.3, .05)
for k in range(8): pop(30.3 + k * 0.12, 0.025, 900 + k * 60)
whoosh(31.4, 0.3, 0.09); pop(31.75, 0.05, 300)
# C6: balança da desigualdade (rangido)
n = int(0.8 * SR); tt = np.arange(n) / SR
add(np.sin(2 * np.pi * (300 + 80 * np.sin(2 * np.pi * 3 * tt)) * tt) * bandnoise(n, 200, 1500) * np.hanning(n), 32.6, 0, 0.05)
# rótulos que aparecem
for at in [34.7, 38.9, 40.4, 41.5, 44.5, 48.2, 52.0, 56.7, 60.9, 61.6, 74.2, 82.4, 89.1]: pop(at, 0.04)
# C10: placa "VAGAS: 0" e porta fechada
pop(46.7, 0.06, 300)
# C11→C12: sino grave de alerta nas tragédias
for at in [60.84, 61.54]:
    n = int(2.0 * SR); tt = np.arange(n) / SR
    add((np.sin(2 * np.pi * 196 * tt) + .4 * np.sin(2 * np.pi * 392.7 * tt) + .2 * np.sin(2 * np.pi * 589 * tt)) * np.exp(-tt / 0.7), at, 0, 0.05)
# C13: caminhão-pipa (motor passando)
n = int(3.0 * SR); tt = np.arange(n) / SR
add((np.sin(2 * np.pi * 55 * tt) + bandnoise(n, 60, 500) * .6) * np.sin(np.pi * tt / tt[-1]) ** 2, 70.0, -0.3, 0.06)
# C14: contador 853 (ticks acelerando) + "ding"
tN, tM = 76.34 - 0.6, 78.24
k = 0.0
while True:
    at = tN + (tM - tN) * (k / 40) ** 0.7
    if at > tM: break
    pop(at, 0.018, 1200 + 400 * k / 40); k += 1
for i, f in enumerate([1318.5, 1568.0, 2093.0]): add(sino(f), tM + i * 0.05, 0, 0.04)
for i, at in enumerate([79.2, 79.5, 79.8, 80.1]): pop(at, 0.04, 600 - i * 60)
# C15: corrida no píer (madeira), pulo e splash
# v2: o protagonista antecipa parado no píer (sem corrida) → rangido da madeira no agachamento e no impulso
n = int(0.45 * SR); tt = np.arange(n) / SR
rang = np.sin(2 * np.pi * np.cumsum(220 + 90 * np.sin(2 * np.pi * 7 * tt)) / SR) * bandnoise(n, 300, 1800) * np.hanning(n)
add(rang, 85.77, 0, 0.05)
n = int(0.12 * SR); tt = np.arange(n) / SR
add(np.sin(2 * np.pi * 150 * tt) * np.exp(-tt / 0.04) + bandnoise(n, 300, 2500) * np.exp(-tt / 0.02) * .4, 86.10, 0, 0.09)
whoosh(86.12, 0.6, 0.05)
n = int(1.4 * SR); tt = np.arange(n) / SR
spl = bandnoise(n, 200, 6000) * np.exp(-tt / 0.25) + bandnoise(n, 60, 400) * np.exp(-tt / 0.12) * .8
add(spl, 86.87, 0.1, 0.22)
for k in range(10): add(sino(rng.uniform(900, 1800), 0.12) * .4, 87.0 + k * 0.08, rng.uniform(-.5, .5), 0.03)
# C16: pratos aparecendo
for i in range(6): pop(87.6 + .15 + i * .22, 0.04, 480 + i * 50)
# C17: balão de comentário, clique em seguir, sino final
pop(95.5, 0.06)
n = int(0.03 * SR); add(bandnoise(n, 1500, 6000) * np.exp(-np.arange(n) / SR / 0.005), 97.21, 0, 0.12)
for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]): add(sino(f), 97.3 + i * 0.07, 0, 0.035)
whoosh(99.5, 0.5, 0.05)

mixS = np.stack([L, R], 1)

# ---------------- trilha: violão dedilhado + baixo (original) ----------------
ML = np.zeros(N); MR = np.zeros(N)
def corda(f, d=1.6, brilho=0.5):
    n = int(d * SR); P = max(2, int(SR / f)); buf = rng.uniform(-1, 1, P); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % P]; buf[i % P] = (1 - brilho * .5) * .996 * (buf[i % P] + buf[(i + 1) % P]) / 2 + brilho * .5 * .996 * buf[i % P]
    return out * np.minimum(1, np.arange(n) / SR / 0.002)
BPM = 96; beat = 60 / BPM
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
maior = [[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]]   # C Am F G
menor = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [40, 47, 52, 55, 59], [45, 52, 57, 60, 64]]   # Am F Em Am
padrao = [1, 3, 2, 4, 3, 2, 4, 3]    # dedilhado em colcheias
cache = {}
def nota(m, d=1.6):
    if (m, d) not in cache: cache[(m, d)] = corda(hz(m), d)
    return cache[(m, d)]
tc = 0.0; compasso = 0
while tc < DUR - 0.5:
    triste = 56.4 <= tc < 73.8
    prog_ = menor if triste else maior
    acorde = prog_[compasso % 4]
    vol = 0.5 if triste else 1.0
    add(nota(acorde[0] - 12, 2.2) * .9, tc, -0.1, 0.10 * vol, (ML, MR))     # baixo
    for k, idx in enumerate(padrao):
        if triste and k % 2: continue
        add(nota(acorde[idx]), tc + k * beat / 2, 0.25 if idx % 2 else -0.25, 0.05 * vol, (ML, MR))
    tc += 4 * beat; compasso += 1
fadeM = np.clip(t / 1.0, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1)
ML *= fadeM; MR *= fadeM
mixM = np.stack([ML, MR], 1)

def salvar(x, nome, pico=0.5):
    x = x * (pico / (np.abs(x).max() + 1e-9))
    out = os.path.join(AQUI, nome)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', out],
                   input=(x * 32767).astype('<i2').tobytes(), check=True)
    print('✔', out)
salvar(mixS, 'sfx.wav', 0.6)
salvar(mixM, 'musica.wav', 0.6)
