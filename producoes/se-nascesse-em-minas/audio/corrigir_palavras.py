"""Corrige a grafia da transcrição (Whisper) para o texto do roteiro, preservando os tempos, e regera legendas."""
import json, sys, os
sys.path.insert(0, 'lib')
from tts import salvar_legendas
pre = 'producoes/se-nascesse-em-minas/audio/narracao'
w = json.load(open(pre + '.palavras.json'))
out = []
i = 0
while i < len(w):
    x = dict(w[i])
    if x['texto'] == 'o' and i + 1 < len(w) and w[i + 1]['texto'] == 'AI,':
        x = {'inicio': x['inicio'], 'fim': w[i + 1]['fim'], 'texto': '“uai”,'}; i += 1
    fix = {'trem': '“trem”', 'Sô,': '“sô”.', 'anuguéis': 'aluguéis', 'especializado,': 'especializado', 'Brasil,': 'Brasil.', 'porém,': 'Porém,', 'próximo.': 'próximo!'}
    x['texto'] = fix.get(x['texto'], x['texto'])
    if x['texto'] == 'e' and out and out[-1]['texto'] == '“sô”.': x['texto'] = 'E'
    out.append(x); i += 1
salvar_legendas(out, pre, 24, 4)
print(len(out), 'palavras')
