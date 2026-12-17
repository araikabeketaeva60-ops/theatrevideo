import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {BrandLogo} from '../components/BrandLogo';
import {BookmarkIcon} from '../components/Icons';
import {clamp, LightSweep, Reveal, SceneIn, Sfx, useSpring} from '../components/Kit';

const SAVE_AT = 53; // VO: «Сақтап алыңыз.»
const STILL_FROM = 240; // last word ends → the end card is held static

/** SCENE 12 — CTA: bookmark, «Толық промпт сипаттамада», signature, logo. */
export const CTA: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const bm = useSpring(4, {damping: 12, stiffness: 120, mass: 0.9});
  const fillP = interpolate(f, [SAVE_AT, SAVE_AT + 10], [0, 1], clamp);
  const pulseT = Math.min(f, STILL_FROM);
  const pulse = 1 + 0.05 * Math.sin((pulseT / 30) * Math.PI * 1.6) * interpolate(f, [SAVE_AT, SAVE_AT + 10, STILL_FROM - 20, STILL_FROM], [0, 1, 1, 0], clamp);
  const ringP = ((Math.max(0, Math.min(f, STILL_FROM) - SAVE_AT) % 45) / 45) * (f < STILL_FROM ? 1 : 0);
  return (
    <SceneIn dur={dur + 10} outFrames={1}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 240, height: 240, transform: `scale(${(0.6 + 0.4 * bm) * pulse}) translateY(${(1 - bm) * -60}px)`, opacity: bm}}>
          {f >= SAVE_AT ? <div style={{position: 'absolute', inset: -30 * ringP, borderRadius: 999, border: `2px solid ${rgba(C.gold, 0.6 * (1 - ringP))}`}} /> : null}
          <div style={{position: 'absolute', inset: 0, borderRadius: 999, background: `radial-gradient(circle, ${rgba(C.gold, 0.22)}, ${rgba(C.gold, 0)} 70%)`}} />
          <div style={{position: 'absolute', left: 20, top: 20, filter: `drop-shadow(0 0 24px ${rgba(C.gold, 0.55)})`}}>
            <BookmarkIcon size={200} fill={fillP} />
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
        <Reveal delay={6}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 96, color: C.ivory, lineHeight: 1.05}}>ТОЛЫҚ ПРОМПТ</div>
        </Reveal>
        <Reveal delay={12}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 96, color: C.ivory, lineHeight: 1.05}}>СИПАТТАМАДА</div>
        </Reveal>
        <div style={{height: 26}} />
        <Reveal delay={SAVE_AT}>
          <LightSweep at={SAVE_AT + 10} dur={24}>
            <div style={{fontFamily: F.title, fontWeight: 800, fontSize: 84, color: C.gold, textShadow: `0 0 40px ${rgba(C.gold, 0.45)}`}}>САҚТАП АЛЫҢЫЗ!</div>
          </LightSweep>
        </Reveal>
      </div>
      {/* signature */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1035, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: interpolate(f, [24, 40], [0, 1], clamp)}}>
        <div style={{width: 420 * interpolate(f, [24, 50], [0, 1], clamp), height: 1.5, background: rgba(C.gold, 0.7), marginBottom: 30}} />
        <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 50, color: C.ivory}}>Арай Манасқызы</div>
        <div style={{fontFamily: F.sub, fontWeight: 600, fontSize: 28, letterSpacing: 2, color: C.gold, marginTop: 8}}>ЖИ педагог</div>
        <div style={{marginTop: 34, opacity: interpolate(f, [34, 52], [0, 1], clamp), transform: `translateY(${interpolate(f, [34, 52], [16, 0], clamp)}px)`}}>
          <BrandLogo size={1} />
        </div>
      </div>
      <Sfx name="bookmark" at={6} volume={0.8} />
      <Sfx name="bookmark" at={SAVE_AT} volume={0.6} />
    </SceneIn>
  );
};
