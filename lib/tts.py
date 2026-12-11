#!/usr/bin/env python3
"""
Narração (TTS) em português + tempos por palavra + legendas (SRT e JSON) para animação.

Uso:
  python3 lib/tts.py roteiro.txt -o producoes/x/audio/narracao [--voz pt-BR-AntonioNeural]
                     [--taxa +0%] [--tom +0Hz] [--max-chars 32] [--max-palavras 6]
  python3 lib/tts.py --vozes            # lista vozes pt-BR / pt-PT
  python3 lib/tts.py --legendas-de palavras.json -o saida   # só reagrupa legendas

Saídas (prefixo -o):  .mp3  .palavras.json  .legendas.json  .srt
 - .palavras.json : [{inicio, fim, texto}]  (segundos) — base para lip-sync e acentos de animação
 - .legendas.json : [{inicio, fim, texto, palavras:[...]}] — consumido por lib/web/cena.js e src/remotion/Legendas.tsx

Observações do ambiente:
 - O proxy do container exige a CA em /root/.ccr/ca-bundle.crt (aplicada automaticamente abaixo).
 - Se o usuário fornecer a narração, NÃO gerar TTS: use o áudio dele (e, se precisar de tempos,
   transcreva com whisper — ver scripts/instalar-whisper.sh).
"""
import argparse, asyncio, json, os, re, ssl, sys

CA = "/root/.ccr/ca-bundle.crt"


def _ssl_patch():
    import edge_tts.communicate as c
    if os.path.exists(CA):
        ctx = ssl.create_default_context(cafile=CA)
        c.SSL_CTX = ctx
        try:
            import edge_tts.voices as v
            v.SSL_CTX = ctx
        except Exception:
            pass


async def sintetizar(texto, voz, taxa, tom, prefixo):
    import edge_tts
    _ssl_patch()
    com = edge_tts.Communicate(texto, voz, rate=taxa, pitch=tom, boundary="WordBoundary")
    palavras = []
    with open(prefixo + ".mp3", "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                ini = ch["offset"] / 1e7
                palavras.append({"inicio": round(ini, 3), "fim": round(ini + ch["duration"] / 1e7, 3), "texto": ch["text"]})
    return palavras


def _anexar_pontuacao(palavras, texto):
    """edge-tts devolve palavras sem pontuação; recupera-a do texto original para as legendas."""
    tokens = texto.split()
    j = 0
    for p in palavras:
        alvo = re.sub(r"\W", "", p["texto"].lower())
        while j < len(tokens):
            t = tokens[j]; j += 1
            if re.sub(r"\W", "", t.lower()) == alvo or alvo in re.sub(r"\W", "", t.lower()):
                p["texto"] = t
                break
    return palavras


def agrupar(palavras, max_chars=32, max_palavras=6, pausa=0.45):
    """Agrupa palavras em blocos legíveis: quebra em pontuação forte, pausas, limite de caracteres/palavras."""
    blocos, atual = [], []
    def fechar():
        if atual:
            blocos.append({"inicio": atual[0]["inicio"], "fim": atual[-1]["fim"],
                           "texto": " ".join(p["texto"] for p in atual), "palavras": list(atual)})
            atual.clear()
    for i, p in enumerate(palavras):
        if atual:
            txt = " ".join(x["texto"] for x in atual + [p])
            if len(txt) > max_chars or len(atual) >= max_palavras or p["inicio"] - atual[-1]["fim"] > pausa:
                fechar()
        atual.append(p)
        if re.search(r"[.!?;:…]$", p["texto"]) or (re.search(r",$", p["texto"]) and len(atual) >= 3):
            fechar()
    fechar()
    # estende cada bloco até o próximo (sem piscar) com teto de 0,6 s de folga
    for a, b in zip(blocos, blocos[1:]):
        a["fim"] = round(min(b["inicio"], a["fim"] + 0.6), 3)
    if blocos:
        blocos[-1]["fim"] = round(blocos[-1]["fim"] + 0.5, 3)
    return blocos


def srt(blocos):
    def ts(s):
        ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f"{h:02}:{m:02}:{s:02},{ms:03}"
    return "\n".join(f"{i}\n{ts(b['inicio'])} --> {ts(b['fim'])}\n{b['texto']}\n" for i, b in enumerate(blocos, 1))


def salvar_legendas(palavras, prefixo, max_chars, max_palavras):
    blocos = agrupar(palavras, max_chars, max_palavras)
    json.dump(palavras, open(prefixo + ".palavras.json", "w"), ensure_ascii=False, indent=1)
    json.dump(blocos, open(prefixo + ".legendas.json", "w"), ensure_ascii=False, indent=1)
    open(prefixo + ".srt", "w").write(srt(blocos))
    return blocos


async def listar_vozes():
    import edge_tts
    _ssl_patch()
    for v in await edge_tts.list_voices():
        if v["Locale"].startswith("pt-"):
            print(f"{v['ShortName']:28} {v['Gender']:7} {', '.join(v.get('VoiceTag', {}).get('VoicePersonalities', []))}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("roteiro", nargs="?")
    ap.add_argument("-o", "--out")
    ap.add_argument("--voz", default="pt-BR-AntonioNeural")
    ap.add_argument("--taxa", default="+0%")
    ap.add_argument("--tom", default="+0Hz")
    ap.add_argument("--max-chars", type=int, default=32)
    ap.add_argument("--max-palavras", type=int, default=6)
    ap.add_argument("--vozes", action="store_true")
    ap.add_argument("--legendas-de")
    a = ap.parse_args()
    if a.vozes:
        return asyncio.run(listar_vozes())
    if a.legendas_de:
        palavras = json.load(open(a.legendas_de))
        salvar_legendas(palavras, a.out, a.max_chars, a.max_palavras)
        return print("legendas regeneradas")
    if not a.roteiro or not a.out:
        ap.error("informe roteiro e -o")
    texto = open(a.roteiro, encoding="utf-8").read().strip() if os.path.exists(a.roteiro) else a.roteiro
    texto = re.sub(r"\s+", " ", texto)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    palavras = asyncio.run(sintetizar(texto, a.voz, a.taxa, a.tom, a.out))
    if not palavras:
        sys.exit("TTS não retornou tempos de palavra")
    palavras = _anexar_pontuacao(palavras, texto)
    blocos = salvar_legendas(palavras, a.out, a.max_chars, a.max_palavras)
    print(f"✔ {a.out}.mp3  {palavras[-1]['fim']:.2f}s  {len(palavras)} palavras  {len(blocos)} legendas")


if __name__ == "__main__":
    main()
