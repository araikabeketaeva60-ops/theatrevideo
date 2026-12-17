import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {GoldHighlight} from '../components/GoldHighlight';
import {clamp, GlassCard, SceneIn, Sfx, useSpring} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

const LEVELS: [string, string][] = [
  ['А', 'Қолдауды қажет ететін оқушы'],
  ['В', 'Орта деңгей'],
  ['С', 'Жоғары деңгей'],
];
const CARDS_AT = 74; // VO: «…және үш деңгейлі саралау»

const Level: React.FC<{i: number}> = ({i}) => {
  const sp = useSpring(CARDS_AT + i * 9, {damping: 15, stiffness: 170, mass: 0.7});
  return (
    <GlassCard style={{left: 50, top: 990 + i * 116, width: 980, height: 100, opacity: sp, transform: `translateX(${(1 - sp) * 120}px) scale(${0.94 + 0.06 * sp})`, display: 'flex', alignItems: 'center', gap: 28, padding: '0 30px'}}>
      <div style={{width: 64, height: 64, borderRadius: 64, border: `2px solid ${C.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.number, fontWeight: 800, fontSize: 34, color: C.gold, boxShadow: `0 0 18px ${rgba(C.gold, 0.35)}`}}>
        {LEVELS[i][0]}
      </div>
      <div style={{fontFamily: F.sub, fontWeight: 600, fontSize: 40, color: C.ivory}}>{LEVELS[i][1]}</div>
    </GlassCard>
  );
};

/** SCENE 07 — 04 ДЕҢГЕЙ ЖӘНЕ САРАЛАУ. */
export const Part04: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 36], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cam = lerpCam({x: 600, y: 630, w: 900}, {x: 520, y: 650, w: 820}, z);
  return (
    <SceneIn dur={dur}>
      <PartHeader num="04" title={['ДЕҢГЕЙ ЖӘНЕ', 'САРАЛАУ']} titleSize={64} />
      <ScreenRecording box={{left: 50, top: 540, width: 980, height: 410}} cam={cam} still="assets/s_prompt_fields.png">
        <GoldHighlight x={262} y={658} w={428} h={33} progress={interpolate(f, [8, 30], [0, 1], clamp)} spotlight={interpolate(f, [6, 18], [0, 1], clamp)} glow={1} />
      </ScreenRecording>
      {LEVELS.map((_, i) => (
        <Level key={i} i={i} />
      ))}
      <Sfx name="pop" at={2} volume={0.8} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} name={['pop_low', 'pop', 'pop_high'][i]} at={CARDS_AT + i * 9} volume={0.85} />
      ))}
    </SceneIn>
  );
};
