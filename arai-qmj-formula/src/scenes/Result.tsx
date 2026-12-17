import React from 'react';
import {Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {C, F, rgba} from '../BrandTheme';
import {GoldHighlight} from '../components/GoldHighlight';
import {CheckIcon} from '../components/Icons';
import {clamp, LightSweep, SceneIn, Sfx, useSpring} from '../components/Kit';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

const BOX = {left: 50, top: 470, width: 980, height: 640};
const ENTER_AT = 8;
const STREAM_FROM = 24; // real result streaming (src 142.4–143.8 s, 1×)
const STREAM_END = STREAM_FROM + 42;
// VO: «кезеңдері» 34 · «тапсырмалары» 62 · «дескрипторлары» 89
const WORDS: [string, number][] = [
  ['КЕЗЕҢДЕРІ', 32],
  ['ТАПСЫРМАЛАРЫ', 60],
  ['ДЕСКРИПТОРЛАРЫ', 87],
];
const DONE_AT = 112;

/** SCENE 10 — result: Enter, cinematic whoosh, the REAL generated KMJ table. */
export const Result: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const done = useSpring(DONE_AT, {damping: 13, stiffness: 150, mass: 0.8});
  const ring = interpolate(f, [ENTER_AT, ENTER_AT + 14], [0, 1], clamp);
  const zoomOut = interpolate(f, [ENTER_AT + 6, STREAM_FROM], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const scroll = interpolate(f, [STREAM_END, dur - 6], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const camRes = lerpCam({x: 760, y: 330, w: 1080}, {x: 740, y: 650, w: 980}, scroll);
  return (
    <SceneIn dur={dur} inFrames={5}>
      {/* chips: what the narration lists */}
      <div style={{position: 'absolute', left: 50, top: 268, width: 980, display: 'flex', flexWrap: 'wrap', gap: 14}}>
        <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 64, color: C.ivory, width: '100%', opacity: interpolate(f, [2, 10], [0, 1], clamp)}}>НӘТИЖЕ</div>
        {WORDS.map(([w, at]) => {
          const p = interpolate(f, [at, at + 8], [0, 1], clamp);
          return (
            <div key={w} style={{padding: '8px 20px', borderRadius: 40, border: `1.5px solid ${C.gold}`, background: rgba(C.gold, 0.12 * p), fontFamily: F.sub, fontWeight: 600, fontSize: 27, letterSpacing: 2, color: C.gold, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
              {w}
            </div>
          );
        })}
      </div>

      <Sequence durationInFrames={STREAM_FROM} layout="none">
        <ScreenRecording box={BOX} cam={lerpCam({x: 980, y: 680, w: 760}, {x: 900, y: 600, w: 1200}, zoomOut)} still="assets/s_prompt_format.png" blur={zoomOut * 3}>
          {/* Enter / send pressed */}
          <div style={{position: 'absolute', left: 1130 - 40 - 30 * ring, top: 728 - 40 - 30 * ring, width: 80 + 60 * ring, height: 80 + 60 * ring, borderRadius: 999, border: `4px solid ${rgba(C.gold, 1 - ring)}`}} />
          <div style={{position: 'absolute', left: 1130 - 26, top: 728 - 26, width: 52, height: 52, borderRadius: 52, background: rgba(C.gold, f >= ENTER_AT && f < ENTER_AT + 5 ? 0.55 : 0)}} />
        </ScreenRecording>
      </Sequence>
      <Sequence from={STREAM_FROM} durationInFrames={STREAM_END - STREAM_FROM} layout="none">
        <ScreenRecording box={BOX} cam={camRes} video={{fromSec: 142.4, rate: 1}} />
      </Sequence>
      <Sequence from={STREAM_END} layout="none">
        <ScreenRecording box={BOX} cam={camRes} still="assets/s_result.png">
          <GoldHighlight x={244} y={600} w={922} h={30} progress={interpolate(f, [STREAM_END + 2, STREAM_END + 14], [0, 1], clamp)} fill={0.1} glow={0.5} />
          <GoldHighlight x={244} y={642} w={922} h={56} progress={interpolate(f, [STREAM_END + 12, STREAM_END + 26], [0, 1], clamp)} spotlight={0} glow={1} />
          <GoldHighlight x={244} y={710} w={922} h={30} progress={interpolate(f, [STREAM_END + 24, STREAM_END + 36], [0, 1], clamp)} fill={0.1} glow={0.5} />
        </ScreenRecording>
      </Sequence>

      {/* ҚМЖ ЖОБАСЫ ДАЙЫН! */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', opacity: done, transform: `translateY(${(1 - done) * 50}px) scale(${0.9 + 0.1 * done})`}}>
        <LightSweep at={DONE_AT + 8} dur={22}>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 36px', borderRadius: 26, background: rgba(C.navy, 0.85), border: `2px solid ${C.gold}`, boxShadow: `0 0 40px ${rgba(C.gold, 0.35)}`}}>
            <CheckIcon size={78} stroke={5} progress={interpolate(f, [DONE_AT, DONE_AT + 20], [0, 1], clamp)} />
            <div style={{fontFamily: F.title, fontWeight: 700, fontSize: 58, color: C.ivory}}>
              ҚМЖ ЖОБАСЫ <span style={{color: C.gold}}>ДАЙЫН!</span>
            </div>
          </div>
        </LightSweep>
      </div>
      <Sfx name="enter" at={ENTER_AT} volume={0.9} />
      <Sfx name="whoosh_cinematic" at={ENTER_AT + 6} volume={0.9} />
      <Sfx name="success" at={DONE_AT} volume={0.85} />
    </SceneIn>
  );
};
