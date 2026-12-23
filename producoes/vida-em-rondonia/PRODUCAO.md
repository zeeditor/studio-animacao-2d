# E se você nascesse em Rondônia? — curta 2D vertical
- **Skill:** animacao-2d-narrativa-cinematografica · 1080×1920 · 30 fps · 119,07 s (duração integral da narração)
- **Motor:** Canvas 2D determinístico (`cenas/`), quadro = função pura do tempo → `cenas/render.mjs` → FFmpeg
- **Áudio:** `audio/narracao.mp3` (ElevenLabs, original; só ganho constante na mix). Trilha e efeitos originais sintetizados em `audio/som.py`
- **Legendas:** transcrição Whisper local por palavra, ajustada às pausas medidas no sinal (`roteiro/preparar.py`)

## Ficha de continuidade
| Personagem | Traços fixos |
|---|---|
| Menino ("você") | cachos castanho-escuros, camiseta amarela com faixa azul e estrela, short verde, tênis e pulseira vermelhos |
| Mãe | cabelo longo, blusa coral florida, saia verde-água, brincos dourados |
| Pai | chapéu de palha, bigode, camisa xadrez vermelha, jeans, cinto |
| Avô | quepe ferroviário, barba branca, óculos, colete marrom |

Paleta: dias saturados → sépia/vermelho (ferrovia) → festa → fumaça/laranja e noite azul (problemas) → pôr do sol e verdes (belezas).

## Decupagem
56 planos em `cenas/shots.js`: cada `S(início, fim, transição, desenho)` usa os tempos reais da narração.

## Refazer
1. `python3 roteiro/preparar.py brazil-states.geojson` (codeforamerica/click_that_hood)
2. `python3 audio/som.py 4.5`
3. na raiz do repo: `node producoes/vida-em-rondonia/cenas/render.mjs saida.mp4 0 3572 gpu`

## Versão 2 — refino visual
Áudio, texto e tempos das legendas, decupagem e desenho dos personagens inalterados.
- `cenas/luz.js`: luz e sombra por personagem (volume, contorno de luz interno, sombra projetada na direção do sol), texturas pintadas, foco, gradação por plano, respiração de câmera, atuação secundária.
- `cenas/props.js`: biblioteca de natureza, arquitetura e mobiliário.
- `cenas/ambientes.js`: mata, rua, pasto, interiores, cozinha, mapa e áreas degradadas refeitos em 5 a 8 camadas; escala urbana corrigida (porta ≈ 490 px a 240 px/m).
- `cenas/detalhes.js`: cenografia exclusiva por plano (`DR[início]`), água, fogo, primeiro plano desfocado.
- Render da v2: `CRF=17 node producoes/vida-em-rondonia/cenas/render.mjs saida.mp4 0 3572 cpu`; o áudio é copiado sem recodificar da v1.
