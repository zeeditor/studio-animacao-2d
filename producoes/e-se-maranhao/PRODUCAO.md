# E se você tivesse nascido no Maranhão?

- **Skill:** animacao-2d-narrativa-cinematografica (pedido: "animacao-2d-narrativa", nome inexistente → skill mais próxima)
- **Motor principal:** web (SVG procedural + `seek(t)`), capturado com `lib/capture.mjs`
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p CRF 16, AAC 48 kHz 192 kbps, +faststart
- **Duração:** 95,2 s (narração original 94,59 s + respiro final com fade)
- **Status:** renderizado e entregue

## Decisões técnicas
- Narração ElevenLabs original preservada (`audio/narracao_original.mp3`): sem cortes, sem mudança de velocidade/tom; só ganho linear (+6,4 dB) e silêncio no fim.
- Tempos de palavra: Whisper medium local (`audio/voz.palavras.json`). Correções só de grafia nas legendas (cuxá, Bumba-meu-boi, à, Lençóis Maranhenses).
- Legendas: `audio/legendas.py` → `cenas/legendas.js` + `saida/legendas.srt`; 66 blocos, máx. 2 linhas, Anton (OFL) caixa alta, palavras-chave coloridas, pop por palavra, faixa centro-inferior (y 1318–1568).
- Motor web: rig vetorial procedural (`cenas/boneco.js`) com expressões, bocas e poses; caminhadas com `ikPerna`/`criarPassos` (pé travado); mundo em cm via `criarMundo` + `registroEscala`.
- Trilha e SFX sintetizados em numpy (`audio/gerar_trilha.py`), originais; mix em `audio/mixar.sh` com sidechain da voz.
- Mix: −14,1 LUFS integrado, pico −1,6 dBFS; cama ~13 dB abaixo da voz durante a fala.

## Plano de cenas
| # | início | fim | narração | ação visual |
|---|--------|-----|----------|-------------|
| 1 | 0,0 | 2,8 | "E se você tivesse nascido…" | quarto, aponta para o espectador e para o mapa |
| 2 | 2,8 | 4,85 | "…no Maranhão?" | zoom no mapa, pin voa ao MA, reação de pulo |
| 3 | 4,85 | 8,9 | calor intenso | vira criança (puff), termômetro, picolé, suor |
| 4 | 8,9 | 10,9 | Bumba-meu-boi | festa noturna, boi dançando, fogueira |
| 5 | 10,9 | 14,5 | arroz de cuxá, peixe frito | mesa, criança morde o peixe |
| 6 | 14,5 | 19,8 | São Luís, cresceria | caminhada pelos casarões; cresce atrás da coluna |
| 7 | 19,8 | 20,85 | praias | praia, óculos, joinha |
| 8 | 20,85 | 28,36 | reggae, Jamaica brasileira / nem tudo maravilhas | radiola, casal dançando, neon; dessatura |
| 9 | 28,36 | 35,3 | riquezas / menores rendimentos | natureza → quadro de renda, carteira vazia |
| 10 | 35,3 | 44,6 | desemprego, salários, ruas, saneamento | "SEM VAGAS", moedas, estrada de terra, esgoto |
| 11 | 44,6 | 52,95 | assaltos, tráfico, desigualdade | rua noturna, sirene, prédios × palafitas |
| 12 | 52,95 | 60,45 | interior: agricultura, pesca, programas sociais | família na roça, canoa, cartão de benefício |
| 13 | 60,45 | 71,6 | Lençóis Maranhenses | panorama de dunas e lagoas, mergulho |
| 14 | 71,6 | 78,4 | franceses / português | sépia: naus, bandeiras trocando |
| 15 | 78,4 | 86,3 | indígenas, africanas, europeias, cultura única | medalhões que se fundem, festa |
| 16 | 86,3 | 89,75 | você trocaria seu estado? | close pensando, balança |
| 17 | 89,75 | 95,2 | comente / siga o perfil | balão de comentário, botão seguir, mapa com "?" |

## Revisões
- Escala: proporções mestre reduzidas (adulto ~1,75 m); validação de escala 0 erros.
- Reenquadramento geral: personagens ~700 px, rostos acima da faixa de legenda.
- Ajustes de posição: termômetro, placa São Luís, neon, quadro de renda, close de salário, panorama, cena histórica, CTA.
- Validação `--validar`: locomoção 0 px de deslizamento, extensão máx. 96,3 %, 0 joelhos invertidos.

## Revisão v2 — refinamento cinematográfico (2026-12-14)
- Novo módulo `cenas/ambiente.js`:
  - Luz: raios volumétricos, gradação de cor por cena, névoa, filtros de luz (noite, fogo).
  - Profundidade: desfoque de profundidade em três níveis.
  - Atmosfera: partículas (poeira, brasas, areia ao vento, chuva), bokeh, estrelas, lua, fogos.
  - Vida no cenário: pássaros, gaivotas, pombos, galinhas, gato, cachorro, capim e árvores ao vento, varal, fios com passarinhos, multidão dançando.
  - Objetos de cena: vasos, floreiras, lampiões, cerca, cortinas, tapete, prateleiras, ventilador, poças, pedrinhas.
- Câmera na mão sutil e determinística em todas as cenas (`cam0` com deriva por `wob`).
- Texturas globais definidas (`#textura` de reboco, que antes era referenciado sem existir, `#txAreia`, `#txMadeira`). Casas ganharam telhas e reboco no modelo mestre.
- Correção de ordem de desenho: objetos de 1–3 m de profundidade (cerca, animais, vasos, fachada da loja, casa da família) agora são desenhados depois do plano do chão e pousam na própria linha de chão.
- Cenas reconstruídas ou enriquecidas: todas as 17. Destaques:
  - S1/S16: sala completa, reutilizada desfocada no fechamento para dar continuidade.
  - S2: quadro de cortiça e rota do pin.
  - S4: festa noturna com fogueira e brasas.
  - S5: cozinha com azulejos.
  - S9: sala do quadro de renda.
  - S10: loja com toldo, close com bokeh, rua de terra com cerca e galinhas.
  - S11: rua noturna com cone de luz, viela com reflexos da sirene.
  - S12: pesca ao entardecer com reflexo do sol.
  - S15: palco com chita.
- Personagens, narração, legendas, trilha e SFX inalterados. Validação (`--validar`): 0 erros de locomoção e escala.
