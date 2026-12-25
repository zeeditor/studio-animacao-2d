# cidade-das-notas

- **Skill:** alfa-tiktok
- **Motor principal:** web (canvas vetorial em Node, `cenas/`): rig 2D próprio desenhado quadro a quadro, função determinística do tempo
- **Formato:** 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 100,8 s (3024 quadros)
- **Status:** renderizado

## Decisões técnicas
- Narração fornecida (`audio/narracao.mp3`) usada sem corte, sem mudança de velocidade e sem voz nova; na mixagem só recebe ganho linear e limitador de pico.
- Tempos palavra a palavra em `audio/palavras.json` comandam cortes, boca e legendas.
- Protagonista redesenhado em vetor a partir da referência oficial; figurinos: regata, entregador, pijama, terno, camiseta verde e o moletom oficial no final.
- Trilha e efeitos originais, sintetizados por `cenas/trilha.py` (nenhum material de terceiros).
- Fontes: Anton e Baloo 2 (licença OFL).

## Como refazer
1. `cd cenas && python3 trilha.py`
2. Masterização: `ffmpeg -f f32le -ar 48000 -ac 2 -i ../audio/_mix.f32 -af "volume=3.4dB,aresample=192000,alimiter=limit=0.82:attack=3:release=60:level=false,aresample=48000" -c:a pcm_s24le ../saida/mix_final.wav`
3. `bash renderiza.sh <pasta>`; depois juntar os trechos com o áudio (concat do ffmpeg).
- Conferir quadros: `node folha.js saida.jpg <colunas> t1 t2 ...`

## Plano de cenas
| início | função | narração | ação visual | trilha |
|---|---|---|---|---|
| 0,00 | c1a/c1b | todos possuem uma nota | rua movimentada, notas surgem sobre as cabeças | curiosa |
| 5,65 | c2 | melhores condições de vida | prédio em corte, do porão à cobertura | curiosa |
| 9,70 | c3a–c3c | mansões, carros, restaurantes | piscina, orla ao pôr do sol, jantar | bossa |
| 17,10 | c4a/c4b | tratados como lixo | barrados na porta; papel atirado, chuva | piano triste |
| 22,45 | c5 | tinha nota zero | comunidade; a nota gira e cai em 0 | triste |
| 26,13 | c6 | cachorro da vizinha | cachorro famoso de óculos | cômica |
| 29,96 | c7a/c7b | entregador, bicicleta velha | pedalada pela comunidade | baião leve |
| 35,05 | c8a–c8e | ônibus sem freios | entrega, susto, ônibus, pedal, descida, cruzamento | tensão |
| 45,45 | c9a/c9b | todos filmavam / decidiu agir | celulares; close determinado | irônica → heroica |
| 50,60 | c10a–c10c | pedalou, alertou | corrida, sinal aos motoristas, passagem | heroica |
| 58,26 | c11a/c11b | área de escape | freada no cascalho, crianças salvas | alívio |
| 63,90 | c12a/c12b | gravou e publicou | mulher filma; vídeo viraliza | pop |
| 67,88 | c13a/c13b | ultrapassou o prefeito | nota sobe no quarto; ranking | subida |
| 73,65 | c14a/c14b | homenagem e discurso | recusa a chave; púlpito | solene |
| 79,62 | c15a/c15b | população, abolição | protesto; alavanca desliga o sistema | marcha |
| 84,53 | c16a/c16b | valor de uma pessoa | notas somem ao pôr do sol; abraço | calorosa |
| 90,78 | c17a/c17b | qual seria sua nota | pergunta ao público; portais de novas cidades | final animado |

## Revisões
- Legenda sobe quando os rostos ficam embaixo (2,6–5,6 s; 7,7–10,1 s; 84,8–90,8 s).
- Corrigidos: crianças e motorista nas janelas, carros sobrepostos no cruzamento, cartazes do protesto, ranking fora do painel, placa da área de escape.
- Conferência: lib/qa.py e inspect_video.py sem falhas; -14,0 LUFS, pico -1,6 dB; narração reconhecida por transcrição automática na mixagem final.
