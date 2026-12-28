import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, lerp} from '../theme';
import {at, T} from '../timeline';
import {Cam, CLASS, Cups3D} from './Cups3D';
import {CupHighlight} from './CupHighlight';
import {KeyText} from './Text';

/** Общая камера начала и финала: последний кадр ролика «сцепляется» с первым (loop). */
export const LOOP_CAM: Cam = {pos: [0, 8.2, 15.4], look: [0.1, 0.6, 0], fov: 27};

export const HookCups: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, [0, T.hookFace], [0, 1], (t) => t);
  const cam: Cam = {pos: [0, 8.2 - 0.6 * k, 15.4 - 1.1 * k], look: LOOP_CAM.look, fov: 27};
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} cups={CLASS.map((c, i) => ({...c, up: i < 3 ? 1 : 0, warm: i < 3 ? 1 : 0}))} />
      {[0, 1, 2].map((i) => <CupHighlight key={i} cam={cam} x={CLASS[i].x} z={0} at={-9 + i * 5} n={String(i + 1)} />)}
      <KeyText from={0} to={T.hookFace} hold top={420} color={C.navy} goldColor={C.goldDeep} lines={[{t: 'Сол үш оқушы', at: 0, size: 122, gold: 'үш'}]} />
    </AbsoluteFill>
  );
};
export const HookText: React.FC = () => (
  <KeyText from={T.rest} to={T.silence} hold top={1235} lines={[{t: 'Қалғаны ше?', at: at(3.3), size: 146}]} />
);
