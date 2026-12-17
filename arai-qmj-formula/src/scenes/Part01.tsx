import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {GoldHighlight} from '../components/GoldHighlight';
import {clamp, SceneIn, Sfx} from '../components/Kit';
import {PartHeader} from '../components/PartHeader';
import {lerpCam, ScreenRecording} from '../components/ScreenRecording';

export const PROMPT_BOX = {left: 50, top: 540, width: 980, height: 600};

/** SCENE 04 — 01 СЫНЫП ПЕН ПӘН (115 % smooth zoom on the real prompt). */
export const Part01: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cam = lerpCam({x: 640, y: 590, w: 1000}, {x: 560, y: 575, w: 870}, z);
  return (
    <SceneIn dur={dur}>
      <PartHeader num="01" title={['СЫНЫП', 'ПЕН ПӘН']} />
      <ScreenRecording box={PROMPT_BOX} cam={cam} still="assets/s_prompt_fields.png">
        <GoldHighlight x={262} y={535} w={200} h={63} progress={interpolate(f, [10, 28], [0, 1], clamp)} spotlight={interpolate(f, [8, 20], [0, 1], clamp)} />
      </ScreenRecording>
      <Sfx name="pop" at={2} />
    </SceneIn>
  );
};
