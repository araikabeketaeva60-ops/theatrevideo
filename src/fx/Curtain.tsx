import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, H, W} from '../timeline';

/** Velvet fold shading for one curtain panel. */
const folds = (phase: number, n = 9) => {
  const stops: string[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const pos = (i / (n * 2)) * 100;
    const wob = Math.sin(i * 1.7 + phase) * 1.2;
    const c = i % 2 === 0 ? '#22060F' : i % 4 === 1 ? '#6E1A33' : '#561228';
    stops.push(`${c} ${Math.max(0, Math.min(100, pos + wob))}%`);
  }
  return `linear-gradient(90deg, ${stops.join(', ')})`;
};

const Panel: React.FC<{side: 'left' | 'right'; close: number; sway: number}> = ({side, close, sway}) => {
  const pw = W * 0.56;
  const x = side === 'left' ? -pw + close * pw : W - close * pw;
  const bunch = 1 - close * 0.35; // folds widen as panel is drawn
  return (
    <div
      style={{
        position: 'absolute',
        top: -20,
        left: x,
        width: pw,
        height: H + 40,
        transformOrigin: side === 'left' ? '0% 0%' : '100% 0%',
        transform: `skewX(${(side === 'left' ? 1 : -1) * sway}deg)`,
        background: folds(sway * 0.5 + (side === 'left' ? 0 : 2)),
        backgroundSize: `${100 * bunch}% 100%`,
        boxShadow: side === 'left' ? '30px 0 60px rgba(0,0,0,0.7)' : '-30px 0 60px rgba(0,0,0,0.7)',
      }}
    >
      {/* vertical light falloff & sheen */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,200,170,0.12) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(255,120,130,0.18), rgba(0,0,0,0) 70%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* gold trim on the leading edge */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [side === 'left' ? 'right' : 'left']: 0,
          width: 10,
          background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldLight}, ${C.goldDeep})`,
          opacity: 0.85,
        }}
      />
    </div>
  );
};

/**
 * Animated theatre curtain. `close` 0 = fully open, 1 = closed.
 */
export const Curtain: React.FC<{close: number; valance?: boolean}> = ({close, valance = true}) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 9) * 1.4 * (1 - close * 0.6) + (1 - close) * 2;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Panel side="left" close={close} sway={sway} />
      <Panel side="right" close={close} sway={-sway} />
      {valance && (
        <div style={{position: 'absolute', top: 0, left: 0, width: W, height: 230}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: folds(1, 14),
              borderBottomLeftRadius: '50% 60px',
              borderBottomRightRadius: '50% 60px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
            }}
          />
          {/* swag scallops */}
          {new Array(5).fill(0).map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: 140,
                left: i * (W / 5) - 10,
                width: W / 5 + 20,
                height: 120,
                borderRadius: '0 0 50% 50%',
                background: 'radial-gradient(ellipse at 50% 0%, #6E1A33, #2A0814 80%)',
                borderBottom: `5px solid ${C.gold}`,
                boxShadow: '0 12px 24px rgba(0,0,0,0.7)',
              }}
            />
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
