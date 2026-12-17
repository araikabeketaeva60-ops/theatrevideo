import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F, ROW, rgba} from '../BrandTheme';

/** 01 → 06 gold progress indicator. activeAt[i] = global frame when part i+1 starts. */
export const ProgressBar: React.FC<{activeAt: number[]; showFrom: number; hideAt: number}> = ({activeAt, showFrom, hideAt}) => {
  const f = useCurrentFrame();
  const op = Math.min(
    interpolate(f, [showFrom, showFrom + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(f, [hideAt - 10, hideAt], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
  );
  if (op <= 0) return null;
  const n = 6;
  const gap = 132;
  const width = gap * (n - 1);
  const left = (1080 - width) / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: ROW.progress - 30, width: 1080, height: 60, opacity: op}}>
      {/* track */}
      <div style={{position: 'absolute', left, top: 29, width, height: 2, background: rgba(C.ivory, 0.16)}} />
      {Array.from({length: n - 1}).map((_, i) => {
        const p = interpolate(f, [activeAt[i + 1] - 8, activeAt[i + 1]], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <div key={i} style={{position: 'absolute', left: left + i * gap, top: 29, width: gap * p, height: 2, background: C.gold, boxShadow: `0 0 10px ${rgba(C.gold, 0.6)}`}} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const a = activeAt[i];
        const on = interpolate(f, [a, a + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const current = f >= a && (i === n - 1 || f < activeAt[i + 1]);
        const pulse = current ? 1 + 0.08 * Math.sin(((f - a) / 30) * Math.PI * 2) : 1;
        const size = 46 + 8 * on;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: left + i * gap - size / 2,
              top: 30 - size / 2,
              width: size,
              height: size,
              borderRadius: size,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: on > 0.5 ? (current ? C.gold : rgba(C.gold, 0.18)) : rgba(C.navy, 0.9),
              border: `1.5px solid ${on > 0 ? C.gold : rgba(C.ivory, 0.3)}`,
              boxShadow: current ? `0 0 24px ${rgba(C.gold, 0.65)}` : 'none',
              transform: `scale(${pulse})`,
              fontFamily: F.number,
              fontWeight: 800,
              fontSize: 19,
              color: current ? C.navy : on > 0.5 ? C.gold : rgba(C.ivory, 0.5),
              letterSpacing: 0.5,
            }}
          >
            {String(i + 1).padStart(2, '0')}
          </div>
        );
      })}
    </div>
  );
};
