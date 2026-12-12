# rua-surpresa-10s

- **Skill:** nenhuma (pedido do usuário: teste sem skill, só CLAUDE.md)
- **Motor principal:** web (SVG procedural + GSAP + Paper.js + PixiJS), capturado com `lib/capture.mjs`
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p CRF 16, AAC 48 kHz 192 kbps, 10,00 s
- **Status:** v2 entregue — pernas e escala corrigidas (render final verificado)

## Decisões técnicas
- **SVG procedural + GSAP:** personagem com rig próprio (IK de 2 ossos nas pernas, pés travados no
  mundo com pivô de calcanhar/ponta, rosto paramétrico, mãos articuladas). A atuação é um objeto de
  parâmetros (`ATU`) animado por uma timeline GSAP pausada e posicionada com seek.
- **Paper.js:** cabelo cacheado (união booleana de círculos) exportado como path.
- **PixiJS:** camada de partículas (poeira, pétalas de ipê, brilhos do objeto misterioso).
- **Movimento secundário:** molas amortecidas pré-calculadas (com 2 s de pré-rolagem) para cabelo,
  barra da camiseta, bolsa e inclinação do tronco. É determinístico.
- **Câmera:** parallax de 8 camadas; acompanha a caminhada, depois aproxima até plano médio.
- **Voz:** edge-tts `pt-BR-AntonioNeural`, gerada frase a frase (taxa +18 %, tom +10 Hz para soar
  mais jovem) e montada com respiros em `audio/montar_voz.py`; tempos por palavra → legendas e lip-sync.
- **Lip-sync:** visemas por letra distribuídos na duração real de cada palavra × envelope RMS da voz.
- **Efeitos sonoros:** sintetizados em numpy (`audio/gerar_sfx.py`): passos sincronizados com os
  pousos dos pés, raspada da parada, ambiente urbano (vento, trânsito, pássaros), brilho mágico, whoosh/pop.
- **Mix:** `lib/mix.py` (ducking + loudnorm), depois −0,5 dB no remux → −14,1 LUFS, pico −1,8 dBTP.
- **Fonte das legendas:** Fredoka (OFL), versionada em `assets/fontes/`.

## v2 — correção de pernas, escala e perspectiva
- **Joelhos invertidos:** a IK antiga (`ik2(..., -1)`) dobrava o joelho para TRÁS do sentido da caminhada.
  Agora as pernas usam `ikPerna` de `lib/web/locomocao.js` (joelho sempre à frente); ao virar para a câmera,
  o desvio do joelho e o tênis entram em escorço.
- **Deslizamento escondido:** a validação mostrou a perna de apoio a até 110 % do comprimento (a IK puxava
  o pé). Agora: passo de 250 u (≈ 0,48 m, ≈ 0,88 m/s), apoio ≈ 60 % do ciclo (balanço 0,42 s), quadril 18 u
  abaixo da altura em pé, giro na ponta de 0,55 rad. Resultado: 0 joelhos para trás em 2.402 verificações,
  deslizamento 0 px, extensão máxima 98,6 %. Tempos dos pousos inalterados (passos do áudio continuam sincronizados).
- **Escala:** antes a porta da casa tinha ~⅓ da altura do personagem. Agora tudo é autorado em metros com
  `lib/web/escala.js` (300 px/m, olho a 1,5 m, câmera a 12 m): personagem 1,76 m medido; porta 2,10 m;
  portão 2,10 m; muro 1,90 m; casas térreas com 3,2–3,3 m de parede; sobrado 6,4 m; poste 10 m;
  razão personagem ÷ portão = 0,84 (esperado 0,83).
- **Perspectiva:** profundidades (m) em `cenas/mundo.js` — postes −1,2 · personagem 0 · ipê 1,0 · muros e
  mercadinho 1,6 · quintal 3,0 · sobrado 3,2 · casas 4,6 · bairro alto 40. Cada camada usa `MUNDO.camada(cam, p)`
  (tamanho, paralaxe e linha do chão coerentes, horizonte comum). Calçada, guia, sarjeta e asfalto são desenhados
  em perspectiva a cada quadro (juntas convergindo).
- **Câmera:** plano geral na caminhada (z 1,0), aproximação ao perceber (z 1,22) e plano médio-longo na fala
  (z 2,2): o personagem fica maior pelo zoom, nunca por distorção de escala.
- **Validação:** `node lib/quadros.mjs producoes/rua-surpresa-10s/cenas/cena.html --validar`.

## Plano de cenas (beat → tempo → ação → técnica)
| # | início | fim | narração | ação visual | técnica |
|---|--------|-----|----------|-------------|---------|
| 1 | 0,00 | 2,66 | — | caminha pela rua (mercadinho, ipê, muros), câmera acompanha | ciclo com pés travados, parallax |
| 2 | 2,66 | 3,32 | — | olhos e depois cabeça percebem o brilho no portão Nº 127; desacelera, passo de parada | timeline GSAP, desaceleração do quadril |
| 3 | 3,38 | 4,50 | — | antecipação → susto ("!?"), mão na boca, inclina-se para ver | back.out, squash, FX |
| 4 | 4,50 | 5,45 | — | olhos → cabeça → tronco viram para a câmera; zoom para plano médio | sobreposição de ações |
| 5 | 5,09 | 5,97 | "Pera aí!" | mão levantada | lip-sync + legenda |
| 6 | 5,97 | 7,55 | "Você também viu aquilo?" | aponta o brilho | gesto 'aponta' |
| 7 | 7,55 | 8,84 | "Eu nunca imaginei encontrar" | mão no peito, balança a cabeça, abre os braços | |
| 8 | 8,84 | 10,0 | "algo assim por aqui!" | aponta o chão/aqui, sorriso final | |

## Revisões
- Cabelo com aspecto de capacete → cachos redistribuídos e recortes no crânio e na nuca.
- Mão parecendo garra → traços de separação mais suaves; coxas reduzidas; tronco alargado.
- Perna de balanço chutava alto → elevação 34 px, rotação de saída 0,45.
- Gestos de frente com cotovelo invertido → sinais corrigidos.
- Poste de primeiro plano cobria o rosto em 2,0 s → movido para x 1380.
- Sobrancelhas sob o cabelo → desenhadas por cima; raios de luz mais suaves.
- Na parada, os pés quase coincidiam (parecia uma perna só) → último passo pousa 75 px atrás e a
  desaceleração ficou mais curta (0,36 s), deixando a base aberta.
- Pico verdadeiro −1,3 dBTP → remux com −0,5 dB.

## Reproduzir
```bash
cd producoes/rua-surpresa-10s
python3 audio/montar_voz.py && python3 audio/gerar_sfx.py
python3 ../../lib/mix.py --voz audio/voz.wav --musica audio/sfx.wav --vol-musica 1.0 -o audio/mix.wav
cd ../.. && node lib/capture.mjs producoes/rua-surpresa-10s/cenas/cena.html -o producoes/rua-surpresa-10s/saida/rua-surpresa-10s.mp4 --workers 4 --audio producoes/rua-surpresa-10s/audio/mix.wav
```
