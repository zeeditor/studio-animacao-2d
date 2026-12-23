# E se você nascesse no Mato Grosso do Sul?

- **Skill:** animacao-2d-narrativa-cinematografica
- **Motor:** Canvas 2D determinístico (vetor desenhado por quadro) + Chromium + FFmpeg
- **Formato:** 1080x1920, 30 fps, 121 s, H.264 + AAC 48 kHz
- **Áudio:** voz original do ElevenLabs; trilha e efeitos sintetizados em `audio/som.py`

## Versão 2 (refinamento visual)

Mesma narração, trilha, efeitos, legendas, cortes e CTA da versão 1; toda a imagem foi redesenhada.

- `cenas/luz.js`: luz por cena (sombra própria em dois tons, contraluz, sombra projetada, reflexos, brilho, vinheta e grão).
- `cenas/natureza.js`: céu, nuvens, árvores, palmeiras, matas, chão, capim, água e folhagem de primeiro plano.
- `cenas/cenario.js`: fazenda, Pantanal, cidade, casas, cozinha, noite e mapa.
- `cenas/adereco.js`: objetos e ambientes específicos (varanda, venda, fábrica, beco, depósito, delegacia, gruta, leito do rio, fogo).
- `cenas/persona.js`: respiração, troca de peso, microdesvios do olhar, mechas, dobras de roupa; identidade preservada.

## Créditos dos dados

- Mapa dos estados: @svg-maps/brazil (CC BY 4.0). Países: world-atlas / Natural Earth. Fonte: Anton (OFL).

## Continuidade

- **Menino:** cabelo castanho com topete, camiseta amarela com faixa verde, bermuda azul, tênis vermelho.
- **Mãe:** cabelo longo castanho, blusa coral, saia verde-petróleo. **Pai:** chapéu de palha, bigode, camisa xadrez azul, botas.
- **Avó:** coque grisalho, óculos, blusa lilás. **Amiga:** cabelo em puffs, camiseta turquesa de bolinhas.
- **Luz:** alvorada (gancho) → dia → festa noturna → noite/tempestade → fogo → alvorada → pôr do sol.

## Refazer

```bash
# requer numpy e scipy; execute dentro desta pasta
mkdir -p saida
python3 audio/legendar.py && python3 audio/som.py
ffmpeg -y -i audio/mix_bruto.wav -af "volume=4.8dB,aresample=192000,alimiter=limit=0.81:attack=3:release=80:level=false,aresample=48000" audio/mix.wav
node render.mjs saida/video.mp4
ffmpeg -y -i saida/video.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart saida/final.mp4
```

## Planos

| # | início | fim | transição | ação | narração |
|---|---|---|---|---|---|
| 1 | 0.00 | 2.60 | corte | Tuiuiú atravessa a alvorada pantaneira carregando o bebê | E se você nascesse no Mato Grosso do Sul, |
| 2 | 2.60 | 4.28 | corte | Close do bebê, olhar curioso | como seria a sua vida? |
| 3 | 4.28 | 6.42 | whip | Mapa real: MS se ergue; menino cai e pousa | Logo de cara, você cresceria em |
| 4 | 6.42 | 9.42 | whip | Pai mostra a lavoura; colheitadeira ao fundo | em um estado conhecido pelas enormes fazendas, |
| 5 | 9.42 | 11.00 | corte | Boiada nelore atrás da cerca | pela criação de gado e |
| 6 | 11.00 | 13.58 | whip | Canoa, tuiuiú, jacaré e araras | por abrigar grande parte do Pantanal, |
| 7 | 13.58 | 17.10 | fade | Poças crescem e viram um só espelho d’água | uma das maiores planícies inundáveis do mundo. |
| 8 | 17.10 | 19.24 | whip | Mãe e menino caminham pela capital | Se morasse em Campo Grande, |
| 9 | 19.24 | 22.45 | corte | Avenida em perspectiva com tráfego | viveria em uma capital conhecida pelas ruas largas, |
| 10 | 22.45 | 24.40 | whip | Corrida com a amiga no parque | pelas áreas verdes e pela presença |
| 11 | 24.40 | 25.36 | corte | Arara pousa no galho ao lado da outra | de araras e |
| 12 | 25.36 | 27.42 | whip | Família de capivaras atravessa na faixa | e capivaras em espaços urbanos. |
| 13 | 27.42 | 31.78 | fade | Avó entrega a guampa; menino bebe | Desde pequeno, você provavelmente teria contato com o tereré, |
| 14 | 31.78 | 34.36 | corte | Água gelada e erva-mate caindo na guampa | uma bebida gelada feita com erva mate |
| 15 | 34.36 | 36.60 | whip | Guampa passa de mão em mão | muito popular entre os moradores. |
| 16 | 36.60 | 41.68 | fade | Paraguai e Bolívia acendem no mapa | Você também cresceria em um estado que faz fronteira com o Paraguai e a Bolívia, |
| 17 | 41.68 | 45.62 | whip | Dançarina paraguaia e flautista andino | recebendo fortes influências culturais desses dois países. |
| 18 | 45.62 | 47.35 | fade | Família à mesa | Na alimentação, pratos |
| 19 | 47.35 | 48.93 | corte | Corte da sopa paraguaia | como sopa paraguaia, |
| 20 | 48.93 | 49.66 | corte | Cesta de chipas | chipa, |
| 21 | 49.66 | 50.78 | corte | Arroz carreteiro mexido na panela | arroz carreteiro |
| 22 | 50.78 | 52.00 | corte | Hashis puxam o macarrão do sobá | e sobá fariam |
| 23 | 52.00 | 53.50 | whip | Todos comem | parte da cultura regional. |
| 24 | 53.50 | 57.62 | fade | Família diante de casa | Dependendo da cidade onde morasse, sua família poderia trabalhar com |
| 25 | 57.62 | 58.68 | corte | Pai na colheitadeira | agricultura, |
| 26 | 58.68 | 59.56 | corte | Pai conduz o boi | pecuária, |
| 27 | 59.56 | 60.58 | corte | Mãe atende na venda | comércio ou |
| 28 | 60.58 | 62.12 | corte | Pai na fábrica, toras e bobinas | na indústria de celulose. |
| 29 | 62.12 | 64.85 | fade | Céu fecha, sorriso some | Mas nem tudo seria perfeito. |
| 30 | 64.85 | 66.42 | corte | Caminhão cruza a fronteira à noite | Nas regiões de fronteira, |
| 31 | 66.42 | 67.90 | corte | Silhuetas encapuzadas trocam pacote | o tráfico de drogas, |
| 32 | 67.90 | 68.98 | corte | Descarga de caixas | o contrabando e |
| 33 | 68.98 | 71.53 | whip | Painel investigativo, linhas ligam retratos | a atuação de organizações criminosas representam |
| 34 | 71.53 | 74.12 | corte | Policial para o caminhão | desafios para a segurança pública. |
| 35 | 74.12 | 76.72 | fade | Menino caminha pensativo | O estado também enfrenta problemas como |
| 36 | 76.72 | 78.40 | corte | Barraco x torres, menino no meio | desigualdade social, |
| 37 | 78.40 | 80.52 | whip | Cerca separa família indígena e fazendeiro | conflitos por terras indígenas |
| 38 | 80.52 | 82.55 | corte | Avó doente em casa | e dificuldades de acesso à saúde |
| 39 | 82.55 | 84.62 | corte | Estrada longa até o hospital | em regiões mais afastadas. |
| 40 | 84.62 | 86.40 | fade | Solo rachado | Durante os períodos de seca, |
| 41 | 86.40 | 90.45 | corte | Fogo avança; bombeiro combate | as queimadas no Pantanal podem destruir grandes áreas de vegetação |
| 42 | 90.45 | 92.82 | whip | Fauna foge das chamas | e ameaçar milhares de animais. |
| 43 | 92.82 | 97.12 | fade | Alvorada; menino chega ao mirante | Por outro lado, você cresceria perto de lugares impressionantes, |
| 44 | 97.12 | 101.12 | whip | Flutuação em rio cristalino | como o Bonito, conhecido pelos rios de águas cristalinas, |
| 45 | 101.12 | 102.24 | corte | Gruta de lago azul | cavernas e |
| 46 | 102.24 | 103.30 | corte | Banho de cachoeira | cachoeiras. Sua |
| 47 | 103.30 | 106.42 | fade | Menino entre dois mundos | Sua realidade seria marcada pelo contraste |
| 48 | 106.42 | 111.62 | whip | Tela se divide: agro, natureza, sociedade | entre a riqueza do agronegócio, as belezas naturais e os desafios sociais. |
| 49 | 111.62 | 115.36 | fade | Menino fala com o público pelo olhar | E aí, você gostaria de nascer no Mato Grosso do Sul? |
| 50 | 115.36 | 121.00 | whip | Estados piscam; balão de comentário; botão SEGUIR | Comenta qual estado você quer ver na próxima parte e segue o perfil para não perder! |
