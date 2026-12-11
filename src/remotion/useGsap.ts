import { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import gsap from 'gsap';

/**
 * Usa uma timeline GSAP dentro do Remotion de forma determinística:
 * a timeline é criada pausada e "seekada" para frame/fps a cada quadro.
 * Ex.: const ref = useGsap((tl, el) => tl.from(el.querySelector('.x'), {y: 200}));
 */
export function useGsap<T extends HTMLElement | SVGElement>(
  construir: (tl: gsap.core.Timeline, raiz: T) => void,
) {
  const ref = useRef<T>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      construir(tl, ref.current as T);
      tlRef.current = tl;
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    tlRef.current?.seek(frame / fps, false);
  }, [frame, fps]);

  return ref;
}
