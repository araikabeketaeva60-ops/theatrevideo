import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';

/** Animated 35 mm-style grain from pre-generated noise plates (public/assets/grain_*.png). */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.08}) => {
  const frame = useCurrentFrame();
  const i = frame % 6;
  const dx = Math.round(random(`gx${frame}`) * 40 - 20);
  const dy = Math.round(random(`gy${frame}`) * 40 - 20);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity, overflow: 'hidden'}}>
      <Img src={staticFile(`assets/grain_${i}.png`)} style={{position: 'absolute', left: -20 + dx, top: -20 + dy, width: 1120, height: 1960}} />
    </AbsoluteFill>
  );
};
