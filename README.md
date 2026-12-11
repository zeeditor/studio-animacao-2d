# studio-animacao-2d

Infraestrutura permanente e reutilizável para produzir animações (2D, verticais, narradas) no
**Claude Code Web**. As instruções para o Claude estão em [`CLAUDE.md`](CLAUDE.md).

## Ferramentas

| | Versão | Papel |
|---|---|---|
| Remotion (+ cli, renderer, transitions, shapes, paths, noise, media-utils, google-fonts) | 4.0.549 | montagem por quadro em React |
| GSAP (todos os plugins) | 3.15.1 | timelines, eases, MorphSVG, DrawSVG, MotionPath |
| PixiJS | 8.23.0 | partículas, sprites, filtros WebGL |
| Paper.js | 0.17.0 | geometria vetorial procedural |
| Three.js | 0.187.0 | 3D quando a skill pedir |
| Playwright | 1.63.0 | captura determinística com o Chromium do container (`/opt/pw-browsers`) |
| FFmpeg | sistema | encode, mix, QA |
| edge-tts, pycairo, Pillow, NumPy | `requirements.txt` | narração PT-BR com tempos por palavra, assets |
| Whisper | opcional | `bash scripts/instalar-whisper.sh` |

## Restauração automática

`.claude/hooks/session-start.sh` (registrado em `.claude/settings.json`) roda em toda sessão web:
instala `node_modules` pelo `package-lock.json` e os pacotes Python, só quando os manifestos mudam,
e exporta os caminhos do Chromium. Sessão nova com este repositório selecionado = estúdio pronto.

## Uso rápido

```bash
npm run doctor
npm run testar
npm run nova -- meu-video --skill tudo-em-60 --motor remotion
```

Veja a seção "Comandos" do `CLAUDE.md` para o restante.
