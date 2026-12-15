import React from 'react';
import {GOLD_GRADIENT} from '../config/theme';

type Props = {
  children: string;
  fontSize: number;
  fontFamily: string;
  fontWeight?: number;
  letterSpacing?: string | number;
  /** 0..1 position of the specular light sweep (outside 0..1 = hidden) */
  sweep?: number;
  /** extrusion depth in layers (3D effect) */
  depth?: number;
  glow?: number;
  lineHeight?: number;
  style?: React.CSSProperties;
};

const EXTRUDE = ['#7a5512', '#6b4a10', '#5d400d', '#4f350b', '#422c09', '#362307', '#2b1c05', '#211504', '#181003', '#100a02'];

/** Luxury metallic-gold, subtly 3-D text: extruded back layers + gradient face + moving specular sweep. */
export const MetallicGoldText: React.FC<Props> = ({
  children, fontSize, fontFamily, fontWeight = 700, letterSpacing = 0, sweep = -1, depth = 8, glow = 0.55, lineHeight = 1, style,
}) => {
  const base: React.CSSProperties = {
    fontFamily, fontSize, fontWeight, letterSpacing, lineHeight, whiteSpace: 'pre', display: 'block',
  };
  const sweepPos = 130 - sweep * 160; // background-position %
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        filter: `drop-shadow(0 0 ${fontSize * 0.12}px rgba(244,215,139,${0.45 * glow})) drop-shadow(0 ${fontSize * 0.06}px ${fontSize * 0.08}px rgba(0,0,0,0.65))`,
        ...style,
      }}
    >
      {Array.from({length: depth}).map((_, i) => {
        const k = depth - i;
        return (
          <span
            key={i}
            aria-hidden
            style={{
              ...base,
              position: 'absolute',
              left: 0,
              top: 0,
              color: EXTRUDE[Math.min(EXTRUDE.length - 1, Math.round((k / depth) * (EXTRUDE.length - 1)))],
              transform: `translate(${k * fontSize * 0.0035}px, ${k * fontSize * 0.006}px)`,
            }}
          >
            {children}
          </span>
        );
      })}
      <span
        style={{
          ...base,
          position: 'relative',
          backgroundImage: GOLD_GRADIENT,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextStroke: `${Math.max(0.6, fontSize * 0.004)}px rgba(255,236,170,0.55)`,
        }}
      >
        {children}
      </span>
      {sweep >= -0.2 && sweep <= 1.2 ? (
        <span
          aria-hidden
          style={{
            ...base,
            position: 'absolute',
            left: 0,
            top: 0,
            backgroundImage:
              'linear-gradient(110deg, rgba(255,255,255,0) 38%, rgba(255,252,235,0.15) 44%, rgba(255,255,255,0.95) 50%, rgba(255,252,235,0.15) 56%, rgba(255,255,255,0) 62%)',
            backgroundSize: '260% 100%',
            backgroundPosition: `${sweepPos}% 0`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            mixBlendMode: 'screen',
          }}
        >
          {children}
        </span>
      ) : null}
    </div>
  );
};
