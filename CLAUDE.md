# Estúdio de Animação 2D — instruções permanentes

Este repositório é a infraestrutura de produção de animações (principalmente 2D, verticais, narradas)
do usuário no Claude Code Web. Tudo aqui vale para **toda** sessão e **toda** produção. Não peça ao
usuário para explicar de novo as ferramentas: as regras abaixo já dizem como e quando usar cada uma.

Responda ao usuário em **português do Brasil**.

---

## 1. Início de sessão (automático)

- O hook `.claude/hooks/session-start.sh` roda sozinho a cada sessão: instala/restaura `node_modules`
  (via `package-lock.json`) e os pacotes Python (`requirements.txt`) apenas quando algo mudou,
  e exporta `CHROMIUM_PATH` e `REMOTION_BROWSER` apontando para o Chromium do container.
- **Não** rode `npx playwright install`, `npx remotion browser ensure` nem instale outro navegador.
  O Chromium certo já está em `/opt/pw-browsers` (Playwright 1.63.0 ↔ chromium-1243).
- O hook roda **em primeiro plano (síncrono)**: a sessão só começa depois que as dependências terminam
  de instalar. Mantenha assim; não converta para modo assíncrono.
- O Whisper é **opcional** e não é instalado automaticamente (≈2 GB): instale só quando for preciso
  transcrever uma narração fornecida (`bash scripts/instalar-whisper.sh`).
- Se algo parecer quebrado: `npm run doctor`. Se faltar dependência: `npm install` e
  `python3 -m pip install -r requirements.txt`. Teste geral de todos os motores: `npm run testar`.
- Nova dependência? Instale com versão exata (`npm install --save-exact pacote@x.y.z` ou fixe em
  `requirements.txt`) para que futuras sessões a restaurem sozinhas, e faça commit do `package-lock.json`.

## 2. Skills: universais, nenhuma é a principal

- O usuário tem várias skills de estilo/produção (hoje: `tudo-em-60`, `alpha-beta-3-0`, `skill-mascaras`,
  `animacao-3d-explicativa`, `animacao-narrativa`, `animacao-2d-narrativa-cinematografica`) e vai
  adicionar outras. **Nenhuma é padrão ou obrigatória.** Este repositório não favorece nenhuma.
- Em cada produção, use **a skill que o usuário indicar** (invoque-a com a ferramenta Skill e leia
  SKILL.md + todas as referências/módulos/exemplos que ela mandar ler antes de produzir).
- Se o usuário não indicar skill, pergunte qual usar quando o estilo for ambíguo; se ele disser que não
  quer skill, siga só este documento.
- **Precedência:** pedido explícito do usuário > skill indicada (identidade visual, formato, ritmo,
  personagens, regras) > este CLAUDE.md (padrões técnicos e de qualidade) > preferências próprias.
  Se a skill pedir outra resolução, fps, motor (ex.: 3D) ou estilo de legenda, a skill vence.
- Nunca misture identidade visual de skills diferentes numa mesma produção, a não ser que o usuário peça.
- Personagens, cenários e marcas devem ser **originais** (ou do próprio usuário); referências servem
  para gramática visual, não para cópia.

## 3. Ferramentas e quando usar cada uma

Escolha pela necessidade artística do roteiro, **não** por estar instalada. Combine quando fizer sentido.
Antes de escrever código com uma API que você não tem certeza da versão atual, consulte a
documentação via **Context7** (`resolve-library-id` → `query-docs`).
**Se o Context7 estiver indisponível** (erro de cota, login ou falha), não insista: use a documentação
local das bibliotecas instaladas, que corresponde exatamente às versões fixadas:
- tipos e assinaturas: `node_modules/<pacote>/**/*.d.ts` (ex.: `node_modules/@remotion/cli/dist/config/index.d.ts`,
  `node_modules/pixi.js/dist/pixi.js.d.ts`, `node_modules/paper/dist/paper.d.ts`, `node_modules/gsap/types/`);
- READMEs e exemplos: `node_modules/<pacote>/README.md`, `node_modules/three/examples/jsm/`;
- ajuda de CLI: `npx remotion render --help`, `npx remotion still --help`;
- verificação rápida de exports: `node -e "console.log(Object.keys(require('remotion')))"`.
Diga ao usuário o que não pôde ser conferido em documentação atualizada.

| Necessidade | Ferramenta preferida | Por quê |
|---|---|---|
| Personagens vetoriais articulados, rigs com pivôs, expressões, lip-sync por troca de bocas, cenários ilustrados, infográficos, morph e "desenho" de traços | **SVG + GSAP** (`templates/gsap-svg`) | Vetor nítido em qualquer escala, timelines precisas, eases ricos, MorphSVG/DrawSVG/MotionPath (todos gratuitos no GSAP 3.13+) |
| Montagem de vídeo longo com muitas cenas, sequências, transições, áudio, legendas, props/dados, reaproveitamento por componentes | **Remotion** (`src/remotion`) | Linha do tempo por quadro em React, `<Sequence>`/`<Series>`, `@remotion/transitions`, render paralelo e mux de áudio integrado |
| Muitas partículas/sprites, filtros (blur, glow, displacement), texturas raster, efeitos de luz, multidões | **PixiJS v8** (`templates/pixi`) | WebGL acelerado; render manual por quadro |
| Geometria vetorial procedural: booleanas, offsets, curvas suaves, formas orgânicas, simplificação, interseções, traço "à mão" | **Paper.js** (`templates/paper`) | Modelo de cena vetorial com operações geométricas que SVG puro não oferece |
| 3D (somente quando a skill/roteiro pedir) | **Three.js** (`templates/three`) | Low-poly, câmera, luz e sombra; ex.: `animacao-3d-explicativa` |
| Gerar assets estáticos offline (texturas, fundos pré-renderizados, padrões, máscaras) | **Pillow / pycairo** | Rápido, sem navegador |
| Capturar quadros, inspecionar visualmente, testar páginas | **Playwright + Chromium** (`lib/capture.mjs`) | Captura determinística quadro a quadro |
| Codificar, concatenar, mixar, normalizar, extrair quadros | **FFmpeg** (`lib/mix.py`, `lib/qa.py`) | Padrão da indústria |
| Narração sintética PT-BR com tempos por palavra | **edge-tts** (`lib/tts.py`) | Vozes neurais + timestamps → legendas e lip-sync |
| Tempos de palavra de uma narração **fornecida** | **Whisper** (opcional, `scripts/instalar-whisper.sh` + `lib/transcrever.py`) | Pesado; instalar só quando necessário |

**Combinações comuns**
- Remotion como "mesa de montagem" + GSAP dentro dos componentes (`src/remotion/useGsap.ts`) para
  animação de personagem/SVG. Bom padrão geral para vídeos narrados de 30–120 s.
- Cenas autônomas em HTML (SVG+GSAP, Pixi, Paper, Three) capturadas com `lib/capture.mjs`, cada uma em
  seu MP4, e depois concatenadas/mixadas com FFmpeg ou importadas no Remotion com `<OffthreadVideo>`.
- Paper.js para *gerar* caminhos (ex.: contorno orgânico, booleana) → exportar SVG (`item.exportSVG()`)
  → animar com GSAP.
- Pixi sobre SVG: camada de partículas/efeitos num canvas por cima da cena vetorial.

## 4. Regra de ouro: determinismo

Todo render precisa ser reprodutível e paralelizável:
- O tempo é sempre um parâmetro: `seek(t)` em páginas web, `useCurrentFrame()` no Remotion.
  Proibido usar `Date.now()`, `performance.now()`, `setTimeout`, tickers automáticos ou animações CSS
  soltas como fonte de tempo durante o render.
- Aleatoriedade sempre com semente (`rng(semente)` de `lib/web/cena.js`; `random(seed)` do Remotion).
- GSAP: timelines pausadas e "seekadas" (`cenaGSAP` / `useGsap`). Pixi: `autoStart:false` +
  `app.renderer.render()` no seek. Paper: `view.autoUpdate=false` + `view.update()`. Three: `renderer.render()` no seek.
- Esperar fontes e imagens antes de marcar `window.__pronto = true` (Remotion: `delayRender`/`continueRender`).

**Contrato de página capturável** (`lib/capture.mjs`):
```js
import { registrarCena, cenaGSAP, pronto, legendas, rng } from '/lib/web/cena.js';
registrarCena({ width:1080, height:1920, fps:30, duration, seek: t => { /* desenha o estado em t */ } });
pronto();
```
As páginas são servidas a partir da raiz do repositório: importe `/node_modules/...` e `/lib/...`.
Pré-visualização manual no navegador: `?play` (tempo real) ou `?t=3.2` (congela no instante).

## 5. Fluxo de produção padrão

1. **Skill e referências** — invocar a skill indicada e ler tudo o que ela exige. Anotar o que é
   específico dela (paleta, traço, proporções, tipografia, legendas, ritmo, formato).
2. **Estrutura** — `npm run nova -- <slug> --skill <nome> --motor <web|remotion>` cria
   `producoes/<slug>/` com `PRODUCAO.md` (decisões técnicas, plano de cenas, revisões).
3. **Áudio primeiro** — a narração é a autoridade temporal. Áudio do usuário: preservar intacto
   (transcrever só para obter tempos). Sem áudio e com TTS autorizado: `npm run tts -- roteiro.txt -o producoes/<slug>/audio/narracao`.
   Saem `.mp3`, `.palavras.json`, `.legendas.json`, `.srt`.
4. **Decupagem** — dividir em beats com tempos reais da narração; cada beat com ação visual que
   *explica/atua* a fala. Registrar na tabela do `PRODUCAO.md` e justificar o motor escolhido.
5. **Assets** — personagens em camadas com pivôs nas articulações, folha de modelo (frente/¾/perfil,
   expressões, bocas), cenários construídos para o roteiro. Reutilizar assets mestres; corrigir no mestre.
6. **Prévia curta** — renderizar 3–5 s representativos (`--preview`, ou `--frames=a-b` no Remotion),
   extrair quadros-chave e **olhar** as imagens (ferramenta Read). Corrigir antes de seguir.
7. **Render por cenas** — renderizar cena a cena (falhas ficam isoladas; refaz só o que mudou).
8. **Montagem e mix** — concatenar/compor, `npm run mix -- --voz ... [--musica ...] -o mix.wav`
   (ducking + -14 LUFS), mux final.
9. **QA** — `npm run qa -- saida.mp4 --duracao <s> --folha` + inspeção visual da folha de contato e de
   quadros nas transições, contatos e falas. Corrigir e re-renderizar só os trechos afetados.
10. **Entrega** — MP4 final + SRT (+ projeto editável) em `producoes/<slug>/saida/`, enviado ao usuário
    com SendUserFile. Atualizar `PRODUCAO.md` e fazer commit das fontes (renders não vão para o git).

## 6. Qualidade profissional

Os padrões **obrigatórios** abaixo valem para toda produção, com qualquer skill. A skill selecionada
define estilo, identidade visual e formato; estes padrões definem o nível de acabamento. Nenhuma skill
é principal: aplique-os à identidade da skill que o usuário indicar. Se uma skill ou o usuário pedir
explicitamente algo diferente (ex.: outro formato), siga o pedido.

### 6.1 Padrões obrigatórios

**Personagens e identidade visual**
- Desenhos 2D elaborados, com traços consistentes e acabamento profissional.
- Anatomia proporcional, articulações conectadas e expressões naturais.
- Roupas, cabelos, mãos, olhos e acessórios detalhados.
- Consistência visual dos personagens durante todo o vídeo.
- Fidelidade às referências da skill selecionada, sem limitar a criatividade.

**Animações e movimentos**
- Caminhadas naturais, com movimentação coordenada dos braços, pernas e tronco.
- Antecipação, aceleração, desaceleração e continuidade dos movimentos.
- Expressões faciais, piscadas, gestos e movimentos secundários.
- Evitar movimentos robóticos, personagens rígidos e deslizamento dos pés.

**Cenários e ambientação**
- Cenários originais e detalhados, desenvolvidos conforme cada roteiro.
- Perspectiva coerente, profundidade e composição visual.
- Iluminação, sombras de contato, texturas e efeitos atmosféricos.
- Evitar fundos vazios, construções genéricas e formas geométricas excessivamente simples.

**Produção audiovisual**
- Composição vertical 9:16, resolução padrão de 1080 × 1920 e 30 FPS.
- Movimentos de câmera intencionais e transições fluidas.
- Legendas profissionais, legíveis e sincronizadas com a narração.
- Efeitos visuais e sonoros utilizados de maneira contextualizada, sem exageros.

**Controle de qualidade**
- Inspecionar visualmente frames representativos de todas as cenas.
- Comparar os resultados com as referências artísticas da skill selecionada.
- Corrigir problemas de anatomia, movimentos, iluminação, composição e continuidade.
- Não confundir funcionamento técnico com qualidade artística: um render que passa no `lib/qa.py`
  não está aprovado enquanto a análise visual não o aprovar.
- Utilizar as bibliotecas instaladas conforme a necessidade, sem obrigatoriedade de utilizar todas simultaneamente.

**Como aplicar na prática**
- Caminhada: ciclo com contato → baixa → passagem → alta; pé de apoio fixo no chão durante o contato
  (calcular a posição do pé no mundo e mover o quadril, não o pé); braços em oposição às pernas; tronco
  com leve rotação e oscilação vertical. Conferir quadro a quadro se o pé desliza.
- Personagem: folha de modelo (frente, ¾, perfil, mãos, bocas, expressões) aprovada antes das cenas;
  cada parte em camada própria com pivô na articulação e sobreposição que esconde a junta em qualquer ângulo.
- Cenário: no mínimo três planos de profundidade (fundo, meio, primeiro plano), luz com direção única e
  coerente com as sombras, textura ou granulação sutil, elementos de ambientação específicos do roteiro.
- Revisão: rodar `node lib/quadros.mjs cena.html --validar` (locomoção + escala) e só então, para cada cena, extrair quadros de início, meio, fim e dos pontos de contato/fala; colocar
  lado a lado com as referências da skill; listar problemas encontrados e corrigi-los antes da entrega.

### 6.2 Padrões técnicos complementares (salvo instrução da skill)

**Técnico**
- 1080×1920, 30 fps, H.264 `yuv420p`, CRF ≤ 18 no final, áudio AAC 48 kHz 192 kbps, `+faststart`.
- Loudness integrado ≈ -14 LUFS, true peak ≤ -1,5 dBTP; música sempre abaixo da voz (ducking).
- Sem quadros pretos inesperados, sem congelamentos não intencionais, duração = narração (+ respiro final curto).
- Render em PNG sem perdas entre etapas; só comprimir no encode final.

**Animação** (os 12 princípios aplicados de verdade)
- Antecipação antes de ações grandes, follow-through e overlap (cabelo, roupa, acessórios atrasam),
  arcos naturais, slow-in/slow-out com eases adequados (nunca tudo `linear`), squash & stretch com
  volume preservado, timing que respeita peso, poses-chave legíveis em silhueta.
- Personagem nunca totalmente parado: respiração sutil, piscadas em intervalos irregulares (2–6 s),
  micro-movimentos de cabeça. Olhar direcionado para o que importa.
- Lip-sync a partir dos tempos reais (`.palavras.json`) com bocas por grupo de fonema; sem boca mexendo
  em silêncio.
- Contatos físicos corretos (pés no chão, mãos que seguram de fato), sem interpenetração, sombras de contato.
- Continuidade: mesmas proporções, cores, roupas e lado da tela entre cenas; corrigir no asset mestre.

**Composição e legibilidade (vertical)**
- Zonas seguras: conteúdo essencial fora dos ~250 px do topo e ~400 px da base (interfaces de
  Reels/TikTok/Shorts) e das laterais de 60 px. Legendas na faixa central-inferior, nunca cobrindo rostos.
- Legendas: máx. ~32 caracteres/linha e 2 linhas, sincronizadas por palavra quando a skill pedir destaque,
  alto contraste (contorno/sombra), fonte instalada (Inter disponível; usar a fonte que a skill definir se estiver licenciada).
- Hierarquia visual clara: um foco por plano, contraste de valor entre figura e fundo, paleta coerente.
- Gancho visual nos primeiros 1–3 s; cada plano responde a uma ideia da fala; variar enquadramentos
  (plano geral, médio, close) e movimentos de câmera motivados.

**Verificação** — nunca declarar pronto sem ter olhado quadros reais do render e rodado `lib/qa.py`.
Relate ao usuário com honestidade o que foi verificado e qualquer limitação.

### 6.3 Locomoção, escala e perspectiva (obrigatório; erros já cometidos e corrigidos)

Duas falhas graves já aconteceram neste estúdio e **não podem se repetir**: (1) personagem andando com
os **joelhos invertidos** ("perna de Curupira"), causados por um sinal de dobra errado numa IK genérica;
(2) personagem **gigante em relação às casas** (porta menor que meio personagem), por desenhar o cenário
"no olho" sem escala comum. As regras abaixo valem para qualquer skill e qualquer motor.

**Locomoção — use `lib/web/locomocao.js`** (não reescreva IK de perna à mão)
- `ikPerna(quadril, tornozelo, coxa, canela, frente)`: o joelho dobra **sempre para a frente** do
  personagem (`frente` = +1 olhando para +x, −1 para −x). `ikBraco(...)`: cotovelo para trás. Nunca use
  uma IK com "dir = ±1" sem saber para que lado ela dobra.
- Pés: `passosRegulares(...)` + `criarPassos(passos, pe, opções)` — pé de apoio **parado no mundo**
  (contato no calcanhar → pé plano → giro na ponta → balanço), o quadril é que avança. Os dedos apontam
  para `frente`. Ao virar o corpo para a câmera, encurte (escorço) o pé e o desvio do joelho.
- Mecânica: apoio ≈ 60 % do ciclo, quadril alguns % abaixo da altura em pé durante a caminhada (joelhos
  destravados), passo ≈ 0,6–0,8 × comprimento da perna. A perna de apoio **nunca** pode passar de 100 %
  do comprimento (a IK puxaria o pé e ele deslizaria).
- Validação antes de qualquer render: exponha `window.__cena.validar()` chamando
  `validarLocomocao(...)` com as juntas **realmente desenhadas** e rode
  `node lib/quadros.mjs cena.html --validar`. Exigir: 0 joelhos para trás, deslizamento ≤ 0,75 px,
  extensão < 100 %. Depois, olhar uma tira de 8 quadros da passada (recorte só das pernas).

**Escala e perspectiva — use `lib/web/escala.js`**
- Defina **uma** escala por produção: `criarMundo({ pxPorMetro, alturaOlho, distancia })` (ex.: 300 px/m,
  olho a 1,5 m, câmera a 12 m). Todo o cenário é autorado **em metros** (`mundo.m(...)`), com as medidas de
  `REF`: adulto 1,75 m · porta 2,10 × 0,85 m · portão 2,1 m · casa térrea 3–4 m de parede (+ telhado) ·
  sobrado 6–7,5 m · muro 1,6–2,4 m · janela com peitoril a ~1,05 m · poste 9–11 m · calçada 2–3,5 m.
- Personagem: meça a altura do rig em pé (bbox) e aplique `mundo.escalaRig(alturaRig, REF.adulto)`.
  **O enquadramento vertical nunca justifica aumentar o personagem**: para mostrá-lo maior, aproxime a
  câmera (zoom de lente, `cam.z`), que amplia tudo por igual.
- Profundidade: cada elemento tem uma distância `d` (m) ao plano do personagem; `p = mundo.p(d)` define
  **ao mesmo tempo** tamanho, paralaxe e altura da linha do chão. Desenhe camadas com
  `mundo.camada(cam, p)`; chão/calçada/rua em perspectiva com `mundo.paraTela(...)` (juntas convergindo,
  não padrão inclinado fixo). Todas as camadas compartilham o mesmo horizonte (altura do olho).
- Personagem pisa no plano de referência (chão y = 0); muros, fachadas e objetos ficam na sua linha de
  chão (`mundo.chaoY(d)`), nunca "flutuando" ou com a base escondida de forma incoerente.
- Validação: registre as medidas com `registroEscala(mundo)` (portas, portões, muros, casas, personagem e a
  razão personagem ÷ porta ≈ 0,83 no mesmo plano) e inclua o relatório em `__cena.validar()`.
- Na revisão visual, compare explicitamente: altura do personagem × porta × muro × casa no mesmo quadro.

## 7. Eficiência

- Prévias em meia resolução (`--preview`), trechos (`--from/--to`, `--frames=a-b`), workers paralelos.
- Reaproveitar áudio, legendas, fundos e assets já gerados; não regenerar o que não mudou.
- Inspecionar 2–6 quadros por beat relevante em vez de vídeos inteiros; folha de contato para visão geral.
- Remotion: `npx remotion render <Id> out.mp4 --concurrency=<n>`; `npx remotion still <Id> q.png --frame=N` para checar um quadro.

## 8. Comandos

```bash
npm run doctor                                   # diagnóstico do ambiente
npm run testar                                   # renderiza um trecho de cada motor + QA
npm run nova -- <slug> --skill <nome> --motor web|remotion
npm run tts -- roteiro.txt -o producoes/<slug>/audio/narracao [--voz pt-BR-AntonioNeural] [--taxa +5%]
python3 lib/tts.py --vozes                       # lista vozes pt-BR/pt-PT
node lib/capture.mjs cena.html -o cena.mp4 [--audio mix.wav] [--preview] [--from 2 --to 6] [--workers 4] [--frames pasta/]
npx remotion studio                              # (não abre navegador aqui; use render/still)
npx remotion render <CompositionId> saida.mp4 [--props=props.json] [--frames=0-89]
npm run mix -- --voz narracao.mp3 [--musica trilha.mp3 --vol-musica 0.25] [--sfx "pop.wav@3.2:0.8"] -o mix.wav
npm run qa -- video.mp4 --duracao 60.5 --folha --quadros 1.0,12.4
node lib/quadros.mjs cena.html --t 1,2.5 -o pasta [--medir "expr"]   # inspecionar quadros/medir
node lib/quadros.mjs cena.html --validar        # locomoção + escala (obrigatório antes do render)
npm run testar:modulos                            # testes de locomoção/escala
```

## 9. Estrutura

```
lib/capture.mjs        captura determinística (Playwright → FFmpeg), paralela, com áudio
lib/web/cena.js        contrato de cena, legendas por palavra, rng com semente, helpers
lib/web/locomocao.js   IK anatômica (joelho à frente), passos com pés travados, validação de deslizamento
lib/web/escala.js      escala em metros (REF), perspectiva por profundidade, câmera, registro de medidas
lib/quadros.mjs        quadros em instantes escolhidos, medições na página e --validar
lib/tts.py             narração edge-tts + palavras/legendas (JSON, SRT)
lib/transcrever.py     tempos de palavra de áudio fornecido (whisper, opcional)
lib/mix.py             mixagem voz/música/efeitos com ducking e loudnorm
lib/qa.py              verificação técnica + folha de contato + extração de quadros
src/remotion/          Root, composições, useGsap, Legendas
templates/             gsap-svg · pixi · paper · three (pontos de partida funcionais)
producoes/<slug>/      roteiro/ audio/ assets/ cenas/ saida/(ignorada no git) PRODUCAO.md
scripts/               doctor, testar, testar-modulos, nova-producao, instalar-whisper
```

## 10. Particularidades do ambiente

- Rede via proxy com CA própria (`/root/.ccr/ca-bundle.crt`); `lib/tts.py` já a aplica. O edge-tts
  usa `speech.platform.bing.com` e o Whisper baixa modelos de `openaipublic.azureedge.net` (ambos liberados).
- Google Fonts (`@remotion/google-fonts`) precisa de `fonts.googleapis.com`/`fonts.gstatic.com`; se falhar,
  use fontes locais (`fc-list`) ou arquivos de fonte versionados em `producoes/<slug>/assets/fontes/`.
- O container é efêmero: tudo o que importa precisa de commit e push. Renders grandes não vão para o git;
  entregue-os ao usuário com SendUserFile.
- Remotion tem licença própria: gratuita para pessoas físicas e empresas pequenas; empresas maiores
  precisam de licença paga. Se o uso for comercial por empresa, lembre o usuário de verificar.
