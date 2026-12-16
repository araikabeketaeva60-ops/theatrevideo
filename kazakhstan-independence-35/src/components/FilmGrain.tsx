import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/** Minimal animated film grain (SVG turbulence, new seed every frame) + cinematic vignette. */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', opacity, mixBlendMode: 'overlay'}}>
        <filter id={`grain-${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 78% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(6,12,24,${strength}) 100%)`,
    }}
  />
);

/** Soft warm light leak sweeping across — used sparingly. */
export const LightLeak: React.FC<{progress: number; strength?: number}> = ({progress, strength = 0.22}) => {
  const x = -30 + progress * 160;
  const a = Math.sin(Math.PI * Math.min(1, Math.max(0, progress))) * strength;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        background: `radial-gradient(ellipse 45% 70% at ${x}% 20%, rgba(255,200,130,${a}) 0%, rgba(214,181,122,${a * 0.4}) 35%, rgba(0,0,0,0) 70%)`,
      }}
    />
  );
};
