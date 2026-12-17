import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F, rgba} from './BrandTheme';
import {Background, Vignette} from './components/Background';
import {BrandLogo} from './components/BrandLogo';
import {ensureFonts} from './fonts';

/** Instagram cover 1080×1920 — key text inside the central 1080×1350 grid-safe zone (y 285–1635). */
export const Cover: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill>
      <Background />
      {/* laptop fragment with the real (blurred) KMJ table — bottom-right corner */}
      <div style={{position: 'absolute', right: -230, bottom: 70, width: 640, transform: 'rotate(-8deg)', opacity: 0.9}}>
        <div style={{width: 640, height: 400, borderRadius: '22px 22px 0 0', background: '#0B1322', border: `3px solid ${rgba(C.gold, 0.55)}`, padding: 14, boxShadow: `0 30px 80px ${rgba('#000000', 0.6)}`}}>
          <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 10, position: 'relative'}}>
            <Img src={staticFile('assets/s_result.png')} style={{position: 'absolute', left: -230, top: -200, width: 1100, filter: 'blur(3.5px)'}} />
            <div style={{position: 'absolute', inset: 0, background: rgba(C.navy, 0.25)}} />
          </div>
        </div>
        <div style={{width: 720, height: 22, marginLeft: -40, borderRadius: '0 0 18px 18px', background: `linear-gradient(180deg, ${rgba(C.gold, 0.6)}, ${rgba(C.gold, 0.25)})`}} />
      </div>
      {/* top corner rubric */}
      <div style={{position: 'absolute', left: 70, top: 300, padding: '12px 26px', borderRadius: 40, border: `2px solid ${C.gold}`, fontFamily: F.sub, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: C.gold, background: rgba(C.navy, 0.6)}}>
        60 СЕКУНДТА ЖИ
      </div>
      {/* main title — centred in the 1350 zone */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: F.title, fontWeight: 800, fontSize: 330, lineHeight: 0.92, color: C.ivory, letterSpacing: -6, textShadow: `0 20px 60px ${rgba('#000000', 0.5)}`}}>ҚМЖ</div>
        <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 118, lineHeight: 1.05, color: C.ivory, letterSpacing: 2}}>ФОРМУЛАСЫ</div>
        <div style={{width: 560, height: 3, background: C.gold, margin: '34px 0 30px', boxShadow: `0 0 18px ${rgba(C.gold, 0.6)}`}} />
        <div style={{fontFamily: F.number, fontWeight: 800, fontSize: 64, color: C.gold, letterSpacing: 3, textShadow: `0 0 30px ${rgba(C.gold, 0.4)}`}}>6 БӨЛІК · 1 ПРОМПТ</div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 1470}}>
        <BrandLogo size={1.15} />
      </div>
      <Vignette />
    </AbsoluteFill>
  );
};
