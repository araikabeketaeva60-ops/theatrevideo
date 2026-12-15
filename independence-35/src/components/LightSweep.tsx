import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

/** Diagonal cinematic light sweep across the frame. */
export const LightSweep: React.FC<{start: number; duration?: number; opacity?: number; angle?: number; color?: string}> = ({
  start, duration = 36, opacity = 0.55, angle = 115, color = '255,236,190',
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + duration], [-0.4, 1.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (frame < start || frame > start + duration) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none', mixBlendMode: 'screen', opacity,
        background: `linear-gradient(${angle}deg, rgba(${color},0) ${p * 100 - 18}%, rgba(${color},0.55) ${p * 100 - 3}%, rgba(255,255,255,0.9) ${p * 100}%, rgba(${color},0.55) ${p * 100 + 3}%, rgba(${color},0) ${p * 100 + 18}%)`,
      }}
    />
  );
};

/** Slowly drifting warm light leaks (screen blend). */
export const LightLeaks: React.FC<{opacity?: number; seed?: number}> = ({opacity = 0.3, seed = 0}) => {
  const f = useCurrentFrame() + seed * 100;
  const a = 540 + Math.sin(f / 70) * 380;
  const b = 400 + Math.cos(f / 90) * 300;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 700px 900px at ${a}px ${b}px, rgba(255,170,70,0.55), rgba(255,120,40,0) 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 600px 700px at ${1080 - a * 0.7}px ${1500 + Math.sin(f / 50) * 200}px, rgba(244,215,139,0.4), rgba(244,215,139,0) 70%)`}} />
    </AbsoluteFill>
  );
};

/** Volumetric god-rays from the top (repeating conic gradient, radially faded, slowly rotating). */
export const LightRays: React.FC<{opacity?: number; color?: string; origin?: [number, number]; spin?: number}> = ({
  opacity = 0.35, color = '244,215,139', origin = [540, -120], spin = 0.05,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none', mixBlendMode: 'screen', opacity,
        background: `repeating-conic-gradient(from ${150 + f * spin}deg at ${origin[0]}px ${origin[1]}px, rgba(${color},0) 0deg, rgba(${color},0.32) 2.5deg, rgba(${color},0) 6deg, rgba(${color},0) 11deg)`,
        WebkitMaskImage: `radial-gradient(ellipse 900px 1700px at ${origin[0]}px ${origin[1]}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 85%)`,
        maskImage: `radial-gradient(ellipse 900px 1700px at ${origin[0]}px ${origin[1]}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 85%)`,
        filter: 'blur(6px)',
      }}
    />
  );
};

/** Anamorphic lens flare: horizontal streak + ghosts, centred on (x, y). */
export const LensFlare: React.FC<{x: number; y: number; intensity: number}> = ({x, y, intensity}) => {
  if (intensity <= 0.001) return null;
  const ghosts = [0.35, 0.6, 1.25, 1.6];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: intensity}}>
      <div style={{position: 'absolute', left: x - 900, top: y - 9, width: 1800, height: 18, borderRadius: 9,
        background: 'radial-gradient(ellipse at center, rgba(255,250,235,0.95) 0%, rgba(120,220,255,0.45) 25%, rgba(0,169,199,0) 70%)', filter: 'blur(3px)'}} />
      <div style={{position: 'absolute', left: x - 160, top: y - 160, width: 320, height: 320, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,250,230,0.9) 0%, rgba(244,215,139,0.35) 25%, rgba(0,0,0,0) 65%)'}} />
      {ghosts.map((g, i) => {
        const gx = 540 + (x - 540) * -g + 0;
        const gy = 960 + (y - 960) * -g;
        const s = 40 + i * 35;
        return <div key={i} style={{position: 'absolute', left: gx - s, top: gy - s, width: s * 2, height: s * 2, borderRadius: '50%',
          background: i % 2 ? 'radial-gradient(circle, rgba(0,169,199,0.18), rgba(0,169,199,0) 70%)' : 'radial-gradient(circle, rgba(244,215,139,0.2), rgba(244,215,139,0) 70%)'}} />;
      })}
    </AbsoluteFill>
  );
};
