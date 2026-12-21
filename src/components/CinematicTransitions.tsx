import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {clamp, rnd, tw} from '../util';

/** Animated film grain from a procedurally generated noise tile */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const ox = Math.floor(rnd(f * 3) * 512);
  const oy = Math.floor(rnd(f * 7 + 1) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('tex/grain.png')})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: '512px 512px',
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.65, color = '8,16,30'}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Radial colour flash (golden flash, light burst) */
export const Flash: React.FC<{
  at: number;
  dur?: number;
  color?: string;
  peak?: number;
  x?: string;
  y?: string;
  blend?: React.CSSProperties['mixBlendMode'];
}> = ({at, dur = 12, color = C.gold, peak = 0.9, x = '50%', y = '50%', blend = 'screen'}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < -2 || t > dur) return null;
  const o = t < 0 ? tw(t, -2, 0, 0, peak) : peak * Math.pow(1 - t / dur, 1.6);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,1) 0%, ${color} 25%, rgba(0,0,0,0) 75%)`,
        opacity: o,
        mixBlendMode: blend,
        pointerEvents: 'none',
      }}
    />
  );
};

/** Diagonal anamorphic light sweep */
export const LightSweep: React.FC<{at: number; dur?: number; color?: string; angle?: number; opacity?: number}> = ({
  at,
  dur = 24,
  color = 'rgba(255,236,190,0.9)',
  angle = 115,
  opacity = 0.7,
}) => {
  const f = useCurrentFrame();
  const p = (f - at) / dur;
  if (p < 0 || p > 1) return null;
  const pos = -40 + p * 180;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${angle}deg, rgba(0,0,0,0) ${pos - 18}%, ${color} ${pos}%, rgba(0,0,0,0) ${pos + 18}%)`,
        mixBlendMode: 'screen',
        opacity: opacity * Math.sin(p * Math.PI),
        pointerEvents: 'none',
      }}
    />
  );
};

/** Horizontal anamorphic lens streak */
export const LensStreak: React.FC<{y: number; opacity: number; color?: string}> = ({y, opacity, color = C.gold}) => (
  <div
    style={{
      position: 'absolute',
      left: -200,
      right: -200,
      top: y - 3,
      height: 6,
      background: `linear-gradient(90deg, rgba(0,0,0,0), ${color} 35%, #fff 50%, ${color} 65%, rgba(0,0,0,0))`,
      filter: 'blur(3px)',
      boxShadow: `0 0 40px 10px ${color}`,
      opacity,
      mixBlendMode: 'screen',
    }}
  />
);

/** God rays coming from a point */
export const GodRays: React.FC<{x: string; y: string; opacity: number; color?: string; rot?: number}> = ({
  x,
  y,
  opacity,
  color = 'rgba(255,230,170,0.55)',
  rot = 0,
}) => (
  <AbsoluteFill
    style={{
      background: `repeating-conic-gradient(from ${rot}deg at ${x} ${y}, ${color} 0deg, rgba(0,0,0,0) 4deg, rgba(0,0,0,0) 11deg)`,
      WebkitMaskImage: `radial-gradient(circle at ${x} ${y}, #000 0%, rgba(0,0,0,0.6) 25%, transparent 65%)`,
      maskImage: `radial-gradient(circle at ${x} ${y}, #000 0%, rgba(0,0,0,0.6) 25%, transparent 65%)`,
      mixBlendMode: 'screen',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/** Fullscreen blurred still used as a soft backdrop */
export const BlurredStill: React.FC<{src: string; scale?: number; opacity?: number}> = ({src, scale = 1.1, opacity = 1}) => (
  <AbsoluteFill style={{opacity}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}} />
  </AbsoluteFill>
);

/** Whip / zoom blur wrapper: blurs + scales its children during a window */
export const ZoomBlur: React.FC<{
  children: React.ReactNode;
  at: number;
  dur: number;
  scaleTo?: number;
  blurTo?: number;
  dir?: 'out' | 'in';
}> = ({children, at, dur, scaleTo = 1.6, blurTo = 18, dir = 'out'}) => {
  const f = useCurrentFrame();
  const p = clamp((f - at) / dur);
  const e = dir === 'out' ? p * p : 1 - (1 - p) * (1 - p);
  const amount = dir === 'out' ? e : 1 - e;
  return (
    <AbsoluteFill style={{transform: `scale(${1 + (scaleTo - 1) * amount})`, filter: amount > 0.01 ? `blur(${blurTo * amount}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};
