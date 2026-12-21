import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {C, FONT_HEAD} from './theme';

// Обложка: бастапқы видеодан алынған табиғи кадр (бет өзгертілмейді), үстінде алтын-ақ типографика
export const COVER_FRAME = 1050;

export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.navy}}>
    <AbsoluteFill style={{transform: 'scale(1.06)', transformOrigin: '450px 1150px'}}>
      <OffthreadVideo src={staticFile('base.mp4')} startFrom={COVER_FRAME} muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, rgba(16,28,48,0.88) 0%, rgba(16,28,48,0.7) 30%, rgba(16,28,48,0.15) 48%, rgba(16,28,48,0) 60%, rgba(16,28,48,0.35) 100%)',
      }}
    />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 95% 8%, rgba(255,190,120,0.25), rgba(255,170,90,0) 70%)', mixBlendMode: 'screen'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 45% 58%, rgba(0,0,0,0) 55%, rgba(8,12,22,0.5) 100%)'}} />
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_HEAD}}>
      <div style={{width: 140, height: 4, background: C.gold, margin: '0 auto 34px', borderRadius: 2}} />
      <div
        style={{
          fontWeight: 900,
          fontSize: 112,
          lineHeight: 1,
          letterSpacing: 2,
          color: '#EDCD8F',
          textShadow: `0 4px 0 #B8924F, 0 8px 0 #8E6B30, 0 20px 40px rgba(0,0,0,0.6)`,
        }}
      >
        ДҮЙСЕНБІДЕН
      </div>
      <div
        style={{
          fontWeight: 800,
          fontSize: 100,
          lineHeight: 1.15,
          letterSpacing: 14,
          color: C.cream,
          textShadow: '0 10px 30px rgba(0,0,0,0.6)',
        }}
      >
        БАСТАП…
      </div>
      <div style={{width: 140, height: 4, background: C.gold, margin: '34px auto 0', borderRadius: 2}} />
    </div>
  </AbsoluteFill>
);
