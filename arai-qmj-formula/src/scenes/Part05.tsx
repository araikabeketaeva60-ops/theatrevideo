import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {AnimatedNumber} from '../components/AnimatedNumber';
import {GoldHighlight} from '../components/GoldHighlight';
import {ClockIcon} from '../components/Icons';
import {clamp, Reveal, SceneIn, Sfx, useSpring} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {ScreenRecording} from '../components/ScreenRecording';

const STAGES = [
  ['Сабақтың', 'басы'],
  ['Сабақтың', 'ортасы'],
  ['Сабақтың', 'соңы'],
];

/** SCENE 08 — 05 УАҚЫТ · 45 МИНУТ (clock + timeline). */
export const Part05: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const clock = useSpring(4);
  const line = interpolate(f, [20, 52], [0, 1], clamp);
  return (
    <SceneIn dur={dur} inFrames={6}>
      <PartHeader num="05" title={['УАҚЫТ']} titleSize={80} />
      {/* real prompt line «Уақыт: 45 минут» */}
      <ScreenRecording box={{left: 50, top: 520, width: 980, height: 150}} cam={{x: 470, y: 628, w: 700}} still="assets/s_prompt_time.png" radius={22}>
        <GoldHighlight x={262} y={627} w={162} h={32} progress={interpolate(f, [4, 18], [0, 1], clamp)} spotlight={interpolate(f, [2, 10], [0, 1], clamp)} />
      </ScreenRecording>
      <div style={{position: 'absolute', left: 80, top: 730, transform: `scale(${0.7 + 0.3 * clock}) rotate(${(1 - clock) * -40}deg)`, opacity: clock}}>
        <ClockIcon size={330} t={interpolate(f, [0, dur], [0, 1], clamp)} progress={interpolate(f, [4, 40], [0, 1], clamp)} />
      </div>
      <div style={{position: 'absolute', left: 460, top: 745, display: 'flex', flexDirection: 'column'}}>
        <AnimatedNumber value="45" size={240} delay={6} />
        <Reveal delay={12}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 76, color: C.ivory, letterSpacing: 4, marginTop: -6}}>МИНУТ</div>
        </Reveal>
      </div>
      {/* timeline */}
      <div style={{position: 'absolute', left: 140, top: 1150, width: 800, height: 3, background: rgba(C.ivory, 0.15)}} />
      <div style={{position: 'absolute', left: 140, top: 1150, width: 800 * line, height: 3, background: C.gold, boxShadow: `0 0 12px ${rgba(C.gold, 0.6)}`}} />
      {STAGES.map((s, i) => {
        const at = 20 + i * 14;
        const p = interpolate(f, [at, at + 8], [0, 1], clamp);
        return (
          <div key={i} style={{position: 'absolute', left: 140 + i * 400 - 150, top: 1134, width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>
            <div style={{width: 34, height: 34, borderRadius: 34, background: C.navy, border: `3px solid ${C.gold}`, boxShadow: `0 0 16px ${rgba(C.gold, 0.6)}`}} />
            <div style={{marginTop: 18, fontFamily: F.sub, fontWeight: 600, fontSize: 34, color: C.ivory, textAlign: 'center', lineHeight: 1.15}}>
              {s[0]}
              <br />
              <span style={{color: C.gold}}>{s[1]}</span>
            </div>
          </div>
        );
      })}
      <Sfx name="ticking" at={0} volume={0.9} />
      <Sfx name="pop" at={2} volume={0.7} />
    </SceneIn>
  );
};
