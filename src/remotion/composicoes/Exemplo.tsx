import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { useGsap } from '../useGsap';
import { Legendas, Bloco } from '../Legendas';

export const exemploSchemaPadrao = {
  titulo: 'REMOTION',
  blocos: [
    { inicio: 0.3, fim: 2, texto: 'Composição em React' },
    { inicio: 2, fim: 4, texto: 'com GSAP sincronizado' },
  ] as Bloco[],
};

export const Exemplo: React.FC<typeof exemploSchemaPadrao> = ({ titulo, blocos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame: frame - 6, fps, config: { damping: 12, mass: 0.8 } });
  const fundo = interpolate(frame, [0, 120], [0, 40], { easing: Easing.inOut(Easing.cubic) });

  const svgRef = useGsap<SVGSVGElement>((tl, el) => {
    tl.from(el.querySelector('#bola'), { y: -900, duration: 0.8, ease: 'bounce.out' }, 0.4)
      .to(el.querySelector('#bola'), { scaleX: 1.25, scaleY: 0.8, transformOrigin: '50% 100%', duration: 0.1, yoyo: true, repeat: 1 }, 1.2);
  });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(${180 + fundo}deg,#3A0CA3,#F72585)` }}>
      <div style={{ position: 'absolute', top: 280, width: '100%', textAlign: 'center', color: '#fff',
        font: '900 120px Inter, sans-serif', transform: `scale(${entrada})` }}>{titulo}</div>
      <svg ref={svgRef} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <ellipse cx="540" cy="1310" rx="160" ry="24" fill="#000" opacity=".25" />
        <circle id="bola" cx="540" cy="1180" r="130" fill="#FFD43B" stroke="#1b1b1b" strokeWidth="10" />
      </svg>
      <Legendas blocos={blocos} />
    </AbsoluteFill>
  );
};
