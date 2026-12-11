import React from 'react';
import { Composition } from 'remotion';
import { Exemplo, exemploSchemaPadrao } from './composicoes/Exemplo';

/**
 * Registro de composições. Cada produção pode registrar a sua aqui
 * (importando de producoes/<slug>/...) ou ter seu próprio Root.
 */
export const Root: React.FC = () => (
  <>
    <Composition
      id="Exemplo"
      component={Exemplo}
      durationInFrames={120}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={exemploSchemaPadrao}
    />
  </>
);
