import React from 'react';
import {interpolate, Sequence, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {GoldHighlight} from '../components/GoldHighlight';
import {ErrorIcon} from '../components/Icons';
import {clamp, Reveal, SceneIn, Sfx, useSpring} from '../components/Kit';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

const BOX = {left: 50, top: 590, width: 980, height: 700};
const TYPE_END = 69; // real typing «Абай Күз ҚМЖ жаса» (src 0–4.6 s at 2×)
const STREAM_END = 125; // real answer streaming (src 5.0–15.6 s at 5.7×)
const NATIJE = 82; // VO: «Нәтижесі…»

/** SCENE 02 — wrong prompt: real typing + real AI answer, dim, burgundy error. */
export const WrongPrompt: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const errSp = useSpring(138, {damping: 11, stiffness: 160, mass: 0.7});
  const scroll = interpolate(f, [TYPE_END, dur], [0, 1], clamp);
  const camType = {x: 560, y: 488, w: 860};
  const camAns = lerpCam({x: 760, y: 360, w: 1000}, {x: 760, y: 560, w: 1060}, scroll);
  const burg = interpolate(f, [44, 60], [0, 1], clamp);
  return (
    <SceneIn dur={dur}>
      <div style={{position: 'absolute', left: 70, top: 270, width: 940}}>
        <Reveal delay={4}>
          <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 84, color: C.ivory}}>ТЕК ТАҚЫРЫП</div>
        </Reveal>
        <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 64, color: C.gold, lineHeight: 1, margin: '6px 0 6px 6px', opacity: interpolate(f, [NATIJE, NATIJE + 6], [0, 1], clamp), transform: `translateY(${interpolate(f, [NATIJE, NATIJE + 10], [-20, 0], clamp)}px)`}}>
          ↓
        </div>
        <Reveal delay={NATIJE + 6}>
          <div style={{display: 'inline-block', padding: '6px 22px 10px', borderRadius: 14, background: C.burgundy, fontFamily: F.title, fontWeight: 700, fontSize: 84, color: C.ivory, boxShadow: `0 10px 40px ${rgba(C.burgundy, 0.6)}`}}>
            ЖАЛПЫ ЖАУАП
          </div>
        </Reveal>
      </div>

      <Sequence durationInFrames={TYPE_END} layout="none">
        <ScreenRecording box={BOX} cam={camType} video={{fromSec: 0, rate: 2}}>
          <GoldHighlight x={298} y={468} w={215} h={40} progress={burg} color={C.burgundy} fill={0.12} />
        </ScreenRecording>
      </Sequence>
      <Sequence from={TYPE_END} durationInFrames={STREAM_END - TYPE_END} layout="none">
        <ScreenRecording box={BOX} cam={camAns} video={{fromSec: 5.0, rate: 5.7}} />
      </Sequence>
      <Sequence from={STREAM_END} layout="none">
        <ScreenRecording box={BOX} cam={camAns} still="assets/s_wrong_answer.png" blur={interpolate(f, [STREAM_END, STREAM_END + 12], [0, 1.2], clamp)}>
          <GoldHighlight x={242} y={316} w={922} h={52} progress={interpolate(f, [STREAM_END + 4, STREAM_END + 22], [0, 1], clamp)} color={C.burgundy} spotlight={interpolate(f, [STREAM_END, STREAM_END + 12], [0, 1], clamp)} fill={0.1} />
          <GoldHighlight x={452} y={530} w={112} h={28} progress={interpolate(f, [STREAM_END + 22, STREAM_END + 36], [0, 1], clamp)} color={C.burgundy} fill={0.14} />
        </ScreenRecording>
      </Sequence>
      {f >= 138 ? (
        <div style={{position: 'absolute', left: 1030 - 150, top: 560, transform: `scale(${errSp}) rotate(${(1 - errSp) * -30}deg)`, filter: `drop-shadow(0 12px 30px ${rgba(C.burgundy, 0.7)})`}}>
          <ErrorIcon size={130} />
        </div>
      ) : null}
      <Sfx name="typing" at={0} volume={0.9} />
      <Sfx name="whoosh_soft" at={TYPE_END - 3} volume={0.5} />
      <Sfx name="error" at={138} volume={0.9} />
      <Sfx name="whoosh_transition" at={dur - 10} volume={0.8} />
    </SceneIn>
  );
};
