# mato-grosso — "E se você nascesse no Mato Grosso?"

- **Skill:** animacao-2d-narrativa-cinematografica (o pedido citou `animacao-2d-narrativa`; não existe skill com esse nome exato — usada a de nome mais próximo)
- **Narração:** arquivo do ElevenLabs enviado pelo usuário (voz "Will"), 100,68 s, preservado intacto
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p CRF 16, AAC 48 kHz 192 kbps, -14 LUFS / TP ≤ -1,5 dBTP
- **Duração final:** 101,3 s (narração inteira + 0,6 s de respiro)

## Decisões técnicas
- **Motor:** página web com Canvas 2D desenhado proceduralmente por `seek(t)` (determinístico), capturada com `lib/capture.mjs`.
  Escolhido porque as 26 cenas precisam de muitos personagens, cenários e efeitos gerados por código, com câmera/paralaxe
  em perspectiva (`lib/web/escala.js`) e caminhadas com IK anatômica (`lib/web/locomocao.js`), num único arquivo de cena.
- **Transcrição:** Whisper `medium` local (`lib/transcrever.py`) → tempos por palavra; o texto das legendas é exatamente o narrado.
- **Legendas:** `roteiro/blocos_legenda.txt` (blocos curtos, marcadores de destaque) → `audio/legendas.py` alinha cada
  palavra aos tempos do Whisper (aborta se qualquer palavra divergir) → `audio/legendas_final.json` + `saida/mato-grosso.srt`.
  Anton (OFL) em caixa alta, contorno escuro, aparecimento progressivo palavra a palavra, destaque colorido em palavras-chave,
  máx. 2 linhas, faixa 1360–1520 px (acima da zona da interface de 400 px).
- **Áudio:** `audio/trilha.py` sintetiza a trilha (seções: gancho, calor, biomas, agro, tensão, natureza, reflexão, CTA) e os
  efeitos (passos, motores, sirene, splash, fogo, tosse, pratos, pássaros, cachoeira, pops/whooshes), com ducking pela voz.
  Normalização final: ganho linear + limitador (`audio/mix.wav`).
- **Personagens (fichas em `cenas/personagem.js`):** Davi (criança, 1,30 m, camiseta azul com sol amarelo, bermuda cáqui, tênis
  vermelho), Ana (mãe, 1,65 m, coque, blusa verde-água, saia azul-marinho, argolas douradas), José (pai, 1,75 m, chapéu de palha,
  bigode, camisa xadrez vermelha, jeans, botas). Folha de modelo: `cenas/folha.html`.
- **Validação:** `node lib/quadros.mjs producoes/mato-grosso/cenas/cena.html --validar` → ok (0 joelhos invertidos,
  deslizamento 0 px, extensão máx. 95,9 %; escala: porta 2,10 m, pai ÷ porta 0,83).
- **Lip-sync:** não há falas de personagens (narrador em off); as bocas atuam por expressão.

## Plano de cenas
| # | início | fim | narração | ação visual |
|---|--------|-----|----------|-------------|
| 01 | 0,00 | 2,42 | E se você nascesse no Mato Grosso | mapa do Brasil, MT acende, pino cai com impacto, push-in |
| 02 | 2,42 | 4,10 | como seria a sua vida? | Davi na estrada sob a placa MATO GROSSO, olha para os lados, coça a cabeça, "?" |
| 03 | 4,10 | 8,55 | Logo de cara… calor intenso | Davi caminha na rua quente (câmera acompanha), enxuga a testa, se abana, termômetro sobe |
| 04 | 8,55 | 14,00 | principalmente em Cuiabá… 40 graus | tilt da placa CUIABÁ, picolé derretendo, push-in no termômetro: 40 °C → "mais de 40" |
| 05 | 14,00 | 17,40 | terceiro maior estado do Brasil | Davi aponta o mapa na lousa, selo 3º, "MAIOR ESTADO" |
| 06 | 17,40 | 22,20 | Amazônia, Cerrado e Pantanal se encontram | pan pelos três biomas sincronizado às palavras, abertura mostrando os três |
| 07 | 22,20 | 27,25 | Dependendo da cidade… sua família poderia trabalhar | cidade pequena, família acena, pai sai andando para o trabalho |
| 08 | 27,25 | 33,98 | agronegócio… soja, milho e algodão | pai na lavoura, grua para cima, cartões SOJA/MILHO/ALGODÃO nas palavras |
| 09 | 33,98 | 37,78 | fazendas gigantescas | Davi na cerca; vista ampla das lavouras com pivôs, máquinas; espanto |
| 10 | 37,78 | 39,62 | máquinas agrícolas milionárias | colheitadeira gigante passa, Davi pequeno olha para cima, "R$ MILHÕES" |
| 11 | 39,62 | 43,02 | caminhonetes de luxo pelas ruas | duas caminhonetes passam, Davi acompanha com a cabeça |
| 12 | 43,02 | 48,15 | Mas toda essa riqueza não significa… | mansão → pan para casa simples; cores dessaturam; Davi entristece |
| 13 | 48,15 | 51,52 | desigualdade social | muro de condomínio x morro de casas simples; Davi olha os dois lados |
| 14 | 51,52 | 52,98 | violência urbana | noite, giroflex, mãe puxa Davi pela mão andando rápido |
| 15 | 52,98 | 54,62 | falta de infraestrutura | rua de terra, poste piscando, casa inacabada; Davi pula e cai na poça |
| 16 | 54,62 | 59,60 | atendimento médico… afastadas | mãe e Davi doente caminham; posto ao longe; câmera recua: "MUITO LONGE..." |
| 17 | 59,60 | 61,25 | meses de seca | chão rachado, árvores secas, calendário virando folhas de sol |
| 18 | 61,25 | 67,55 | queimadas… fumaça… respiração | fogo no horizonte, céu escurece, cinzas; Davi cobre o nariz e tosse |
| 19 | 67,55 | 73,95 | peixe de rio, arroz com pequi, farofa de banana | cozinha; pratos chegam em cada palavra; família feliz |
| 20 | 73,95 | 77,70 | lazer… cachoeiras | cachoeira animada; Davi salta, splash, volta à tona rindo |
| 21 | 77,70 | 79,22 | rios cristalinos | rio transparente com peixes, Davi boiando |
| 22 | 79,22 | 80,84 | Chapada dos Guimarães | paredões de arenito, véu d'água, família no mirante |
| 23 | 80,84 | 83,56 | paisagens… do Pantanal | entardecer, tuiuiús, jacaré, pai e Davi de barco |
| 24 | 83,56 | 92,25 | contraste: riqueza, diversidade, problemas | Davi pensativo; três painéis entram nas palavras-chave |
| 25 | 92,25 | 95,25 | E aí, você gostaria de nascer no Mato Grosso? | close de Davi, gesto de pergunta, "?" |
| 26 | 95,25 | 101,30 | Comenta… segue o perfil para não perder! | mapa com "?", balão de comentário, botão SEGUIR apertado, tchau |

## Revisões
- v1: legendas cobriam o corpo do Davi → chão subiu para y≈1345 e legendas foram para a faixa do chão.
- v1: placa, mansão e colheitadeira cortadas; calendário em branco; etiquetas da cozinha sobre os rostos → recompostos.
- v1: fumaça com `filter: blur` deixava o render lento → desenhada em baixa resolução com gradientes.
- v2 (refinamento visual completo, mesma narração/legendas/trilha/CTA):
  - Novo módulo `cenas/ambiente.js`: calçada e asfalto em perspectiva (juntas convergentes, manchas, remendos, meio-fio), tufos e pedrinhas em profundidade, rede elétrica com fiação, carros, vasos, cercas, varal, bicicleta, semáforo, toldos, banco, gato, gado, pássaros, folhas, partículas de luz, estrelas, lua, névoa (perspectiva aérea), raios de sol e passe de luz por cena (brilho da fonte, tonalidade, queda de luz no rodapé).
  - Primitivas mais ricas: morros com gradiente e relevo; árvores com copa em tufos e galhos; casas com telhado sombreado, textura, rodapé, batente, porta com almofadas, janela com cortina e reflexo, luminária, jardineira, ar-condicionado e vasos; prédios com platibanda, caixa d'água/antena, reflexos e sombra na base.
  - Personagens: sombra projetada alongada coerente com a direção do sol em cada cena; micro-movimentos de cabeça e balanço de peso quando parados (ruído determinístico). Identidade, cores e proporções inalteradas.
  - Câmera: deriva lenta "na mão" (≤6 px, 0,13°) sobre todas as cenas.
  - Cenas: ambientação específica em todas as 26 (ver código); corrigidas árvores fora de lugar nas cenas 20–22, faixa inferior vazia nas cenas 08, 10 e 11, trânsito encobrindo o Davi em Cuiabá.
  - Validação `--validar` ok (0 deslizamento, extensão < 96 %).
