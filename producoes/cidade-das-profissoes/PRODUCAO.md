# Cidade das Profissões — Alfa TikTok

- **Formato:** 1080×1920, 30 fps, 2858 quadros (95,27 s), H.264 + AAC 48 kHz, ≈ -14,5 LUFS, pico -1,5 dBFS.
- **Motor:** desenho vetorial procedural em Canvas/Skia (`@napi-rs/canvas`), determinístico em t. Dependência instalada só nesta sessão, com `npm i --no-save @napi-rs/canvas @fontsource/anton`.
- **Narração:** arquivo do ElevenLabs intacto (só ganho no mix). Tempos por palavra: whisper `small`, texto corrigido em `cenas/voz.mjs`.
- **Trilha e efeitos:** originais, sintetizados em `audio/som.py`.

## Refazer
1. `python3 audio/som.py` gera `audio/mix.wav`.
2. Em `cenas/`: `node validar.mjs` e `node render.mjs F0 F1 parte.mp4` (dividir 0–2858 em partes paralelas).
3. Concatenar as partes e juntar `mix.wav` com ffmpeg.
4. Folha de quadros: `node render.mjs fotos saida.jpg t1,t2,...`.

## Revisões
- Placas encobertas, legendas, pombos sobre o carrinho, segurança pisando no prefeito, vassoura na frente do personagem, salto no início da corrida, borrão das transições.
- Marcha: joelhos invertidos 0, deslize 0 px, extensão máx. 98,5 %.

### Versão 2 — refinamento visual
- `luz.mjs`: direção de luz por cena (tabela `LUZ` em `video.mjs`), contraluz, sombra projetada da silhueta, reflexo no piso, névoa entre planos, desfoque de profundidade, brilho e grão.
- `det.mjs`: primeiro plano desfocado e objetos de cenário (folhas, poças, lustre, estante, pipas, holofotes etc.).
- `char.mjs`: olhar com microssacadas, cabeça que acompanha o olhar, balanço do corpo e respiração nas mãos.
- Correções da revisão: fumaça com contorno, texto centrado nas placas, herói sério nos primeiros socorros, transição dia/noite da chamada final sem cortes.
- Áudio, legendas, tempos e eventos ligados aos efeitos sonoros não mudaram.

## Capa
`node cenas/capa.mjs saida/capa.png` gera a capa 1080×1920; o texto cabe no recorte central 3:4 da grade do perfil.
