import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {rnd, tw} from '../util';

/**
 * Magical snow portal: an expanding circular window with an icy/golden glowing rim
 * and orbiting crystals. Children are revealed inside the circle.
 */
export const SnowPortal: React.FC<{start?: number; dur?: number; cx?: number; cy?: number; maxR?: number; children: React.ReactNode}> = ({
  start = 0,
  dur = 12,
  cx = 540,
  cy = 980,
  maxR = 1250,
  children,
}) => {
  const f = useCurrentFrame();
  const k = tw(f, start, start + dur, 0, 1, (t) => 1 - Math.pow(1 - t, 3));
  const r = 30 + k * maxR;
  const rimO = k < 1 ? 1 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: k >= 1 ? undefined : `circle(${r}px at ${cx}px ${cy}px)`}}>{children}</AbsoluteFill>
      {rimO > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div
            style={{
              position: 'absolute',
              left: cx - r,
              top: cy - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              border: `${6 + 10 * (1 - k)}px solid rgba(220,236,248,0.95)`,
              boxShadow: `0 0 60px 20px rgba(220,236,248,0.8), 0 0 140px 40px rgba(214,181,122,0.6), inset 0 0 80px 20px rgba(255,255,255,0.7)`,
              filter: 'blur(2px)',
            }}
          />
          {new Array(36).fill(0).map((_, i) => {
            const a = (i / 36) * Math.PI * 2 + f * 0.08;
            const rr = r + (rnd(i) - 0.5) * 80;
            const s = 6 + rnd(i * 3) * 16;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: cx + Math.cos(a) * rr - s / 2,
                  top: cy + Math.sin(a) * rr - s / 2,
                  width: s,
                  height: s,
                  borderRadius: s,
                  background: i % 3 === 0 ? C.goldLight : '#fff',
                  boxShadow: `0 0 ${s * 2}px ${i % 3 === 0 ? C.gold : C.ice}`,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
