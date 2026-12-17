import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {GoldHighlight} from '../components/GoldHighlight';
import {clamp, SceneIn, Sfx} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';
import {PROMPT_BOX} from './Part01';

/** SCENE 05 — 02 ТАҚЫРЫП (camera tracks down to «Тақырып: Қыз Жібек»). */
export const Part02: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 22], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cam = lerpCam({x: 560, y: 575, w: 870}, {x: 520, y: 610, w: 800}, z);
  return (
    <SceneIn dur={dur} inFrames={6} outFrames={5}>
      <PartHeader num="02" title={['ТАҚЫРЫП']} titleSize={80} />
      <ScreenRecording box={PROMPT_BOX} cam={cam} still="assets/s_prompt_fields.png">
        <GoldHighlight x={262} y={597} w={202} h={32} progress={interpolate(f, [6, 20], [0, 1], clamp)} spotlight={interpolate(f, [2, 12], [0, 1], clamp)} glow={1} />
      </ScreenRecording>
      <Sfx name="pop_high" at={1} />
    </SceneIn>
  );
};
