import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE} from '../cues';
import {SweepText} from './SweepText';

/** Share (paper-plane) icon with a soft "send" motion and pulsing rings */
export const ShareAnimation: React.FC<{frame: number; start: number}> = ({frame, start}) => {
  const lf = frame - start;
  const s = spring({frame: lf, fps: FPS, config: {damping: 11, stiffness: 150}});
  const cycle = (lf % 36) / 36;
  const fly = Math.sin(cycle * Math.PI * 2);
  return (
    <div style={{position: 'relative', width: 150, height: 150, transform: `scale(${s})`}}>
      {[0, 12].map((d) => {
        const r = ((lf + d) % 30) / 30;
        return (
          <div
            key={d}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `4px solid ${C.gold}`,
              transform: `scale(${1 + r * 0.6})`,
              opacity: (1 - r) * 0.6,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: `linear-gradient(145deg, ${C.goldLight}, ${C.gold} 50%, ${C.goldDeep})`,
          boxShadow: '0 14px 34px rgba(0,0,0,0.5), 0 0 40px rgba(214,181,122,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width={78}
          height={78}
          viewBox="0 0 24 24"
          fill="none"
          stroke={C.navy}
          strokeWidth={2.2}
          strokeLinejoin="round"
          strokeLinecap="round"
          style={{transform: `translate(${fly * 5}px, ${-fly * 5}px) rotate(${fly * 6}deg)`}}
        >
          <path d="M21.5 2.5L10.5 13.5" />
          <path d="M21.5 2.5L14.5 21.5L10.5 13.5L2.5 9.5Z" fill="rgba(16,28,48,0.15)" />
        </svg>
      </div>
    </div>
  );
};

/** Last 2 seconds: "Бір сөйлем — басқа нәтиже" + "Әріптесіңізге жіберіңіз" + share icon */
export const FinalCTA: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.final - 1) return null;
  const lf = frame - CUE.final;
  const bg = interpolate(lf, [0, 10], [0, 1], clamp);
  const t1 = spring({frame: lf - 4, fps: FPS, config: {damping: 13, stiffness: 140}});
  const t2 = spring({frame: lf - 11, fps: FPS, config: {damping: 13, stiffness: 140}});
  const line = interpolate(lf, [8, 22], [0, 1], clamp);
  const sweep = interpolate(lf, [16, 36], [-0.3, 1.3], clamp);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          opacity: bg,
          background: 'radial-gradient(ellipse 90% 60% at 50% 45%, rgba(27,42,68,0.86) 0%, rgba(16,28,48,0.93) 60%, rgba(10,19,34,0.97) 100%)',
          backdropFilter: `blur(${10 * bg}px)`,
          WebkitBackdropFilter: `blur(${10 * bg}px)`,
        }}
      />
      <div style={{position: 'absolute', top: 720, left: 0, right: 0, textAlign: 'center'}}>
        <div
          style={{
            position: 'relative',
            display: 'inline-block',
            fontFamily: FONT_DISPLAY,
            fontWeight: 900,
            fontSize: 96,
            lineHeight: 1.08,
            color: C.goldLight,
            transform: `translateY(${(1 - t1) * 60}px) scale(${0.85 + 0.15 * t1})`,
            opacity: t1,
            textShadow: '0 0 50px rgba(214,181,122,0.5), 0 10px 30px rgba(0,0,0,0.6)',
          }}
        >
          <SweepText sweep={sweep}>Бір сөйлем —</SweepText>
          <br />
          <SweepText sweep={sweep} style={{color: '#fff'}}>
            басқа нәтиже
          </SweepText>
        </div>
        <div style={{width: 520 * line, height: 5, borderRadius: 3, margin: '34px auto 0', background: `linear-gradient(90deg, rgba(214,181,122,0), ${C.gold}, rgba(214,181,122,0))`}} />
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 58,
            color: '#fff',
            transform: `translateY(${(1 - t2) * 40}px)`,
            opacity: t2,
            textShadow: '0 6px 20px rgba(0,0,0,0.6)',
          }}
        >
          Әріптесіңізге жіберіңіз
        </div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 56}}>
          <ShareAnimation frame={frame} start={CUE.final + 16} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
