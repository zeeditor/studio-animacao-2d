# nascer-em-roraima — "E se você nascesse em Roraima?"

- **Skill:** animacao-2d-narrativa-cinematografica (o pedido citou `animacao-2d-narrativa`; esta é a skill instalada com esse nome-base e com modelo-base/referências)
- **Motor:** web — SVG procedural desenhado por quadro (seek(t)), capturado com `lib/capture.mjs`
- **Formato:** 1080×1920, 30 fps, H.264 yuv420p CRF 16, AAC 48 kHz 192 kbps, 112,6 s (narração 111,96 s + 0,6 s de respiro)
- **Narração:** áudio original do ElevenLabs (`audio/narracao_original.mp3`), intacto: sem corte, sem mudança de velocidade/tom.
  Transcrição local com Whisper `medium` (tempos por palavra) só para legendas e sincronização.
- **Status:** v2 entregue (MP4 + SRT em saida/)

## Bíblia visual (seguindo as referências da skill)
- Cartoon 2D chapado, contorno escuro grosso (#1d1411), cabeças grandes e redondas, olhos ovais brancos enormes com pupila preta e brilho,
  sobrancelhas grossas como principal vetor de emoção, bochechas rosadas, mãos redondas, membros tubulares.
- Etiquetas diegéticas no estilo das referências (caixa escura arredondada, texto condensado claro/amarelo), usando apenas termos narrados.
- Tipografia: Anton (OFL) em caixa alta, contorno escuro + sombra; palavra falada em amarelo, termos-chave em laranja.

### Fichas de continuidade (`cenas/personagem.js` → `FICHAS`)
| Personagem | Altura | Visual fixo |
|---|---|---|
| Garoto ("você"), ~10 anos | 1,35 m (560 u) | pele #b87a4e, cabelo preto curto com topete, camiseta laranja-avermelhada, bermuda azul, tênis brancos com faixa laranja |
| Mãe | 1,69 m | coque castanho-escuro, brincos dourados, vestido verde-petróleo, sandálias marrons |
| Pai | 1,78 m | cabelo curto preto, bigode, camisa azul-clara com botões, calça azul-escura |
| Amiga indígena | 1,31 m | franja lisa preta, colar de miçangas vermelho/branco/preto, blusa vermelha com grafismo de losangos |
| Colega venezuelano | 1,33 m | cabelo cacheado castanho, camiseta verde, calça cinza |
| Mãe venezuelana | 1,66 m | cabelo longo ondulado, blusa roxa, mala vermelha |
| Ancião indígena | 1,66 m | cabelo grisalho liso, colar de miçangas, camisa clara |

## Decupagem (tempos reais da narração)
| # | início | fim | narração | ação visual | transição |
|---|---|---|---|---|---|
| 1 | 0,00 | 2,16 | E se você nascesse em Roraima? | maternidade, mãe embala o bebê; etiqueta RORAIMA + pino em "Roraima" | — |
| 2 | 2,16 | 3,72 | Como seria a sua vida? | garoto crescido diante das casas, coça a cabeça, interrogações | flash |
| 3 | 3,72 | 13,64 | Logo de cara… Venezuela e a Guiana. | mapa: RR pulsa, densidade populacional, zoom ao norte, bússola, fronteiras | whip |
| 4 | 13,64 | 18,26 | Se morasse em Boa Vista… capital brasileira localizada | caminhada (pés travados) pela avenida, placa BOA VISTA | whip |
| 5 | 18,26 | 21,48 | inteiramente no hemisfério norte | globo girando, equador, garoto acenando sobre Boa Vista | zoom |
| 6 | 21,48 | 24,34 | avenidas largas e planejamento urbano | vista aérea do traçado radial com carros | whip |
| 7 | 24,34 | 30,84 | Diferentemente… floresta amazônica | pessoas imaginando floresta → garoto na floresta densa | fade |
| 8 | 30,84 | 37,16 | Boa parte da paisagem… lavrado | caminhada no lavrado, capim ao vento, placa LAVRADO | whip |
| 9 | 37,16 | 45,94 | Desde pequeno… imigrantes venezuelanos | pátio da escola: bola, amiga indígena acena, família venezuelana chega | whip |
| 10 | 45,94 | 54,60 | Na alimentação… cultura regional | jantar em família; pratos surgem nas palavras | whip |
| 11 | 54,60 | 57,08 | Mas nem tudo seria perfeito. | close do garoto, luz esfria | corte |
| 12 | 57,08 | 61,72 | isolamento… longas distâncias | estrada imensa, caminhão minúsculo | fade |
| 13 | 61,72 | 65,08 | podem encarecer diversos produtos | mercado, etiquetas de preço sobem | whip |
| 14 | 65,08 | 69,86 | …oportunidades de emprego | pai com currículo diante de lojas fechadas | whip |
| 15 | 69,86 | 71,54 | desigualdade social | tela dividida casa grande × casa simples | corte |
| 16 | 71,54 | 73,42 | violência urbana | noite, luz de sirene, mãe protege o garoto | corte |
| 17 | 73,42 | 75,60 | dificuldades de acesso à saúde especializada | sala de espera, relógio acelerado | corte |
| 18 | 75,60 | 80,14 | garimpo ilegal… contaminação dos rios | balsa de garimpo, rio fica barrento, peixes mortos | fade |
| 19 | 80,14 | 85,38 | conflitos territoriais… comunidades indígenas | malocas junto ao rio barrento, ancião e amiga tristes | whip |
| 20 | 85,38 | 91,30 | Por outro lado… Monte Roraima | amanhecer, câmera sobe do garoto ao tepui | flash |
| 21 | 91,30 | 96,22 | formação rochosa… cachoeiras e nuvens | tepui com cachoeiras e névoa animadas | fade |
| 22 | 96,22 | 104,08 | Sua realidade… desafios sociais | três painéis (riqueza natural, diversidade cultural, desafios sociais) | whip |
| 23 | 104,08 | 111,96 | E aí… segue o perfil para não perder. | garoto pergunta, aponta comentários, ícone de seguir | whip |

## Áudio
- `audio/gerar_audio.py`: trilha original sintetizada (A curiosa 100 bpm; B tensão com drone e pulso; C revelação com sinos; D resolução) e efeitos (whooshes, pops, passos sincronizados com os pousos, tráfego, vento, insetos, pássaros, louça, caminhão, ticks de preço, sirene suave, relógio, motor da balsa, água, cachoeiras).
- Mix: narração em ganho unitário + música −16,8 dB com ducking por sidechain + efeitos −8 dB; master +6 dB com limitador (sem alterar velocidade/tom) → −15,8 LUFS, pico −1,5 dBTP.

## Validação
- Locomoção (`__cena.validar()`): 0 erros; deslizamento 0 px; 1.316 joelhos verificados (todos à frente); extensão máx. 99,5 % (só parado em pé).
- Escala (415 px/m): garoto 1,35 m, mãe 1,69 m, pai 1,78 m, porta 2,10 m; pai ÷ porta 0,85; garoto ÷ porta 0,64.

## Revisões
- v1: folha de modelo → 30 quadros-chave revisados; corrigidos enquadramento das casas (t2), rótulos sobrepostos no mapa, mesa do jantar escondendo rostos, placas cortadas, sala de espera amontoada, bebê fora de quadro.
- v2: whip passa a mostrar as duas tomadas deslizando juntas (antes ficava fundo preto); mesa do jantar e fundos de close/emprego/saúde estendidos (0 quadros com borda preta, checagem a 6 fps); personagens da sala de espera elevados para fora da faixa de legendas.
- QA final: 1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, 112,57 s; −15,9 LUFS, pico −1,5 dBTP; SRT com 72 blocos cobrindo as 254 palavras transcritas.
- v3 (refinamento visual completo, mesma história/narração/legendas/música/efeitos): novo módulo `cenas/detalhes.js` (texturas de chão em perspectiva, cupinzeiros, cercas, muros, postes com fiação, bancos, lixeiras, vasos, arbustos, flores, samambaias, folhas de primeiro plano, bananeiras, borboletas, aves, partículas, raios de luz, varal, reflexos, rede de dormir, bokeh, sombras de nuvem, fogueira e fumaça, canoa, tocos, piso em perspectiva, luz de teto). `predio()` ganhou janelas com cortinas/grade, ar-condicionado, sacadas com plantas, caixa d'água, reboco e rodapé; `casa()` ganhou telhas, beiral sombreado, venezianas e soleira.
  Por tomada: maternidade com cabeceira, travesseiro, painel de gases, suporte de soro, cortinas ao vento, manta e poeira na luz, e a mãe agora abraça o bebê (novo `extraMeio` no rig: objeto entre o tronco e os braços); casa com muros, vasos, bicicleta, prédios ao fundo e flores; mapa com oceano, grade de coordenadas e a América do Sul inteira; avenida com horizonte atmosférico, postes e fios, mobiliário da calçada e folhagem desfocada em primeiro plano; globo com América do Sul/Central/África, Amazônia e Andes, nuvens girando e sombreamento, garoto apoiado na superfície; vista aérea com lotes, telhados, piscinas, chafariz e sombras de nuvem; sala com janela, estante, quadros e piso de tábuas; floresta com raízes, samambaias, cogumelos, raios de luz, névoa, partículas e borboletas; lavrado com três camadas de serra, vereda de buritis, cercas, cupinzeiros, trilha, flores e aves; escola com prédio, mural, amarelinha, bancos, bicicleta e árvore de sombra; jantar com céu noturno e lua, rede, planta pendente; close com fundo desfocado e bokeh; estrada com cercas e postes em perspectiva, cupinzeiros e placa; mercado com luz de teto, piso e reflexos; emprego com prédios ao fundo, avisos colados, marquises, poste, pombos e papel ao vento; desigualdade com cerca, jardim, carro × varal, cerca torta e poça; violência com asfalto molhado refletindo luzes; saúde com porta, mural, bebedouro, planta e piso; garimpo com tocos, tronco caído, aves fugindo e reflexos; comunidade com bananeiras, fogueira, fumaça e canoa; amanhecer com raios de sol, cercas, cupinzeiros, flores, aves e partículas; tepui com folhagem de primeiro plano e névoa; contraste com cupinzeiros e aves; final com estrelas, aves, prédios com janelas acendendo, poste aceso e banco.
