import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Vignette} from './components/FilmGrain';
import {COLORS, FONTS, GOLD_GRADIENT} from './config/colors';

/** Reels cover — real frame of IMG_0314 (graded), title in the central safe zone (survives the 3:4 grid crop). */
export const COVER = {
  plate: 'cover_plate.png', // extracted from public/footage/IMG_0314.mp4 @ 2.0 s
  title: ['БІЗДІ БІРІКТІРЕТІН', 'БІР ТУ БАР!'],
  subtitle: 'ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ',
};

const gold: React.CSSProperties = {backgroundImage: GOLD_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};

export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: COLORS.navy}}>
    <AbsoluteFill style={{transform: 'scale(1.04)', transformOrigin: '40% 30%'}}>
      <Img src={staticFile(COVER.plate)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.08)'}} />
    </AbsoluteFill>
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, rgba(16,28,48,0) 46%, rgba(16,28,48,0.6) 56%, rgba(16,28,48,0.74) 66%, rgba(16,28,48,0.6) 80%, rgba(16,28,48,0.35) 100%)`,
      }}
    />
    <Vignette strength={0.55} />
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 1250, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONTS.sans, fontWeight: 800, fontSize: 74, letterSpacing: '0.06em', color: COLORS.white, lineHeight: 1.08, textShadow: '0 4px 24px rgba(4,10,22,0.7)'}}>
          {COVER.title[0]}
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 6, filter: 'drop-shadow(0 4px 20px rgba(4,10,22,0.7))'}}>
          <span style={{fontFamily: FONTS.sans, fontWeight: 800, fontSize: 112, letterSpacing: '0.05em', color: COLORS.white}}>БІР</span>
          <span style={{fontFamily: FONTS.sans, fontWeight: 800, fontSize: 112, letterSpacing: '0.05em', ...gold, filter: 'drop-shadow(0 0 22px rgba(214,181,122,0.45))'}}>ТУ</span>
          <span style={{fontFamily: FONTS.sans, fontWeight: 800, fontSize: 112, letterSpacing: '0.05em', color: COLORS.white}}>БАР!</span>
        </div>
        <div style={{marginTop: 34, height: 2, width: 360, background: `linear-gradient(90deg, rgba(214,181,122,0), ${COLORS.gold}, rgba(214,181,122,0))`}} />
        <div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONTS.sans, fontWeight: 700, fontSize: 46, letterSpacing: '0.2em', ...gold}}>
          {COVER.subtitle}
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
