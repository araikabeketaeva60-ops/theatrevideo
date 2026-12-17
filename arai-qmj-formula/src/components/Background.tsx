import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, rgba} from '../BrandTheme';

/** Midnight navy stage: soft light pools, thin gold geometry, paper grain, cinematic vignette. */
export const Background: React.FC<{lines?: boolean}> = ({lines = true}) => {
  const f = useCurrentFrame();
  const drift = Math.sin(f / 90) * 40;
  const drift2 = Math.cos(f / 120) * 50;
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -300 + drift, top: -200, width: 1100, height: 1100, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(C.gold, 0.13)}, ${rgba(C.gold, 0)} 65%)`}} />
      <div style={{position: 'absolute', right: -380 + drift2, bottom: 80, width: 1200, height: 1200, borderRadius: '50%', background: `radial-gradient(circle, ${rgba('#2A4470', 0.55)}, ${rgba(C.navy, 0)} 65%)`}} />
      <div style={{position: 'absolute', left: 200 - drift2, top: 900, width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(C.burgundy, 0.12)}, ${rgba(C.burgundy, 0)} 65%)`}} />
      {lines ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
          <g stroke={rgba(C.gold, 0.22)} strokeWidth={1} fill="none">
            <line x1={60} y1={0} x2={60} y2={1920} />
            <line x1={1020} y1={0} x2={1020} y2={1920} />
            <line x1={0} y1={1600} x2={1080} y2={1600} strokeDasharray="2 10" />
            <circle cx={980 + drift * 0.3} cy={300} r={210} />
            <circle cx={100 - drift * 0.3} cy={1700} r={160} />
            <path d={`M ${760 + drift * 0.2} 1880 L 1080 ${1560 + drift * 0.2}`} />
          </g>
          <g fill={rgba(C.gold, 0.35)}>
            <circle cx={60} cy={260} r={3} />
            <circle cx={1020} cy={1600} r={3} />
          </g>
        </svg>
      ) : null}
      {/* paper grain */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={4} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 85% 70% at 50% 48%, ${rgba('#000000', 0)} 55%, ${rgba('#03060C', 0.55)} 100%)`}} />
);
