import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT_HEAD, goldText} from '../theme';
import {T} from '../timeline';
import {ease, lin, sp} from '../ui/anim';

// Маска арқылы сөзбе-сөз шығу (mask reveal + spring)
const Reveal: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({
  at,
  children,
  style,
  from = 110,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = sp(frame, fps, Math.round(at * fps) - 1, {damping: 14, stiffness: 210, mass: 0.6});
  const blur = lin(frame, [at * fps - 1, at * fps + 5], [12, 0]);
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', padding: '0 6px', verticalAlign: 'bottom'}}>
      <span
        style={{
          display: 'inline-block',
          transform: `translateY(${(1 - s) * from}%)`,
          filter: `blur(${blur}px)`,
          ...style,
        }}
      >
        {children}
      </span>
    </span>
  );
};

const extrude = (depth: number, color: string) =>
  Array.from({length: depth}, (_, i) => `${0}px ${i + 1}px 0 ${color}`).join(',');

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const uadeF = T.uade * fps;
  const u = sp(frame, fps, uadeF - 2, {damping: 9, stiffness: 140, mass: 0.8});
  const flash = lin(frame, [uadeF, uadeF + 1, uadeF + 7], [0, 0.75, 0]);
  const sweep = lin(t, [1.95, 2.42], [-60, 160], ease);
  const exit = lin(t, [2.36, 2.47], [0, 1]);
  const headline: React.CSSProperties = {
    fontFamily: FONT_HEAD,
    fontWeight: 900,
    color: C.cream,
    letterSpacing: 1,
    textShadow: '0 6px 24px rgba(5,10,20,0.55)',
  };

  return (
    <AbsoluteFill>
      {/* мәтін артындағы жұмсақ навигациялық жарық */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 75% 26% at 50% 30%, rgba(16,28,48,0.55), rgba(16,28,48,0))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: 1 - exit,
          transform: `scale(${1 + exit * 0.25}) translateY(${-exit * 40}px)`,
          filter: `blur(${exit * 14}px)`,
        }}
      >
        <div style={{...headline, fontSize: 40, fontWeight: 700, letterSpacing: 10, color: C.beige, marginBottom: 10}}>
          <Reveal at={0}>МЕН</Reveal>
          <Reveal at={0.32}>БҰРЫН</Reveal>
        </div>
        <div style={{...headline, fontSize: 104, lineHeight: 1.05}}>
          <Reveal at={0.84}>ӘР</Reveal>
          <Reveal at={1.14} style={{...goldText, filter: 'drop-shadow(0 6px 18px rgba(214,181,122,0.45))'}}>
            ДҮЙСЕНБІ
          </Reveal>
        </div>
        <div style={{...headline, fontSize: 80, lineHeight: 1.1}}>
          <Reveal at={1.56}>ӨЗІМЕ</Reveal>
        </div>
        {/* 3D көлемді «УӘДЕ» */}
        <div style={{perspective: 900, height: 200, marginTop: -6}}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 900,
              fontSize: 190,
              lineHeight: 1,
              letterSpacing: 6,
              color: C.goldLight,
              opacity: frame >= uadeF - 2 ? 1 : 0,
              transform: `rotateX(${(1 - u) * 70}deg) rotateY(${-8 + (1 - u) * 20}deg) scale(${0.4 + 0.6 * u}) translateZ(0)`,
              textShadow: `${extrude(14, C.goldDeep)}, 0 18px 6px rgba(0,0,0,0.35), 0 30px 40px rgba(0,0,0,0.45)`,
              position: 'relative',
              WebkitTextStroke: `1px #FFF3D6`,
            }}
          >
            УӘДЕ
            {/* light sweep */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 18}%, rgba(255,255,255,0.95) ${sweep}%, rgba(255,255,255,0) ${sweep + 18}%)`,
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                mixBlendMode: 'screen',
              }}
            >
              УӘДЕ
            </div>
          </div>
        </div>
        <div style={{...headline, fontSize: 70, letterSpacing: 6, marginTop: 12}}>
          <Reveal at={2.04}>БЕРЕТІНМІН</Reveal>
        </div>
      </div>
      {/* freeze-frame flash */}
      <AbsoluteFill style={{background: '#FFF6E6', opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
