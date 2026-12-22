import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import './fonts';
import {abs, GOLD, Head, HEAD, METAL, NAVY, NUM, SERIF, Text3D, WHITE} from './ui';

export const Cover: React.FC = () => {
  const pos: React.CSSProperties = {width: 1080, height: 1920, transform: 'translate(-14px,176px) scale(1.03)', transformOrigin: '400px 300px'};
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(circle at 62% 30%,#36507F 0%,#1B2C4C 38%,${NAVY} 78%)`, overflow: 'hidden'}}>
        <div style={abs({left: 800 - 1400, top: 560 - 1400, width: 2800, height: 2800, opacity: .14, background: 'repeating-conic-gradient(rgba(240,210,150,.6) 0 3deg,transparent 3deg 12deg)', maskImage: 'radial-gradient(circle,#000 8%,transparent 48%)'})} />
        <div style={abs({left: 600, top: 250})}><Text3D text="3" at={-40} size={520} font={NUM} depth={34} ry={-12} sweepAt={-40} /></div>
        <Img src={staticFile('cover_person.png')} style={abs({...pos, filter: 'drop-shadow(0 0 46px rgba(8,14,26,.65))'})} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(16,28,48,0) 48%,rgba(16,28,48,.82) 61%,rgba(16,28,48,.97) 74%,#0D1729 100%)'}} />
        <div style={abs({left: 0, right: 0, top: 1064, textAlign: 'center'})}>
          <Head size={104}>НЕГЕ ТЕК</Head>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, margin: '-14px 0 -8px'}}>
            <Text3D text="3" at={-40} size={176} font={NUM} depth={12} sweepAt={-40} />
            <div style={{fontFamily: HEAD, fontWeight: 900, fontSize: 126, letterSpacing: '-.025em', lineHeight: 1.2, backgroundImage: METAL, WebkitBackgroundClip: 'text', color: 'transparent'}}>ОҚУШЫ</div></div>
          <Head size={104}>ҚОЛ КӨТЕРЕДІ?</Head>
          <div style={{width: 130, height: 6, borderRadius: 3, background: GOLD, margin: '26px auto 20px'}} />
          <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 48, color: WHITE}}>Бүкіл сыныпты белсендіретін тәсіл</div>
        </div>
      </AbsoluteFill>
    </>
  );
};
