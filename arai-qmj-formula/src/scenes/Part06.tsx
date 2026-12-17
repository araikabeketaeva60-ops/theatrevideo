import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {GoldHighlight} from '../components/GoldHighlight';
import {CheckIcon, CriteriaIcon, DescriptorIcon, TableIcon} from '../components/Icons';
import {clamp, GlassCard, SceneIn, Sfx, useSpring} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

// VO word timings (local frames): «кесте» 75, «критерий» 100, «дескриптор» 123
const AT = [72, 97, 120];
const ITEMS: [string, React.FC<{size?: number}>][] = [
  ['КЕСТЕ', TableIcon],
  ['КРИТЕРИЙ', CriteriaIcon],
  ['ДЕСКРИПТОР', DescriptorIcon],
];

const FormatCard: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const sp = useSpring(AT[i], {damping: 14, stiffness: 170, mass: 0.7});
  const Icon = ITEMS[i][1];
  const glow = interpolate(f, [AT[i], AT[i] + 10, AT[i] + 30], [0, 1, 0.35], clamp);
  return (
    <GlassCard strong={glow > 0.5} style={{left: 50 + i * 333, top: 1060, width: 314, height: 250, opacity: sp, transform: `translateY(${(1 - sp) * 90}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: `0 0 ${40 * glow}px ${rgba(C.gold, 0.4 * glow)}`}}>
      <div style={{position: 'absolute', top: 14, right: 14}}>
        <CheckIcon size={44} progress={interpolate(f, [AT[i] + 6, AT[i] + 22], [0, 1], clamp)} />
      </div>
      <Icon size={74} />
      <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 34, color: C.ivory, letterSpacing: 1}}>{ITEMS[i][0]}</div>
    </GlassCard>
  );
};

/** SCENE 09 — 06 ФОРМАТ: кесте · критерий · дескриптор. */
export const Part06: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cam = lerpCam({x: 700, y: 560, w: 1000}, {x: 680, y: 590, w: 900}, z);
  return (
    <SceneIn dur={dur}>
      <PartHeader num="06" title={['ФОРМАТ']} titleSize={80} />
      <ScreenRecording box={{left: 50, top: 540, width: 980, height: 470}} cam={cam} still="assets/s_prompt_format.png">
        {/* «Кесте түрінде қазақ тілінде жаз…» + «…[тексеру керек]…» */}
        <GoldHighlight x={262} y={627} w={830} h={33} progress={interpolate(f, [8, 30], [0, 1], clamp)} spotlight={interpolate(f, [6, 18], [0, 0.85], clamp)} glow={1} />
        <GoldHighlight x={262} y={658} w={438} h={33} progress={interpolate(f, [24, 42], [0, 1], clamp)} fill={0.1} />
        <GoldHighlight x={270} y={473} w={196} h={31} progress={interpolate(f, [AT[1], AT[1] + 14], [0, 1], clamp)} fill={0.1} glow={0.4} />
        <GoldHighlight x={270} y={566} w={266} h={31} progress={interpolate(f, [AT[2], AT[2] + 14], [0, 1], clamp)} fill={0.1} glow={0.4} />
      </ScreenRecording>
      {ITEMS.map((_, i) => (
        <FormatCard key={i} i={i} />
      ))}
      <Sfx name="pop" at={2} volume={0.8} />
      {AT.map((a, i) => (
        <Sfx key={i} name={i === 2 ? 'chime_digital' : 'pop_high'} at={a} volume={0.8} />
      ))}
    </SceneIn>
  );
};
