// Composição da cena: camadas com paralaxe, personagem, efeitos (PixiJS), legendas e câmera.
import { registrarCena, pronto } from '/lib/web/cena.js';
import { P, lerp, clamp, prog, smooth, easeOut, rng, f, noise1 } from './util.js';
import { defs, construir, chao, LAYOUT } from './cenario.js';
import { personagem, JUNTAS, RIG } from './personagem.js';
import { MUNDO, K_RIG, P_, PROF } from './mundo.js';
import { validarLocomocao } from '/lib/web/locomocao.js';
import { registroEscala, REF } from '/lib/web/escala.js';
import { FPS, DUR, timeline, prepararBoca, criarAnimador, HIP_FINAL, PASSOS, footAt } from './animacao.js';

const W = 1080, H = 1920;
const BASE = new URL('.', import.meta.url).pathname;
const [palavras, envelope, blocos] = await Promise.all(['voz.palavras.json', 'voz.envelope.json', 'voz.legendas.json']
  .map(n => fetch(BASE + '../audio/' + n).then(r => r.json())));

await document.fonts.load('700 60px Fredoka');
const svg = document.getElementById('cena');
const L = construir();
// camadas autoradas em metros, cada uma na sua profundidade (fator p de perspectiva)
const CAMADAS = { distante: P_.distante, casas: P_.casas, sobrado: P_.sobrado, quintal: P_.quintal, muros: P_.muros, arvore: P_.arvore, copa: P_.arvore, sombra: 1, pers: 1, fx: 1, frente: P_.frente };
const XP = 1 / K_RIG;   // px de mundo → unidades do rig
svg.innerHTML = `<defs>${defs()}</defs>
  <rect width="${W}" height="${H}" fill="url(#gCeu)"/>
  <circle id="sol" cx="930" cy="330" r="420" fill="url(#gSol)"/>
  <g id="Lnuvens">${L.nuvens}</g>
  <g id="Lpipa"></g>
  <g id="Lmorro">${L.morro}</g>
  <g id="Ldistante">${L.distante}</g>
  <g id="Lcasas">${L.casas}</g>
  <g id="Lsobrado">${L.sobrado}</g>
  <g id="Lquintal">${L.quintal}</g>
  <g id="Lchao"></g>
  <g id="Lmuros">${L.muros}</g>
  <g id="Larvore">${L.arvore}</g>
  <g id="Lcopa"><g id="copaG">${L.copa}</g></g>
  <g id="Lsombra"></g>
  <g id="Lpers"><g id="persG"></g></g>
  <g id="Lfrente">${L.frente}</g>
  <g id="Lfx"></g>
  <g id="raios" style="mix-blend-mode:screen" filter="url(#desfoqueF)"></g>`;
const $ = id => document.getElementById(id);

// sombras malhadas do ipê no chão da calçada (posições no chão em metros; desenhadas em perspectiva a cada quadro)
const MANCHAS = [];
{ const R = rng(77); for (let i = 0; i < 46; i++) MANCHAS.push({ x: LAYOUT.ipe.x - 2.2 + R() * 4.8, d: -1.1 + R() * 2.6, rx: 0.12 + R() * 0.3, ry: 0.04 + R() * 0.08, o: .07 + R() * .08 }); }
function manchas(cam) {
  let s = '';
  for (const q of MANCHAS) { const c = MUNDO.paraTela({ x: MUNDO.m(q.x), y: 0 }, cam, MUNDO.p(q.d)), k = MUNDO.p(q.d) * cam.z;
    s += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(MUNDO.m(q.rx) * k)}" ry="${f(MUNDO.chaoDy(q.d) * q.ry * cam.z)}" fill="#3b2a3a" opacity="${f(q.o)}"/>`; }
  return `<g filter="url(#desfoque)">${s}</g>`;
}
// raios de sol (tela)
{ let s = ''; for (let i = 0; i < 6; i++) s += `<path id="raio${i}" d="M${980 + i * 10} 220 L${-200 + i * 160} 1900 L${-60 + i * 160} 1900 Z" fill="#fff2c9" opacity=".05"/>`; $('raios').innerHTML = s; }

// ---------------- PixiJS: partículas (poeira dourada, pétalas do ipê, faíscas do brilho) ----------------
const app = new PIXI.Application();
await app.init({ width: W, height: H, backgroundAlpha: 0, antialias: true, autoStart: false, preference: 'webgl', preserveDrawingBuffer: true });
app.ticker.stop();
$('palco').insertBefore(app.canvas, $('vinheta'));
app.canvas.id = 'pixi';
const mundo = new PIXI.Container(); app.stage.addChild(mundo);
const tela = new PIXI.Container(); app.stage.addChild(tela);
const circ = (r, c, a = 1) => new PIXI.Graphics().circle(0, 0, r).fill({ color: c, alpha: a });
const R = rng(99);
const poeira = Array.from({ length: 70 }, () => { const g = circ(1.5 + R() * 2.5, 0xfff1c2, 1); tela.addChild(g); return { g, x: R() * W, y: R() * H, v: 6 + R() * 14, ph: R() * 6, a: .25 + R() * .5 }; });
const petal = () => new PIXI.Graphics().ellipse(0, 0, 9, 5).fill({ color: R() > .5 ? 0xf6d03a : 0xe8b81f }).stroke({ width: 1.5, color: 0x9a7210 });
const petalas = Array.from({ length: 28 }, () => { const g = petal(); mundo.addChild(g); return { g, x0: MUNDO.m(LAYOUT.ipe.x - 1.9) + R() * MUNDO.m(4), t0: R() * 10, v: 60 + R() * 50, sw: 30 + R() * 50, ph: R() * 6, rs: (R() - .5) * 6 }; });
const brilhoC0 = new PIXI.Container(); app.stage.addChildAt(brilhoC0, 0); const brilhoC = new PIXI.Container(); brilhoC0.addChild(brilhoC);
const faiscas = Array.from({ length: 46 }, () => { const g = new PIXI.Graphics().star(0, 0, 4, 9, 2.5).fill({ color: R() > .4 ? 0xb8fff4 : 0xfff6c8 }); brilhoC.addChild(g); return { g, a: R() * 6.28, rad: 30 + R() * 140, v: 30 + R() * 50, t0: R() * 3, s: .5 + R() * .9 }; });
const ORB = P(MUNDO.m(LAYOUT.brilho.x), -MUNDO.m(LAYOUT.brilho.h));   // no quintal (camada quintal)

// containers Pixi na mesma perspectiva das camadas SVG (ver MUNDO.camada)
function pixiCamada(c, cam, p) {
  c.position.set(W / 2, H / 2); c.scale.set(cam.z * p); c.rotation = cam.rot * Math.PI / 180;
  c.pivot.set(cam.x, (cam.y - MUNDO.yHorizonte * (1 - p)) / p);
}
function pixi(t, cam) {
  pixiCamada(mundo, cam, P_.arvore); pixiCamada(brilhoC0, cam, P_.quintal);
  for (const p of poeira) {
    const y = ((p.y - p.v * t) % H + H) % H, x = p.x + Math.sin(t * 0.7 + p.ph) * 20;
    p.g.position.set(x, y); p.g.alpha = p.a * (0.5 + 0.5 * Math.sin(t * 2 + p.ph)) * (0.6 + 0.4 * (1 - y / H));
  }
  for (const p of petalas) {
    const tt = ((t - p.t0) % 4 + 4) % 4, y = -MUNDO.m(4.6) + tt * p.v * 3.2, x = p.x0 - tt * 40 + Math.sin(tt * 2.2 + p.ph) * p.sw;
    p.g.position.set(x, y); p.g.rotation = tt * p.rs; p.g.scale.set(1, Math.abs(Math.cos(tt * 3 + p.ph)) * .8 + .2);
    p.g.alpha = y > 0 ? 0 : clamp(1 - (y + 150) / 300, 0, 1) * 0.95 + 0.05;
  }
  const on = smooth(prog(t, 2.55, 3.1));
  brilhoC.position.set(ORB.x, ORB.y + Math.sin(t * 2.4) * 10 * on);
  for (const s of faiscas) {
    const tt = ((t - s.t0) % 3 + 3) % 3;
    s.g.position.set(Math.cos(s.a + tt * 0.6) * s.rad * (0.4 + tt * 0.25), Math.sin(s.a + tt * 0.6) * s.rad * 0.5 - tt * s.v);
    s.g.alpha = on * Math.sin(Math.PI * tt / 3) * (0.6 + 0.4 * Math.sin(t * 12 + s.a * 5));
    s.g.scale.set(s.s * (0.6 + 0.4 * Math.sin(t * 9 + s.a)));
    s.g.rotation = t * 2 + s.a;
  }
  app.renderer.render(app.stage);
}

// ---------------- elementos animados do cenário ----------------
const n1 = noise1(31), n2 = noise1(32);
function brilho(t) {
  const on = smooth(prog(t, 2.55, 3.1));
  const pulse = 0.85 + 0.15 * Math.sin(t * 6.5) + 0.05 * Math.sin(t * 17);
  const y = ORB.y + Math.sin(t * 2.4) * 10 * on - (1 - on) * 60;
  if (on <= 0) return '';
  return `<g opacity="${f(on)}" style="mix-blend-mode:screen">
    <ellipse cx="${ORB.x}" cy="${-MUNDO.m(0.5)}" rx="${f(420 * pulse)}" ry="${f(200 * pulse)}" fill="url(#gBrilho)" opacity=".45"/>
    <circle cx="${ORB.x}" cy="${f(y)}" r="${f(190 * pulse)}" fill="url(#gBrilho)"/>
    <circle cx="${ORB.x}" cy="${f(y)}" r="${f(34 * pulse)}" fill="#f4fffd"/>
    <path d="M${ORB.x} ${f(y - 70 * pulse)} L${ORB.x + 9} ${f(y - 9)} L${ORB.x + 70 * pulse} ${f(y)} L${ORB.x + 9} ${f(y + 9)} L${ORB.x} ${f(y + 70 * pulse)} L${ORB.x - 9} ${f(y + 9)} L${ORB.x - 70 * pulse} ${f(y)} L${ORB.x - 9} ${f(y - 9)}Z" fill="#ffffff" opacity=".9" transform="rotate(${f(t * 25)} ${ORB.x} ${f(y)})"/></g>`;
}
function pipa(t) {
  const x = 820 + n1(t * .3) * 40, y = 260 + n2(t * .4) * 30, a = n1(t * .8 + 4) * 12;
  let tail = `M0 46`; for (let i = 1; i <= 8; i++) tail += ` L${f(Math.sin(t * 5 + i * .9) * 10 * i / 4)} ${46 + i * 16}`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(.55)">
    <path d="M${f(-120)} 900 Q -80 400 0 40" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".7"/>
    <path d="M0 -50 L36 0 L0 46 L-36 0Z" fill="#e63946" stroke="#3a2a24" stroke-width="3"/><path d="M0 -50 L0 46 M-36 0 L36 0" stroke="#3a2a24" stroke-width="2"/>
    <path d="M0 -50 L36 0 L0 0Z" fill="#f1c40f"/><path d="${tail}" stroke="#3a2a24" stroke-width="2" fill="none"/>
    ${[2, 4, 6, 8].map(i => `<path d="M${f(Math.sin(t * 5 + i * .9) * 10 * i / 4 - 8)} ${46 + i * 16} l8 -6 l8 6 l-8 6z" fill="${i % 4 ? '#2a9d8f' : '#e63946'}"/>`).join('')}</g>`;
}
function varal(t) {
  let s = '';
  const cores = ['#e76f51', '#2a9d8f', '#f4f1de', '#e9c46a', '#5b8bd9'];
  for (let i = 0; i < 5; i++) {
    const V0 = MUNDO.m(LAYOUT.varal.x0), V1 = MUNDO.m(LAYOUT.varal.x1), x = V0 + (i + 0.5) * (V1 - V0) / 5, y = -MUNDO.m(LAYOUT.varal.h) + 6 + Math.sin((x - V0) / (V1 - V0) * Math.PI) * 50;
    const sk = Math.sin(t * 2.3 + i) * 6 + n1(t + i) * 4;
    s += `<g transform="translate(${f(x)} ${f(y)}) scale(2.1) skewX(${f(sk)})">` + (i % 2 ? `<path d="M-30 0 h60 l-6 70 h-48z" fill="${cores[i]}" stroke="#3a2a24" stroke-width="3"/>` :
      `<path d="M-34 0 h68 l10 22 l-14 6 v50 h-50 v-50 l-14 -6z" fill="${cores[i]}" stroke="#3a2a24" stroke-width="3"/>`) + `<path d="M-14 -4 v8 M14 -4 v8" stroke="#8b5a2b" stroke-width="5"/></g>`;
  }
  return s;
}
// gato no muro da casa D (olha para o brilho)
function gato(t) {
  const look = smooth(prog(t, 2.75, 3.0)), turnCam = smooth(prog(t, 5.6, 5.9)) * (1 - smooth(prog(t, 7.2, 7.5)));
  const tail = Math.sin(t * 2.2) * 18 * (1 - look * .6) + (t > 3.5 ? 26 : 0) * look;
  const hx = 1985 + 22 * look, ears = look ? -4 : 0;
  return `<g transform="translate(${MUNDO.m(LAYOUT.gato.x)} ${-MUNDO.m(LAYOUT.gato.h)}) scale(-1 1)">
    <path d="M-30 0 Q -36 -60 0 -70 Q 34 -66 30 0Z" fill="#3b3b44" stroke="#1e1e24" stroke-width="3"/>
    <path d="M24 -6 Q 60 ${f(-10 - tail)} 70 ${f(-60 - tail)}" stroke="#3b3b44" stroke-width="12" fill="none" stroke-linecap="round"/>
    <g transform="translate(${f(hx - 1960 - 25 + turnCam * -10)} -82) rotate(${f(-8 * look)})">
      <circle r="27" fill="#3b3b44" stroke="#1e1e24" stroke-width="3"/>
      <path d="M-24 ${-8 + ears} L-20 -40 L-4 -22Z M24 ${-8 + ears} L20 -40 L4 -22Z" fill="#3b3b44" stroke="#1e1e24" stroke-width="3"/>
      <ellipse cx="${f(-9 + look * 5 - turnCam * 5)}" cy="-2" rx="6" ry="${f(look ? 9 : 2.5)}" fill="#c9f26b"/><ellipse cx="${f(11 + look * 5 - turnCam * 5)}" cy="-2" rx="6" ry="${f(look ? 9 : 2.5)}" fill="#c9f26b"/>
      <ellipse cx="${f(-9 + look * 7 - turnCam * 6)}" cy="-2" rx="2" ry="${f(look ? 7 : 2)}" fill="#111"/><ellipse cx="${f(11 + look * 7 - turnCam * 6)}" cy="-2" rx="2" ry="${f(look ? 7 : 2)}" fill="#111"/>
      <path d="M-3 10 l3 3 l3 -3" stroke="#e7a3a3" stroke-width="3" fill="none"/></g></g>`;
}

// ---------------- personagem: sombras de contato ----------------
function sombras(pz) {
  const s = [];
  for (const ft of [pz.footN, pz.footF]) {
    const h = clamp((-36 - ft.ankle.y) / 70, 0, 1);
    s.push(`<ellipse cx="${f(ft.ankle.x + 28)}" cy="2" rx="${f(78 * (1 - h * .4))}" ry="${f(13 * (1 - h * .4))}" fill="#2a1f30" opacity="${f(.42 * (1 - h * .7))}"/>`);
  }
  const cx = (pz.footN.ankle.x + pz.footF.ankle.x) / 2;
  s.unshift(`<ellipse cx="${f(cx - 150)}" cy="16" rx="300" ry="34" fill="url(#gSombra)" opacity=".75"/>`);
  return s.join('');
}

// ---------------- legendas ----------------
const leg = document.getElementById('legenda');
const DESTAQUE = new Set(['pera', 'viu', 'aquilo?', 'nunca', 'algo', 'assim', 'aqui!']);
let blocoAtual = -1;
function legendas(t) {
  const i = blocos.findIndex(b => t >= b.inicio - 0.05 && t < b.fim);
  if (i !== blocoAtual) {
    blocoAtual = i;
    leg.innerHTML = i < 0 ? '' : blocos[i].palavras.map((p, k) => `<span class="w${DESTAQUE.has(p.texto.toLowerCase()) ? ' d' : ''}" data-k="${k}">${p.texto}</span>`).join(' ');
  }
  if (i < 0) { leg.style.opacity = 0; return; }
  const b = blocos[i], k = easeOut(clamp((t - b.inicio + 0.05) / 0.16));
  leg.style.opacity = clamp((b.fim - t) / 0.08) * k;
  leg.style.transform = `translate(-50%, ${f((1 - k) * 30)}px) scale(${f(0.86 + 0.14 * k)})`;
  leg.querySelectorAll('span').forEach((s, n) => {
    const p = b.palavras[n], on = t >= p.inicio - 0.02, now = on && t < p.fim + 0.05;
    s.classList.toggle('falada', on); s.style.transform = `scale(${now ? 1.1 : 1})`;
  });
}

// ---------------- onomatopeia / marca de surpresa ----------------
function surpresaFX(t, pz) {
  const k = prog(t, 3.55, 3.75), out = prog(t, 4.25, 4.5);
  if (k <= 0 || out >= 1) return '';
  const e = easeOut(k), a = 1 - out;
  const hx = pz.hip.x + 30, hy = pz.hip.y - 560;
  let s = `<g transform="translate(${f(hx)} ${f(hy)}) scale(${f(0.4 + 0.6 * e)})" opacity="${f(a)}">`;
  for (let i = 0; i < 5; i++) { const ang = -150 + i * 30; s += `<path d="M0 0 L${f(9)} 0" transform="rotate(${ang}) translate(${f(70 + e * 40)} 0) scale(4 1)" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M0 0 L${f(9)} 0" transform="rotate(${ang}) translate(${f(70 + e * 40)} 0) scale(4 1)" stroke="#2a1a16" stroke-width="3" stroke-linecap="round" opacity=".0"/>`; }
  s += `<text x="0" y="-150" font-family="Fredoka" font-weight="700" font-size="130" fill="#ffd43b" stroke="#2a1a16" stroke-width="8" paint-order="stroke" text-anchor="middle" transform="rotate(${f(-8 + Math.sin(t * 30) * 2)})">!?</text></g>`;
  return s;
}

// ---------------- montagem ----------------
const tl = timeline();
const boca = prepararBoca(palavras, envelope);
const anim = criarAnimador(tl, boca);
function pintada(cam, p, yoff) {      // fundos pintados muito distantes (céu, morro): só pan/tilt/zoom proporcionais
  const z = 1 + (cam.z - 1) * p;
  return `translate(${W / 2} ${H / 2}) rotate(${f(cam.rot * p)}) scale(${z.toFixed(4)}) translate(${f(-cam.x * p)} ${f(-cam.y + yoff)})`;
}
function seek(t) {
  const cam = anim.camera(t), pz = anim.pose(t);
  for (const [k, p] of Object.entries(CAMADAS)) { const g = $('L' + k); if (g) g.setAttribute('transform', MUNDO.camada(cam, p) + (k === 'pers' || k === 'sombra' || k === 'fx' ? ` scale(${K_RIG.toFixed(5)})` : '')); }
  $('Lnuvens').setAttribute('transform', pintada({ ...cam, x: cam.x + t * 40 / 0.01 * 0.3 }, 0.01, 170));
  $('Lmorro').setAttribute('transform', pintada(cam, 0.02, -141));
  $('Lchao').innerHTML = chao(MUNDO, cam, W, H) + manchas(cam);
  $('Lpipa').innerHTML = pipa(t);
  $('Lpipa').setAttribute('transform', `translate(${f(-(cam.x - 900) * 0.1)} 0)`);
  // copa do ipê balança no vento
  $('copaG').setAttribute('transform', `rotate(${f(n1(t * 0.6) * 0.9)} ${MUNDO.m(LAYOUT.ipe.x)} ${-MUNDO.m(3.1)}) translate(${f(n2(t * .8) * 8)} 0)`);
  $('brilho').innerHTML = brilho(t);
  const arb = prog(t, 2.5, 3.2) * (1 - prog(t, 3.2, 3.6));
  $('arbustoD') && $('arbustoD').setAttribute('transform', `rotate(${f(Math.sin(t * 38) * 1.6 * arb)} ${MUNDO.m(LAYOUT.arbusto.x)} 0)`);
  const vg = $('varal'); vg.innerHTML = `<path d="M${MUNDO.m(LAYOUT.varal.x0)} ${-MUNDO.m(LAYOUT.varal.h)} Q${MUNDO.m((LAYOUT.varal.x0 + LAYOUT.varal.x1) / 2)} ${-MUNDO.m(LAYOUT.varal.h) + 70} ${MUNDO.m(LAYOUT.varal.x1)} ${-MUNDO.m(LAYOUT.varal.h)}" stroke="#555" stroke-width="5" fill="none"/>` + varal(t);
  $('Lsombra').innerHTML = sombras(pz);
  $('gatoG').innerHTML = gato(t);
  // sombra das folhas sobre o personagem quando passa sob o ipê + luz do brilho
  const hxm = pz.hip.x * K_RIG / MUNDO.pxPorMetro;   // quadril em metros
  const sob = smooth(prog(hxm, LAYOUT.ipe.x - 2.4, LAYOUT.ipe.x - 1.9)) * (1 - smooth(prog(hxm, LAYOUT.ipe.x + 1.6, LAYOUT.ipe.x + 2.2)));
  const flick = 0.04 * Math.sin(t * 9) * sob;
  const glow = smooth(prog(t, 2.6, 3.2));
  const pg = $('persG');
  pg.innerHTML = personagem(pz);
  pg.setAttribute('style', `filter: brightness(${f(1 - 0.16 * sob + flick)}) drop-shadow(${f(10 * glow)}px ${f(-4 * glow)}px ${f(16 * glow)}px rgba(110,255,230,${f(0.26 * glow)}))`);
  $('Lfx').innerHTML = surpresaFX(t, pz);
  for (let i = 0; i < 6; i++) $('raio' + i).setAttribute('opacity', f(0.025 + 0.018 * Math.sin(t * 0.8 + i * 1.3)));
  pixi(t, cam);
  legendas(t);
}
registrarCena({ width: W, height: H, fps: FPS, duration: DUR, seek });

// ---------------- validação (node lib/quadros.mjs cena.html --validar) ----------------
window.__cena.validar = () => {
  const loc = validarLocomocao(t => {
    const pz = anim.pose(t); personagem(pz);           // desenha para obter as juntas reais (IK)
    return { pes: { N: footAt('N', t), F: footAt('F', t) }, quadris: { ...JUNTAS.quadris },
      joelhos: { N: JUNTAS.N.joelho, F: JUNTAS.F.joelho }, tornozelos: { N: JUNTAS.N.tornozelo, F: JUNTAS.F.tornozelo },
      geo: footAt, coxa: RIG.coxa, canela: RIG.canela, frente: RIG.frente, escala: K_RIG };
  }, { de: 0, ate: DUR, fps: FPS, subamostras: 4 });
  // escala: altura real do personagem desenhado (pose neutra antes do susto) e elementos de referência
  seek(4.3);
  const esc = registroEscala(MUNDO);
  const bb = $('persG').getBBox();
  esc.rig('personagem em pé (bbox, t=4,3 s)', bb.height * K_RIG, MUNDO.m(REF.adulto));
  esc.objeto('porta da casa D', { altura: 2.1, d: PROF.casas }, REF.porta.altura);
  esc.objeto('porta do sobrado', { altura: 2.1, d: PROF.sobrado }, REF.porta.altura);
  esc.objeto('portão de pedestre Nº 127', { altura: LAYOUT.portao.altura, d: PROF.muros }, REF.portao.altura);
  esc.objeto('portão de garagem', { altura: 2.3, d: PROF.muros }, REF.portaGaragem.altura);
  esc.objeto('muro da casa D', { altura: LAYOUT.muroD.altura, d: PROF.muros }, REF.muro);
  esc.objeto('casa térrea D (paredes)', { altura: 3.3, d: PROF.casas }, REF.casaTerrea);
  esc.objeto('casa térrea B (paredes)', { altura: 3.2, d: PROF.casas }, REF.casaTerrea);
  esc.objeto('sobrado azul', { altura: 6.4, d: PROF.sobrado }, REF.sobrado);
  esc.objeto('poste', { altura: 10, d: PROF.frente }, REF.posteEnergia);
  esc.razao('personagem ÷ portão (mesmo plano aprox.)', bb.height * K_RIG, MUNDO.m(LAYOUT.portao.altura), REF.adulto / REF.portao.altura, 0.12);
  const e = esc.relatorio();
  return { erros: [...loc.erros, ...e.erros], avisos: [...loc.avisos, ...e.avisos], locomocao: loc.resumo, escala: e.tabela };
};
window.__dbg = { anim, PASSOS, HIP_FINAL };
pronto();
