import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C, H, W} from '../timeline';

/** Animated film grain: SVG turbulence re-seeded every frame. */
export const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W / 2} ${H / 2}`} preserveAspectRatio="none">
        <filter id={`grain${f}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${f})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 45%, rgba(9,7,9,${strength * 0.6}) 78%, rgba(9,7,9,${strength}) 100%)`,
    }}
  />
);

/** Warm cinematic grade laid over footage: bordo shadows, golden highlights. */
export const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.bordo}66 0%, transparent 35%, transparent 60%, ${C.bordo}99 100%)`, mixBlendMode: 'multiply'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(214,181,122,0.16), transparent 60%)', mixBlendMode: 'screen'}} />
  </>
);

/** Golden dust drifting upward through the light. */
export const Particles: React.FC<{count?: number; seed?: string; opacity?: number; speed?: number}> = ({
  count = 55,
  seed = 'p',
  opacity = 1,
  speed = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'screen'}}>
      {new Array(count).fill(0).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * W;
        const y0 = random(`${seed}y${i}`) * H;
        const z = 0.3 + random(`${seed}z${i}`) * 0.7; // depth
        const size = 2 + z * 7;
        const vy = (0.6 + z * 1.6) * speed;
        const y = ((y0 - f * vy) % (H + 100) + H + 100) % (H + 100) - 50;
        const x = x0 + Math.sin(f / (40 + i) + i) * 30 * z;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / (12 + (i % 9)) + i));
        const blur = z < 0.45 ? 3 : z > 0.9 ? 2 : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${C.goldLight} 0%, ${C.gold} 45%, rgba(214,181,122,0) 72%)`,
              opacity: tw * z,
              filter: `blur(${blur}px)`,
              boxShadow: `0 0 ${size * 2}px ${C.gold}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Volumetric stage spotlight: a soft cone + a pool of light + drifting haze. */
export const Spotlight: React.FC<{
  intensity?: number;
  x?: number;
  angle?: number;
  width?: number;
  color?: string;
  pool?: boolean;
}> = ({intensity = 1, x = W / 2, angle = 0, width = 900, color = '255,236,200', pool = true}) => {
  const f = useCurrentFrame();
  const flicker = 0.96 + 0.04 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  const a = intensity * flicker;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div
        style={{
          position: 'absolute',
          left: x - width / 2,
          top: -120,
          width,
          height: H + 200,
          transformOrigin: '50% 0%',
          transform: `rotate(${angle}deg)`,
          clipPath: 'polygon(44% 0%, 56% 0%, 100% 100%, 0% 100%)',
          background: `linear-gradient(180deg, rgba(${color},${0.55 * a}) 0%, rgba(${color},${0.18 * a}) 55%, rgba(${color},0) 100%)`,
          filter: 'blur(28px)',
        }}
      />
      {/* inner hot core */}
      <div
        style={{
          position: 'absolute',
          left: x - width / 4,
          top: -120,
          width: width / 2,
          height: H,
          transformOrigin: '50% 0%',
          transform: `rotate(${angle}deg)`,
          clipPath: 'polygon(46% 0%, 54% 0%, 100% 100%, 0% 100%)',
          background: `linear-gradient(180deg, rgba(${color},${0.5 * a}) 0%, rgba(${color},0) 75%)`,
          filter: 'blur(18px)',
        }}
      />
      {pool && (
        <div
          style={{
            position: 'absolute',
            left: x - width * 0.6 + Math.tan((angle * Math.PI) / 180) * -H * 0.85,
            top: H * 0.8,
            width: width * 1.2,
            height: 260,
            borderRadius: '50%',
            background: `radial-gradient(ellipse, rgba(${color},${0.32 * a}), rgba(${color},0) 70%)`,
            filter: 'blur(20px)',
          }}
        />
      )}
      {/* source flare */}
      <div
        style={{
          position: 'absolute',
          left: x - 110,
          top: -150,
          width: 220,
          height: 220,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(255,250,235,${0.9 * a}), rgba(${color},0) 70%)`,
          filter: 'blur(6px)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Slow drifting cinematic haze. */
export const Haze: React.FC<{opacity?: number}> = ({opacity = 0.5}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'screen'}}>
      {[0, 1, 2, 3].map((i) => {
        const x = -300 + ((f * (0.6 + i * 0.25) + i * 420) % (W + 600));
        const y = 300 + i * 380 + Math.sin(f / 50 + i) * 40;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 450,
              top: y - 200,
              width: 900,
              height: 400,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(245,235,221,0.14), rgba(245,235,221,0) 70%)',
              filter: 'blur(30px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Warm light leak that blooms across frame during transitions. */
export const LightLeak: React.FC<{start: number; dur?: number; from?: 'left' | 'right'}> = ({start, dur = 30, from = 'left'}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(p * Math.PI);
  const x = from === 'left' ? -40 + p * 120 : 140 - p * 120;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: o,
        background: `radial-gradient(ellipse 60% 45% at ${x}% 40%, rgba(255,170,90,0.75), rgba(214,120,60,0.35) 40%, rgba(53,13,28,0) 75%)`,
      }}
    />
  );
};

/** Film-burn flash for hard cuts. */
export const FilmBurn: React.FC<{at: number; dur?: number; seed?: string}> = ({at, dur = 10, seed = 'b'}) => {
  const f = useCurrentFrame();
  const p = (f - at + dur / 2) / dur;
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(p * Math.PI);
  const cx = 20 + random(seed + 'x') * 60;
  const cy = 20 + random(seed + 'y') * 60;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: o,
          background: `radial-gradient(ellipse 70% 50% at ${cx}% ${cy}%, rgba(255,240,200,1) 0%, rgba(255,160,60,0.9) 25%, rgba(190,60,30,0.6) 50%, rgba(53,13,28,0) 80%)`,
        }}
      />
      <AbsoluteFill style={{background: '#fff4dc', opacity: o * o * 0.5, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** Diagonal golden light sweep (for logos / text / paper). */
export const LightSweep: React.FC<{start: number; dur?: number; width?: number; opacity?: number}> = ({
  start,
  dur = 30,
  width = 260,
  opacity = 0.9,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [-0.3, 1.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (p <= -0.3 || p >= 1.3) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          top: -H * 0.25,
          left: p * W * 1.4 - W * 0.2 - width / 2,
          width,
          height: H * 1.5,
          transform: 'rotate(18deg)',
          background: `linear-gradient(90deg, rgba(214,181,122,0), rgba(255,240,205,${opacity}), rgba(214,181,122,0))`,
          filter: 'blur(14px)',
        }}
      />
    </AbsoluteFill>
  );
};
