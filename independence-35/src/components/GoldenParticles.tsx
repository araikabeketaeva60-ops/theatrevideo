import React, {useMemo} from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';

type Props = {
  count?: number;
  seed?: string;
  opacity?: number;
  /** drifting dust (default) or a radial burst starting at `burstAt` from `origin` */
  mode?: 'drift' | 'burst';
  burstAt?: number;
  origin?: [number, number];
  sizeRange?: [number, number];
  speed?: number;
  color?: 'gold' | 'ivory' | 'turquoise';
};

const CORE: Record<NonNullable<Props['color']>, [string, string]> = {
  gold: ['rgba(255,244,205,1)', 'rgba(212,175,55,0.55)'],
  ivory: ['rgba(255,255,250,1)', 'rgba(245,243,235,0.4)'],
  turquoise: ['rgba(210,250,255,1)', 'rgba(0,169,199,0.5)'],
};

/** Deterministic golden dust / sparks. */
export const GoldenParticles: React.FC<Props> = ({
  count = 60, seed = 'p', opacity = 1, mode = 'drift', burstAt = 0, origin = [540, 960], sizeRange = [3, 12], speed = 1, color = 'gold',
}) => {
  const frame = useCurrentFrame();
  const ps = useMemo(
    () =>
      Array.from({length: count}).map((_, i) => ({
        x: random(`${seed}x${i}`) * 1080,
        y: random(`${seed}y${i}`) * 2000,
        s: sizeRange[0] + random(`${seed}s${i}`) ** 2 * (sizeRange[1] - sizeRange[0]),
        vy: 0.4 + random(`${seed}v${i}`) * 1.3,
        sway: 10 + random(`${seed}w${i}`) * 40,
        ph: random(`${seed}p${i}`) * Math.PI * 2,
        ang: random(`${seed}a${i}`) * Math.PI * 2,
        spd: 6 + random(`${seed}d${i}`) * 26,
        life: 30 + random(`${seed}l${i}`) * 50,
      })),
    [count, seed, sizeRange],
  );
  const [c0, c1] = CORE[color];
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen', opacity}}>
      {ps.map((p, i) => {
        let x: number, y: number, o: number;
        if (mode === 'drift') {
          y = ((p.y - frame * p.vy * speed) % 2000 + 2000) % 2000 - 40;
          x = p.x + Math.sin(frame / 40 + p.ph) * p.sway;
          o = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 9 + p.ph * 3));
        } else {
          const t = frame - burstAt;
          if (t < 0 || t > p.life) return null;
          const k = 1 - Math.exp(-t / 14);
          x = origin[0] + Math.cos(p.ang) * p.spd * 18 * k * speed;
          y = origin[1] + Math.sin(p.ang) * p.spd * 9 * k * speed + t * 0.6;
          o = interpolate(t, [0, 4, p.life], [0, 1, 0], {extrapolateRight: 'clamp'});
        }
        const size = p.s;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: x - size * 2, top: y - size * 2, width: size * 4, height: size * 4, borderRadius: '50%',
              opacity: o,
              background: `radial-gradient(circle, ${c0} 0%, ${c1} 22%, rgba(0,0,0,0) 62%)`,
            }}
          />
        );
      })}
    </div>
  );
};
