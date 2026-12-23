# E se você nascesse no Rio Grande do Sul?

- Skill: `animacao-2d-narrativa-cinematografica`
- Formato: 1080×1920, 30 fps, 123,87 s (duração integral da narração)
- Motor: Canvas 2D em Node (`@napi-rs/canvas`), determinístico por quadro, 4 processos paralelos

## Como gerar
`bash montar.sh` → `out/final.mp4`. Prévia de instantes: `node src/render.js quadros 1.5,31.9 out/q.png .4 2` (crie `out/` antes).

## Arquivos
- `src/core.js`: traço, câmera com paralaxe, personagens (`CAST`) e caminhada com pés travados
- `src/props.js`: cenários e objetos
- `src/cenas.js`: 43 cenas `[início, fim, transição, desenho]`, com eventos presos ao tempo da narração
- `src/render.js`: legendas, transições, acabamento e vídeo
- `src/legendas.py`: blocos de legenda a partir de `audio/tr.json` (transcrição Whisper com tempos)
- `src/ficha.js`: ficha dos personagens e validação da caminhada
- `audio/som.py`: música e efeitos sintetizados e mixagem (a voz recebe só ganho e limitador)

## Verificação
Legendas iguais às 275 palavras reconhecidas na mixagem; desvio da voz 4 ms; caminhada sem deslize; -14,7 LUFS. A mixagem foi conferida por medição, não por escuta.
