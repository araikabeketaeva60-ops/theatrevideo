import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, inOut, lerp} from '../theme';
import {at, FLIP_LEN, LAND4, T} from '../timeline';
import {Cam, CLASS, Cups3D} from './Cups3D';
import {KeyText} from './Text';

/** Переворот чашки: касание стола ровно на кадре land. */
export const flip = (f: number, land: number) => {
  const p = lerp(f, [land - FLIP_LEN, land], [0, 1], inOut);
  return {up: p, lift: Math.sin(Math.PI * p) * 0.62, warm: lerp(f, [land - 8, land + 14], [0, 1]), ring: lerp(f, [land, land + 20], [0, 1])};
};
export const TurnText: React.FC = () => (
  <KeyText from={T.question} to={T.flip} hold top={1212}
    lines={[{t: '«Жұбың', at: at(18.76) - 2, size: 148}, {t: 'не деді?»', at: at(19.37) - 3, size: 148, color: C.gold}]} />
);
export const FlipCup: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, [T.flip, T.forThem], [0, 1], (t) => t);
  const cam: Cam = {pos: [1.0 - 0.4 * k, 3.7, 9.6 - 0.6 * k], look: [0.74, 1.1, 1.5], fov: 27};
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} cups={CLASS.map((c, i) => ({...c, up: i < 3 ? 1 : 0, warm: i < 3 ? 1 : 0, ...(i === 3 ? flip(f, LAND4) : {})}))} />
    </AbsoluteFill>
  );
};
