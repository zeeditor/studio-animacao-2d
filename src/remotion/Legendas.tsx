import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type Palavra = { inicio: number; fim: number; texto: string };
export type Bloco = { inicio: number; fim: number; texto: string; palavras?: Palavra[] };

/** Legendas sincronizadas (formato de lib/tts.py → *.legendas.json), com destaque por palavra. */
export const Legendas: React.FC<{ blocos: Bloco[]; estilo?: React.CSSProperties; destaque?: string }> = ({
  blocos, estilo, destaque = '#FFD43B',
}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const b = blocos.find((x) => t >= x.inicio && t < x.fim);
  if (!b) return null;
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, bottom: 300, textAlign: 'center', color: '#fff',
      font: '800 72px/1.15 Inter, sans-serif', WebkitTextStroke: '3px #111', paintOrder: 'stroke fill',
      textShadow: '0 6px 0 #111', ...estilo }}>
      {b.palavras?.length
        ? b.palavras.map((p, i) => (
            <span key={i} style={{ color: t >= p.inicio ? destaque : undefined }}>{p.texto}{' '}</span>
          ))
        : b.texto}
    </div>
  );
};
