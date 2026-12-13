#!/usr/bin/env python3
"""Gera blocos de legenda (máx. 2 linhas) a partir dos tempos por palavra do Whisper, com correções de grafia
(sem alterar o que é falado) e palavras de destaque. Saída: cenas/legendas.js e saida/legendas.srt"""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/voz.palavras.json"))
fix = {"coxá": "cuxá", "Bumba": "Bumba-meu-boi", "-meu": None, "-boi": None, "lençóis": "Lençóis", "maranhenses,": "Maranhenses,"}
pal = []
for i, w in enumerate(W):
    t = w["texto"]
    if t in fix:
        if fix[t] is None:
            pal[-1]["fim"] = w["fim"]; continue
        t = fix[t]
    if t == "a" and i > 0 and W[i-1]["texto"] == "rendeu": t = "à"
    pal.append({"inicio": w["inicio"], "fim": w["fim"], "texto": t})
DEST = {  # palavra (sem pontuação, minúscula) → cor
  "maranhão": "#FFD23F", "calor": "#FF8A3D", "intenso": "#FF8A3D", "bumba-meu-boi": "#FFD23F", "cuxá": "#7CD67A", "frito": "#FF8A3D",
  "são": "#FFD23F", "luís": "#FFD23F", "casarões": "#6FB7FF", "praias": "#6FD6FF", "reggae": "#7CD67A", "jamaica": "#7CD67A", "brasileira": "#7CD67A",
  "maravilhas": "#FF5A4E", "menores": "#FF5A4E", "rendimentos": "#FF5A4E", "desemprego": "#FF5A4E", "salários": "#FF5A4E", "pavimentação": "#FF5A4E",
  "saneamento": "#FF5A4E", "assaltos": "#FF5A4E", "tráfico": "#FF5A4E", "desigualdade": "#FF5A4E", "agricultura": "#7CD67A", "pesca": "#6FD6FF",
  "sociais": "#FFD23F", "lençóis": "#6FE3E0", "maranhenses": "#6FE3E0", "dunas": "#FFF3C4", "lagoas": "#6FE3E0", "franceses": "#6FB7FF",
  "português": "#7CD67A", "indígenas": "#FF8A3D", "africanas": "#FFD23F", "europeias": "#6FB7FF", "única": "#FFD23F", "próximo": "#FFD23F", "comente": "#FFD23F", "siga": "#FFD23F",
}
def chave(t): return re.sub(r"[^\wà-úÀ-Ú-]", "", t.lower())
for p in pal: p["cor"] = DEST.get(chave(p["texto"]))
# segmentação: quebra em pontuação forte, pausas > 0,35 s ou quando passar de ~30 caracteres
MAXC = 30
FRACAS = {'no','de','do','o','os','a','à','e','em','da','são','uma','um','seu','com','por','as','pelos','pelas','pela','que','ao','lençóis','jamaica','para','sua','das','estado','pelo'}
blocos, cur = [], []
def fecha():
    global cur
    if cur: blocos.append(cur); cur = []
for i, p in enumerate(pal):
    if cur:
        txt = " ".join(x["texto"] for x in cur + [p])
        gap = p["inicio"] - cur[-1]["fim"]
        if gap > 0.35 or re.search(r"[.?!]$", cur[-1]["texto"]) or (re.search(r",$", cur[-1]["texto"]) and len(" ".join(x["texto"] for x in cur)) > 14):
            fecha()
        elif len(txt) > MAXC:
            leva = []
            while len(cur) > 2 and cur[-1]["texto"].lower() in FRACAS:
                leva.insert(0, cur.pop())
            fecha(); cur = leva
    cur.append(p)
fecha()
# linhas: divide o bloco em 2 linhas equilibradas se > 16 caracteres
out = []
for b in blocos:
    txt = " ".join(x["texto"] for x in b)
    linhas = [len(b)]
    if len(txt) > 16 and len(b) > 1:
        best, bi = 1e9, 1
        for k in range(1, len(b)):
            a = len(" ".join(x["texto"] for x in b[:k])); c = len(" ".join(x["texto"] for x in b[k:]))
            if max(a, c) < best: best, bi = max(a, c), k
        linhas = [bi, len(b)]
    out.append({"inicio": b[0]["inicio"], "fim": b[-1]["fim"], "quebra": linhas[0] if len(linhas) > 1 else None,
                "palavras": [{"t": x["texto"], "i": x["inicio"], "f": x["fim"], **({"c": x["cor"]} if x["cor"] else {})} for x in b]})
# saída: cada bloco fica até o início do próximo (máx. +0,6 s após a última palavra)
for i, b in enumerate(out):
    nxt = out[i + 1]["inicio"] if i + 1 < len(out) else 1e9
    b["saida"] = round(min(nxt, b["fim"] + 0.6), 3)
os.makedirs(f"{D}/../saida", exist_ok=True)
open(f"{D}/../cenas/legendas.js", "w").write("// gerado por audio/legendas.py\nexport const BLOCOS = " + json.dumps(out, ensure_ascii=False) + ";\n")
def ts(s): h, r = divmod(s, 3600); m, r = divmod(r, 60); return f"{int(h):02}:{int(m):02}:{int(r):02},{int(round((r % 1) * 1000)):03}"
with open(f"{D}/../saida/legendas.srt", "w") as fo:
    for i, b in enumerate(out, 1):
        ws = [w["t"] for w in b["palavras"]]; q = b["quebra"]
        txt = " ".join(ws[:q]) + "\n" + " ".join(ws[q:]) if q else " ".join(ws)
        fo.write(f"{i}\n{ts(b['inicio'])} --> {ts(b['saida'])}\n{txt}\n\n")
print(len(out), "blocos; maior linha:", max(max(len(" ".join(w['t'] for w in b['palavras'][:b['quebra'] or 99])), len(" ".join(w['t'] for w in b['palavras'][b['quebra'] or 99:]))) for b in out))
for b in out: print(f"{b['inicio']:6.2f} {' '.join(w['t'] for w in b['palavras'])}")
