import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';

// Cinematic vignette with burgundy-tinted edges.
export const Grade: React.FC<{strength?: number}> = ({strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 75% 60% at 50% 42%, rgba(0,0,0,0) 45%, rgba(41,8,16,0.55) 78%, rgba(16,9,12,0.92) 100%)',
        opacity: strength,
      }}
    />
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, rgba(16,9,12,0.55) 0%, rgba(16,9,12,0) 18%, rgba(16,9,12,0) 70%, rgba(16,9,12,0.7) 100%)',
        opacity: strength,
      }}
    />
  </AbsoluteFill>
);

// Fine animated film grain.
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Drifting gold dust.
export const GoldDust: React.FC<{count?: number; opacity?: number; seed?: string}> = ({count = 46, opacity = 1, seed = 'dust'}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const parts = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => ({
        x: random(`${seed}x${i}`) * width,
        y: random(`${seed}y${i}`) * height,
        r: 1.2 + random(`${seed}r${i}`) ** 3 * 5,
        sp: 0.25 + random(`${seed}s${i}`) * 0.9,
        ph: random(`${seed}p${i}`) * Math.PI * 2,
        tw: 0.04 + random(`${seed}t${i}`) * 0.08,
      })),
    [count, width, height, seed]
  );
  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {parts.map((p, i) => {
        const yy = (((p.y - f * p.sp * 1.6) % height) + height) % height;
        const xx = p.x + Math.sin(f * 0.02 + p.ph) * 18;
        const a = 0.35 + 0.65 * Math.abs(Math.sin(f * p.tw + p.ph));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xx,
              top: yy,
              width: p.r * 2,
              height: p.r * 2,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #FFF4CF 0%, #D4AF37 45%, rgba(212,175,55,0) 75%)',
              opacity: a,
              filter: p.r > 4 ? 'blur(1.5px)' : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Gold-white flash used on impact frames.
export const Flash: React.FC<{at: number; len?: number; peak?: number}> = ({at, len = 10, peak = 0.85}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + len], [0, peak, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 45%, rgba(255,248,225,1) 0%, rgba(245,222,170,0.9) 35%, rgba(212,175,55,0.6) 70%, rgba(80,13,32,0.4) 100%)',
        opacity: o,
        mixBlendMode: 'screen',
      }}
    />
  );
};

// Slow warm light leak drifting across the frame.
export const LightLeak: React.FC<{from: number; to: number; intensity?: number}> = ({from, to, intensity = 0.35}) => {
  const f = useCurrentFrame();
  if (f < from || f > to) return null;
  const p = (f - from) / (to - from);
  const o = Math.sin(p * Math.PI) * intensity;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 45% at ${-10 + p * 120}% ${30 + p * 20}%, rgba(245,222,170,0.9) 0%, rgba(212,175,55,0.45) 35%, rgba(212,175,55,0) 70%)`,
        opacity: o,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
};
