import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {H, W, clamp, rnd} from '../util';

type Common = {
  count?: number;
  seed?: number;
  color?: string;
  opacity?: number;
  /** frame offset so particles are already spread when a scene starts */
  offset?: number;
  style?: React.CSSProperties;
};

const flake = (color: string, soft: number): React.CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  borderRadius: 999,
  background: `radial-gradient(ellipse at center, ${color} 0%, ${color} ${30 - soft * 20}%, rgba(255,255,255,0) 70%)`,
  willChange: 'transform',
});

/**
 * Falling snow with depth: near flakes are bigger, faster, blurrier and streaked (motion blur).
 */
export const SnowFall: React.FC<
  Common & {speed?: number; wind?: number; size?: number; streak?: number}
> = ({count = 140, seed = 1, color = '#ffffff', opacity = 1, offset = 0, speed = 1, wind = 0.6, size = 1, streak = 1, style}) => {
  const frame = useCurrentFrame() + offset;
  const parts = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => {
        const z = Math.pow(rnd(seed * 977 + i), 1.6); // 0 far .. 1 near
        return {
          x: rnd(seed * 31 + i * 3) * W * 1.3 - W * 0.15,
          y: rnd(seed * 57 + i * 7) * (H + 200),
          z,
          ph: rnd(seed * 91 + i) * Math.PI * 2,
          sw: 10 + rnd(seed * 13 + i) * 40,
        };
      }),
    [count, seed],
  );
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, ...style}}>
      {parts.map((p, i) => {
        const v = (1.2 + p.z * 7.5) * speed;
        const y = ((p.y + frame * v) % (H + 200)) - 100;
        const x = p.x + Math.sin(frame * 0.035 + p.ph) * p.sw * (0.4 + p.z) + frame * wind * (0.5 + p.z * 2.2);
        const xx = ((x % (W * 1.3)) + W * 1.3) % (W * 1.3) - W * 0.15;
        const s = (3 + p.z * 16) * size;
        const len = s + v * 1.6 * streak;
        const ang = Math.atan2(v, wind * (0.5 + p.z * 2.2)) * (180 / Math.PI) - 90;
        return (
          <div
            key={i}
            style={{
              ...flake(color, p.z),
              width: s,
              height: len,
              opacity: 0.35 + p.z * 0.65,
              filter: p.z > 0.75 ? `blur(${(p.z - 0.75) * 10}px)` : undefined,
              transform: `translate(${xx}px, ${y}px) rotate(${ang}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Snow / particle explosion toward the camera (3D projected, streaked along velocity = motion blur).
 */
export const SnowBurst: React.FC<
  Common & {
    start?: number;
    duration?: number;
    cx?: number;
    cy?: number;
    power?: number;
    size?: number;
    spread?: number;
    glow?: boolean;
    streak?: number;
  }
> = ({count = 160, seed = 3, color = '#ffffff', opacity = 1, start = 0, duration = 60, cx = W / 2, cy = H / 2, power = 1, size = 1, spread = 1, glow = false, streak = 1, style}) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  const parts = useMemo(
    () =>
      new Array(count).fill(0).map((_, i) => {
        const a = rnd(seed * 11 + i) * Math.PI * 2;
        const r = Math.pow(rnd(seed * 23 + i), 0.6) * 900 * spread;
        return {
          x: Math.cos(a) * r,
          y: Math.sin(a) * r,
          z0: 1400 + rnd(seed * 41 + i) * 2600,
          v: (0.6 + rnd(seed * 61 + i) * 0.8) * power,
          s: 0.5 + rnd(seed * 71 + i),
        };
      }),
    [count, seed, spread, power],
  );
  if (t < 0 || t > duration) return null;
  const focal = 700;
  // explosive start, then drift: travelled distance
  const dist = (tt: number) => 3200 * (1 - Math.exp(-tt / 9)) + tt * 18;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: opacity * clamp((duration - t) / 10), ...style}}>
      {parts.map((p, i) => {
        const z = p.z0 - dist(t) * p.v;
        const zp = p.z0 - dist(Math.max(0, t - 1)) * p.v;
        if (z < 40) return null;
        const sx = cx + (p.x * focal) / z;
        const sy = cy + (p.y * focal) / z;
        const px = cx + (p.x * focal) / Math.max(zp, 40);
        const py = cy + (p.y * focal) / Math.max(zp, 40);
        const s = clamp((p.s * 26 * focal) / z, 1, 90) * size;
        const dx = sx - px;
        const dy = sy - py;
        const len = Math.min(Math.hypot(dx, dy) * streak, 420) + s;
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (sx < -300 || sx > W + 300 || sy < -300 || sy > H + 300) return null;
        return (
          <div
            key={i}
            style={{
              ...flake(color, 0.5),
              width: len,
              height: s,
              opacity: clamp((1400 - z) / 600 + 0.5) * 0.9,
              boxShadow: glow ? `0 0 ${s}px ${color}` : undefined,
              transform: `translate(${sx - len / 2}px, ${sy - s / 2}px) rotate(${ang}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Slow floating dust / bokeh motes in a light beam */
export const FloatingDust: React.FC<Common & {area?: [number, number, number, number]}> = ({
  count = 50,
  seed = 9,
  color = '#FFE7B8',
  opacity = 1,
  area = [0, 0, W, H],
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, ...style}}>
      {new Array(count).fill(0).map((_, i) => {
        const z = rnd(seed * 5 + i);
        const x = area[0] + rnd(seed * 7 + i) * area[2] + Math.sin(frame * 0.02 + i) * 30 * z;
        const y = area[1] + ((rnd(seed * 3 + i) * area[3] - frame * (0.3 + z * 0.8)) % area[3] + area[3]) % area[3];
        const s = 2 + z * 7;
        const tw = 0.5 + 0.5 * Math.sin(frame * 0.15 + i * 1.7);
        return (
          <div
            key={i}
            style={{
              ...flake(color, 0.3),
              width: s,
              height: s,
              opacity: (0.25 + 0.6 * tw) * (0.4 + z * 0.6),
              boxShadow: `0 0 ${s * 2}px ${color}`,
              transform: `translate(${x}px, ${y}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
