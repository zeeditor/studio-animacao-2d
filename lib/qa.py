#!/usr/bin/env python3
"""
Controle de qualidade de um vídeo renderizado.

Uso:  python3 lib/qa.py video.mp4 [--esperado 1080x1920@30] [--duracao 61.2] [--folha] [--quadros 2.0,5.5]

Verifica: resolução, fps, codec H.264, yuv420p, áudio AAC 48 kHz, duração, quadros pretos,
congelamentos longos e loudness da trilha. --folha gera uma contact sheet (1 quadro/s) ao lado do vídeo,
--quadros extrai quadros em tempos específicos para inspeção visual (ler as imagens com a ferramenta Read).
Sai com código 1 se houver falha bloqueante.
"""
import argparse, json, os, re, subprocess, sys


def sh(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(v):
    r = sh("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", v)
    return json.loads(r.stdout)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--esperado", default="1080x1920@30")
    ap.add_argument("--duracao", type=float)
    ap.add_argument("--folha", action="store_true")
    ap.add_argument("--quadros")
    a = ap.parse_args()
    info = probe(a.video)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    falhas, avisos = [], []
    w, h, fps = re.match(r"(\d+)x(\d+)@([\d.]+)", a.esperado).groups()
    if (v["width"], v["height"]) != (int(w), int(h)):
        falhas.append(f"resolução {v['width']}x{v['height']} ≠ {w}x{h}")
    n, d = map(int, v["r_frame_rate"].split("/"))
    if abs(n / d - float(fps)) > 0.01:
        falhas.append(f"fps {n/d:.2f} ≠ {fps}")
    if v["codec_name"] != "h264": falhas.append(f"codec {v['codec_name']} ≠ h264")
    if v.get("pix_fmt") != "yuv420p": falhas.append(f"pix_fmt {v.get('pix_fmt')} ≠ yuv420p")
    if au is None: avisos.append("sem trilha de áudio")
    else:
        if au["codec_name"] != "aac": avisos.append(f"áudio {au['codec_name']} (esperado aac)")
        if au.get("sample_rate") != "48000": avisos.append(f"áudio {au.get('sample_rate')} Hz (esperado 48000)")
    if a.duracao and abs(dur - a.duracao) > 0.25:
        falhas.append(f"duração {dur:.2f}s ≠ {a.duracao:.2f}s")

    r = sh("ffmpeg", "-hide_banner", "-i", a.video, "-vf", "blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.001:d=2.5",
           "-an", "-f", "null", "-")
    pretos = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", r.stderr)
    for s, e in pretos:
        (avisos if float(s) == 0 or float(e) >= dur - 0.05 else falhas).append(f"quadro preto {s}–{e}s")
    for s in re.findall(r"freeze_start: ([\d.]+)", r.stderr):
        avisos.append(f"imagem congelada ≥2,5 s a partir de {s}s (intencional?)")
    if au is not None:
        r = sh("ffmpeg", "-hide_banner", "-i", a.video, "-af", "loudnorm=print_format=json", "-vn", "-f", "null", "-")
        m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
        if m:
            lufs = float(json.loads(m.group(0))["input_i"])
            if lufs < -20 or lufs > -11: avisos.append(f"loudness {lufs:.1f} LUFS (alvo ~ -14 a -16 para redes)")

    base = os.path.splitext(a.video)[0]
    if a.folha:
        cols = 6
        sh("ffmpeg", "-y", "-loglevel", "error", "-i", a.video, "-vf",
           f"fps=1,scale=216:-1,drawtext=text='%{{pts\\:hms}}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile={cols}x{max(1, int(dur // cols) + 1)}",
           "-frames:v", "1", base + ".folha.jpg")
        print("folha de contato:", base + ".folha.jpg")
    if a.quadros:
        for t in a.quadros.split(","):
            out = f"{base}.q{t}.png"
            sh("ffmpeg", "-y", "-loglevel", "error", "-ss", t, "-i", a.video, "-frames:v", "1", out)
            print("quadro:", out)

    print(f"{a.video}: {v['width']}x{v['height']} {n/d:.2f}fps {v['codec_name']}/{v.get('pix_fmt')} "
          f"{dur:.2f}s áudio={'%s %sHz' % (au['codec_name'], au.get('sample_rate')) if au else 'não'}")
    for f in falhas: print("  ✖", f)
    for x in avisos: print("  ⚠", x)
    if not falhas: print("  ✔ especificação técnica OK")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
