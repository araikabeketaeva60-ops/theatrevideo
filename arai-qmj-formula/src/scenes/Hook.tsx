import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {clamp, LightSweep, Reveal, Sfx, useSpring} from '../components/Kit';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

/** SCENE 01 — HOOK: empty AI window, blinking cursor, fast zoom-in, staggered title. */
export const Hook: React.FC<{dur: number; variant?: 'A' | 'B'}> = ({dur, variant = 'A'}) => {
  const f = useCurrentFrame();
  const zoomIn = interpolate(f, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const push = interpolate(f, [12, dur], [0, 1], clamp);
  const cam = lerpCam(lerpCam({x: 706, y: 470, w: 1500}, {x: 650, y: 488, w: 980}, zoomIn), {x: 600, y: 488, w: 860}, push);
  const caretOn = Math.floor(f / 15) % 2 === 0;
  const winSp = useSpring(2, {damping: 18, stiffness: 120, mass: 0.9});
  const sceneScale = interpolate(f, [0, 9], [1.16, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const mblur = interpolate(f, [0, 7], [6, 0], clamp);
  const big = (txt: string, gold?: string) => (
    <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.ivory, letterSpacing: -2}}>
      {gold ? (
        <>
          <span style={{fontFamily: F.number, fontWeight: 800, color: C.gold, textShadow: `0 0 40px ${rgba(C.gold, 0.45)}`}}>{gold}</span> {txt}
        </>
      ) : (
        txt
      )}
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${sceneScale})`, filter: mblur > 0.3 ? `blur(${mblur}px)` : undefined}}>
      {/* rubric tag */}
      <div style={{position: 'absolute', top: 172, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: interpolate(f, [2, 10], [0, 1], clamp)}}>
        <div style={{padding: '10px 26px', borderRadius: 40, border: `1.5px solid ${rgba(C.gold, 0.7)}`, fontFamily: F.sub, fontWeight: 600, fontSize: 24, letterSpacing: 6, color: C.gold, background: rgba(C.navy, 0.6)}}>
          60 СЕКУНДТА ЖИ
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 290, width: 960}}>
        {variant === 'A' ? (
          <LightSweep at={34} dur={26}>
            <Reveal delay={0} from={90}>
              <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 104, color: C.ivory, letterSpacing: 1}}>ҚМЖ ЖОБАСЫ</div>
            </Reveal>
            <Reveal delay={6} from={120}>{big('ФОРМУЛА', '1')}</Reveal>
            <Reveal delay={12} from={120}>{big('БӨЛІК', '6')}</Reveal>
          </LightSweep>
        ) : (
          <LightSweep at={34} dur={26}>
            <Reveal delay={3} from={90}>
              <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 112, color: C.ivory, lineHeight: 1.02}}>ЖИ СІЗГЕ</div>
            </Reveal>
            <Reveal delay={9} from={110}>
              <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 112, color: C.gold, lineHeight: 1.02}}>ЖАЛПЫ ҚМЖ</div>
            </Reveal>
            <Reveal delay={15} from={110}>
              <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 112, color: C.ivory, lineHeight: 1.02}}>БЕРЕ МЕ?</div>
            </Reveal>
          </LightSweep>
        )}
        <div style={{marginTop: 18, height: 3, width: 540 * interpolate(f, [18, 40], [0, 1], clamp), background: C.gold, boxShadow: `0 0 16px ${rgba(C.gold, 0.6)}`}} />
      </div>
      <ScreenRecording box={{left: 70, top: 900, width: 940, height: 420}} cam={cam} still="assets/s_empty.png" scale={0.92 + 0.08 * winSp} opacity={winSp}>
        {/* blinking cursor: hide the captured caret on "off" beats */}
        {!caretOn ? <div style={{position: 'absolute', left: 311, top: 472, width: 6, height: 33, background: '#FFFFFF'}} /> : null}
      </ScreenRecording>
      <Sfx name="impact" at={0} volume={0.9} />
      <Sfx name="whoosh_soft" at={30} volume={0.8} />
      {[52, 82, 112].map((a) => (
        <Sfx key={a} name="cursor" at={a} volume={0.6} />
      ))}
    </div>
  );
};
