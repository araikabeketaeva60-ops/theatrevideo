import React from 'react';
import {C, F, GOLD_GRADIENT} from '../theme';

export type Seg = {t: string; gold?: boolean; ice?: boolean};

const extrude = (depth: number, gold: boolean) => {
  const s: string[] = [];
  for (let i = 1; i <= depth; i++) {
    const k = i / depth;
    const col = gold
      ? `rgb(${Math.round(150 - 90 * k)},${Math.round(112 - 70 * k)},${Math.round(60 - 40 * k)})`
      : `rgb(${Math.round(150 - 120 * k)},${Math.round(170 - 135 * k)},${Math.round(195 - 150 * k)})`;
    s.push(`0px ${i}px 0px ${col}`);
  }
  s.push(`0px ${depth + 6}px 18px rgba(0,0,0,0.55)`, `0px ${depth + 20}px 50px rgba(0,0,0,0.45)`);
  return s.join(',');
};

/**
 * Volumetric (extruded) typography. Two stacked layers so gradient-filled glyphs keep
 * their extrusion shadow underneath.
 */
export const Text3D: React.FC<{
  segs: Seg[];
  size: number;
  font?: string;
  weight?: number;
  depth?: number;
  letterSpacing?: number;
  glow?: number;
  style?: React.CSSProperties;
  lineHeight?: number;
  italic?: boolean;
}> = ({segs, size, font = F.sans, weight = 800, depth = 8, letterSpacing = -0.5, glow = 0, style, lineHeight = 1.05, italic}) => {
  const base: React.CSSProperties = {
    fontFamily: font,
    fontWeight: weight,
    fontSize: size,
    letterSpacing,
    lineHeight,
    whiteSpace: 'pre',
    fontStyle: italic ? 'italic' : undefined,
  };
  return (
    <div style={{position: 'relative', display: 'inline-block', ...style}}>
      {/* extrusion layer */}
      <div style={{...base, position: 'absolute', inset: 0}} aria-hidden>
        {segs.map((s, i) => (
          <span key={i} style={{color: s.gold ? C.goldDark : '#3a4a63', textShadow: extrude(depth, !!s.gold)}}>
            {s.t}
          </span>
        ))}
      </div>
      {/* face layer */}
      <div style={{...base, position: 'relative'}}>
        {segs.map((s, i) =>
          s.gold ? (
            <span
              key={i}
              style={{
                backgroundImage: GOLD_GRADIENT,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: glow ? `drop-shadow(0 0 ${glow}px rgba(214,181,122,0.85))` : undefined,
              }}
            >
              {s.t}
            </span>
          ) : (
            <span
              key={i}
              style={{
                backgroundImage: s.ice
                  ? 'linear-gradient(180deg, #FFFFFF 0%, #DCECF8 70%, #B9D6EE 100%)'
                  : 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 55%, #DCECF8 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: glow ? `drop-shadow(0 0 ${glow * 0.7}px rgba(220,236,248,0.7))` : undefined,
              }}
            >
              {s.t}
            </span>
          ),
        )}
      </div>
    </div>
  );
};

/** Small glassy caption pill used for overlay captions */
export const GlassPill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 18,
      padding: '22px 40px',
      borderRadius: 999,
      background: 'linear-gradient(135deg, rgba(16,28,48,0.78), rgba(16,28,48,0.55))',
      border: '1.5px solid rgba(214,181,122,0.55)',
      boxShadow: '0 20px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
      backdropFilter: 'blur(14px)',
      ...style,
    }}
  >
    {children}
  </div>
);
