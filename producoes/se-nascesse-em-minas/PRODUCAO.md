# se-nascesse-em-minas

- **Skill:** alpha-beta-4-0
- **Motor principal:** web (SVG procedural + eases do GSAP), capturado com `lib/capture.mjs`
- **Formato:** 1080×1920, 30 fps, H.264 yuv420p CRF 16, AAC 48 kHz, 100,9 s (narração 100,36 s + respiro)
- **Status:** entregue (render final + SRT)

## Decisões técnicas
- **Narração do usuário preservada intacta** (`audio/narracao.mp3`, ElevenLabs). Tempos por palavra via Whisper
  (`lib/transcrever.py`), corrigidos por `audio/corrigir_palavras.py` (aspas em “uai”, “trem”, “sô”, grafia de aluguéis
  etc.) → `narracao.palavras.json`, `.legendas.json`, `.srt`. Todas as cenas são ancoradas em palavras com `tw(palavra, n)`.
- **SVG procedural** porque todo o vídeo é personagem articulado + cenário ilustrado + infográfico: vetor nítido,
  determinístico, sem assets raster. Estáticos de cada cena vão para `<defs>` e são reutilizados por `<use>`.
- **Rig novo do protagonista oficial** (`cenas/personagem.js`): cabelo castanho bagunçado, olhos azuis, moletom
  verde‑azulado, calça escura, tênis; mãos tipo luva com dedos (relax/aberta/aponta/joia/punho/segura), 12 bocas
  (visemas), pálpebra superior pesada, expressões por sobrancelha. Secundários originais: vó, criança, ladrão,
  mulher da seca, fazendeiro, pescador.
- **Locomoção** só com `lib/web/locomocao.js` (`ikPerna`, `passosRegulares`, `criarPassos`), via `caminhada()` em
  `cenas/nucleo.js` (passo final junta os pés, quadril abaixa 34 px, braços em oposição).
- **Escala** só com `lib/web/escala.js`: 300 px/m, olho a 1,5 m, câmera a 12 m; protagonista medido pelo bbox
  (1,78 m); todo cenário autorado em metros com profundidade `d` e câmera `{x,y,z}` (zoom de lente, nunca
  personagem aumentado).
- **Legendas** em overlay HTML (Fredoka, OFL, versionada em `assets/fontes/`), 78 px, contorno 12 px, até 4 palavras/24
  caracteres, palavra ativa com pop e palavras‑chave em amarelo; faixa com topo em 1352 px (fora dos 400 px inferiores
  e dos 250 px superiores das interfaces de Shorts/Reels/TikTok).
- **Lip-sync** letra → visema sobre a duração real de cada palavra; boca fechada nos silêncios. Piscadas irregulares.
- **Áudio** (`audio/gerar_sfx.py`, tudo sintetizado, sem bancos de terceiros): passos nos pousos reais exportados da
  animação (`pousos.json` ← `window.__cena.pousos()`), ambiências por cena (fogão a lenha, trânsito, pássaros, cachoeira,
  relógio do posto, diesel da mina, vento seco/cigarras, represa), pontuações (pops, buzina, mordida, café, sinos,
  contador, splash, clique) e trilha de violão dedilhado (maior; menor e mais vazia em 56–74 s). Mix com `lib/mix.py`
  (ducking da música pela voz, −14 LUFS, TP −1,5 dB).

## Plano de cenas (beat → tempo → ação → técnica)
| # | início | fim | narração | ação visual |
|---|--------|-----|----------|-------------|
| C1 | 0,00 | 4,98 | "E se você… Minas Gerais?" | protagonista aponta para o espectador, depois para o mapa; pino voa até MG, que acende |
| C2 | 4,98 | 12,11 | "Desde pequeno… uai, trem e sô" | cozinha mineira: vó fala as expressões em balões, criança escuta |
| C3 | 12,11 | 17,10 | "pão de queijo… café… rotina" | à mesa: pega o pão de queijo, morde e mastiga; bule serve café |
| C4 | 17,10 | 26,28 | "Belo Horizonte… montanhas… trânsito… ônibus lotados" | tilt da serra para a rua; caminhada com câmera acompanhando; trânsito em camadas; ônibus LOTADO; buzina |
| C5 | 26,28 | 32,16 | "oportunidades… aluguéis caros, assaltos" | placa VAGAS, ALUGA‑SE com preço subindo, ladrão passa correndo |
| C6 | 32,16 | 34,16 | "desigualdade social" | torres de luxo × encosta, balança animada |
| C7 | 34,16 | 40,26 | "interior… cidades históricas" | caminhada na cidade colonial, plano aberto com igreja |
| C8 | 40,26 | 41,38 | "cachoeiras" | cachoeira em penhasco orgânico |
| C9 | 41,38 | 44,26 | "fazendas… rotina tranquila" | fazenda com vacas; cadeira de balanço e café, fazendeiro |
| C10 | 44,26 | 51,54 | "emprego… atendimento médico especializado" | VAGAS: 0, loja fechada, posto de saúde lotado, "especialista só a 200 km" |
| C11 | 51,54 | 59,92 | "potência mineral… porém… ambientais" | cava em bancadas, caminhão fora‑de‑estrada, poeira; céu acinzenta e rio fica barrento |
| C12 | 59,92 | 66,60 | "Mariana e Brumadinho… marcas profundas" | vale de lama, ruínas, cartões 2015/2019, protagonista triste com flores |
| C13 | 66,60 | 73,82 | "norte de Minas… seca… água" | chão rachado, mulher carrega lata d'água, caminhão‑pipa, gota |
| C14 | 73,82 | 82,06 | "853 municípios" | mapa com 853 pontos, contador, barras MG/SP/RS/BA |
| C15 | 82,06 | 87,60 | "sem litoral… cachoeiras, rios e represas" | píer na represa, corrida e pulo com splash, barco com pescador |
| C16 | 87,60 | 91,98 | "culinárias mais tradicionais" | mesa com tropeiro, frango com quiabo, tutu, doce, queijo |
| C17 | 91,98 | 100,90 | "E aí… comente… siga…" | CTA com lip-sync, balão de comentário, botão Seguir → Seguindo ✓ |

## Validação
- `node lib/quadros.mjs cenas/cena.html --validar`: **0 erros, 0 avisos**. Locomoção em C4, C5 (ladrão, −x), C7, C10, C13:
  deslizamento máx. 0 px, extensão máx. 98 %, 0 joelhos para trás (≈3.800 joelhos verificados). Escala: protagonista
  1,78 m; portas 2,1–2,3 m; casas 3,6 m; sobrado 6,4 m; caminhão fora‑de‑estrada 6,6 m — todos dentro de `REF`.
- Inspeção visual: folhas de contato de todas as cenas e tiras de 8 quadros das caminhadas (C7 e C13).
- Áudio: −14,4 LUFS integrado, pico −1,5 dBTP, voz ≈ 9 dB acima de todo o fundo (música + efeitos).

## Revisões
- Mãos refeitas como luvas (antes pareciam garras); franja sem contorno superior; tênis frontais desenhados sobre a calça.
- Cozinha/mesa/parede reescaladas para metros; mapa de C1 reduzido; mesa de C3 rebaixada para não cobrir o rosto.
- Serra com espaçamento de picos proporcional à altura (eliminou "listras" verticais).
- C5: removido deslize do personagem parado; placas reposicionadas. C9: rede trocada por cadeira de balanço.
- C10/C13/C15: personagens reenquadrados; câmera de C10 acompanha a caminhada.
- C11: cava reescrita (bancadas com borda irregular, rampa de acesso, névoa de poeira, sem céu entre bancadas),
  câmera mais próxima e personagem fora da faixa de legenda.
- C7: câmera elevada para a legenda não cobrir os pés na caminhada.
- Pós-render 1 (QA visual do MP4): C12 e C8 com o rosto sob a legenda → câmera reenquadrada; faixas sem chão na base
  de várias cenas → chão estendido até d = −11,5 m; rótulos de C5 removidos (sobrepunham a placa ALUGA‑SE).
- `__cena.validar()` passou a validar também a segunda caminhada de uma cena (`_andaL`); novo `__cena.pousos()`.

## v2 — refinamento profissional (a v1 fica intacta em `saida/v1/`)
Narração, história, falas, legendas (texto e tempos), CTA e trilha preservados. A saída nova é `saida/se-nascesse-em-minas-v2.mp4`.

### Bugs corrigidos na origem
- **Saltos de 1 quadro da câmera** (10,73 / 14,53 / 90,43 / 93,63 / 98,27 s). A causa era `f()` arredondar `scale()` em 0,1.
  Agora existe `fs()` com 4 casas, aplicado em todos os `scale(...)`.
- **Personagens deslizando com as pernas paradas**:
  - C11 e C12: o protagonista estava preso a `cam.x`. Agora fica em posição fixa no mundo, com pan de câmera menor.
  - C14: removido o lerp lateral.
  - C15: removida a "corrida" no píer, que tinha as pernas estáticas. Agora há antecipação agachada, gesto e pulo.
- **C12**: as flores do memorial acompanhavam a câmera. Agora são um memorial fixo no mundo, com vela de chama tremulante.
- **C14**: trecho congelado de cerca de 2 s. Agora a barra MG ganha um brilho e o personagem segue animado, sem sumir.
  A mão que apontava cobria o rótulo; os alvos do braço foram trocados.
- **C15**: a cabeça não emergia da água (fórmula errada). Corrigido. O barco esconde as pernas do pescador com o casco frontal.
  Splash enquadrado acima da legenda. SFX de passos de corrida trocados por rangido de madeira e impulso.
- **C9**: o fazendeiro agora oferece a xícara (o braço vai ao alvo) e o push-in ficou mais suave.

### Animação secundária (sistema `VIDA` em `nucleo.js`)
- Cada quadro também é avaliado em t−3f e t−6f. A partir disso, a velocidade e a aceleração do quadril e da cabeça
  geram o atraso do cabelo, o balanço do cordão do moletom, a respiração (squash) e microsacadas do olhar.
- A vegetação (copas, arbustos, capim, flores, folhas de vasos, réstia de alho) tem vento por quadro (`data-anim="vento"`).

### Cenários (novo módulo reutilizável `detalhes.js`)
- Piso tátil, bueiros, ladrilhos em perspectiva, manchas, lixeiras, hidrantes, vasos, pedras, capim, flores,
  postes com fiação, canteiros, bancos, água viva com reflexos, anéis na água, pássaros, partículas, raios de luz e papel de parede.
- Por cena:
  - C1 e C17: quarto com piso de tábuas, tapete, raios e poeira.
  - C2: relógio com ponteiro, prateleira com potes e réstia de alho.
  - C4: pedestres caminhando ao fundo, mobiliário urbano, primeiro plano com canteiros e bancos.
  - C5: pedestre e calçada rica.
  - C6: gramado em primeiro plano.
  - C7: vasos e bancos.
  - C8: névoa e pedras.
  - C9: capim e flores.
  - C10: casario ao fundo.
  - C11: marcas de pneu e cones.
  - C12: destroços.
  - C13: mandacarus e poeira.
  - C14: brilho e partículas.
  - C15: represa, juncos, barco e reflexos.

### Validação v2
- `--validar`: 0 erros e 0 avisos. Oito caminhadas (protagonista e pedestres), com deslizamento de 0 px, extensão de 98 % e 0 joelhos para trás.
- Prévia completa analisada por diferença de quadros (fora da faixa de legenda): 0 saltos, 0 congelamentos e 0 quadros pretos.
  Folhas de contato de amostras e dos pontos médios de todas as transições inspecionadas.
- Áudio remixado (só a troca de SFX em C15). No MP4 final, depois do AAC: −15,0 LUFS e pico real −1,9 dBTP. Houve um ajuste de −0,6 dB porque o AAC elevava o pico para −1,1 dBTP.
- MP4 final: QA técnico OK. A análise de diferença no arquivo final deu 0 pulos, 0 congelamentos e 0 quadros pretos.
