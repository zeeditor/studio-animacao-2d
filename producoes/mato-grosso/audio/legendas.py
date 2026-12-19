#!/usr/bin/env python3
"""Gera blocos de legenda (texto fiel à narração) alinhados aos tempos de palavra do Whisper.
Marcadores: *amarelo  !vermelho  +verde  ~ciano (destaque de palavras-chave)."""
import json, re, sys, unicodedata
base = sys.argv[1]
pal = json.load(open(f'{base}/audio/narracao.palavras.json'))
linhas = [l.strip() for l in open(f'{base}/roteiro/blocos_legenda.txt') if l.strip()]
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
CORES = {'*': 'am', '!': 'vm', '+': 'vd', '~': 'ci'}
i, blocos = 0, []
for l in linhas:
    ws = []
    for tok in l.split():
        cor = CORES.get(tok[0]); txt = re.sub(r'[*!+~]', '', tok)
        w = pal[i]
        assert norm(w['texto']) == norm(txt), (w, txt)
        ws.append({'inicio': w['inicio'], 'fim': w['fim'], 'texto': txt, 'cor': cor}); i += 1
    blocos.append({'palavras': ws})
assert i == len(pal), (i, len(pal))
# tempos: bloco começa no início da 1ª palavra; termina no início do próximo bloco,
# ou (se houver pausa > 0,45 s) 0,35 s após o fim estimado da última palavra
for k, b in enumerate(blocos):
    ws = b['palavras']
    b['inicio'] = max(0.0, round(ws[0]['inicio'] - 0.04, 3))
    nxt = blocos[k + 1]['palavras'][0]['inicio'] if k + 1 < len(blocos) else None
    fimFala = min(ws[-1]['fim'], ws[-1]['inicio'] + 0.9)
    if nxt is None: b['fim'] = round(fimFala + 0.6, 3)
    elif nxt - fimFala > 0.45: b['fim'] = round(min(fimFala + 0.35, nxt - 0.04), 3)
    else: b['fim'] = round(nxt - 0.04, 3)
    b['texto'] = ' '.join(w['texto'] for w in ws)
json.dump(blocos, open(f'{base}/audio/legendas_final.json', 'w'), ensure_ascii=False, indent=0)
def ts(t): h, r = divmod(t, 3600); m, s = divmod(r, 60); return f'{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)):03}'
with open(f'{base}/saida/mato-grosso.srt', 'w') as f:
    for k, b in enumerate(blocos, 1): f.write(f"{k}\n{ts(b['inicio'])} --> {ts(b['fim'])}\n{b['texto']}\n\n")
print(len(blocos), 'blocos;', i, 'palavras')
