# casamento-obrigatorio

- **Skill:** alfa-tiktok (cartoon 2D, protagonista oficial)
- **Motor:** Node + `@napi-rs/canvas` (desenho vetorial 2D por código), quadros crus → ffmpeg
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p CRF 17, AAC 48 kHz 192 kbps, 99,8 s (2.994 quadros)

## Estrutura
- `cenas/core.mjs` base gráfica e câmera com paralaxe · `rig.mjs` personagens (IK, expressões, visemas, figurinos)
- `props.mjs` cenários, objetos, clima e veículos · `cenas.mjs` 32 planos e transições · `legendas.mjs`
- `capa2.mjs` capa atual (PNG 1080x1920, título e algemas dentro do recorte 3:4) · `capa.mjs` primeira versão
- `render.mjs` modos `quadros`, `folha` e `video` · `audio/trilha.py` música, efeitos, ambiências e mix

## Decisões
- Narração fornecida pelo usuário: sem corte nem mudança de velocidade; só ganho e limitador no mix.
- Tempos por palavra via Whisper; boca por visema × envelope da voz, só em quem está falando na cena.
- Trilha, efeitos e ambiências sintetizados em numpy, com ducking sob a voz (−14 LUFS).
- Camadas de fundo achatadas e canvas zerado a cada quadro (evita lentidão progressiva).

## Refazer
Dependem de arquivos fora do repositório: narração e transcrição (`audio/*.mp3|*.json`) e os desenhos
vetorizados da skill (`assets/*.json`, gerados por `assets/vetorizar.py`).

## Versão 2 — refinamento visual
- `adornos.mjs`: biblioteca de objetos e arquitetura (tetos, sancas, lareira, luminárias, tapetes, animais, vegetação).
- `decor.mjs`: por cena, camadas extras (fundo, meio, chão), elementos vivos, primeiro plano, sombra, reflexo, cor e brilho.
- `rig.mjs`: energia da voz move cabeça, sobrancelhas e mãos; luz de recorte, dobras de roupa, sombra projetada.
- `render.mjs`: acabamento de luz e cor antes das legendas; borrão contínuo nas transições laterais.
- Partículas não passam na frente dos rostos (`livre` em `props.mjs`). Narração, trilha, efeitos e tempos inalterados.
