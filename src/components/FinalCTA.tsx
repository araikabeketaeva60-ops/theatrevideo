import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, lerp} from '../theme';
import {DURATION, T} from '../timeline';
import {CLASS, Cam, Cups3D} from './Cups3D';
import {LOOP_CAM} from './HookSequence';
import {KeyText} from './Text';

/** Появляется под указывающим жестом автора. */
export const PointCTA: React.FC = () => (
  <KeyText from={T.point} to={T.cta} hold top={1240} lines={[{t: 'Жазылыңыз', at: T.point, size: 138}]} />
);
/** Семь стоящих чашек; камера приезжает ровно в точку первого кадра — естественный loop. */
export const FinalCTA: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, [T.cta, DURATION - 1], [1, 0], (t) => t);
  const cam: Cam = {pos: [0, LOOP_CAM.pos[1] - 0.7 * k, LOOP_CAM.pos[2] - 1.2 * k], look: LOOP_CAM.look, fov: LOOP_CAM.fov};
  const p = lerp(f, [T.cta + 2, T.cta + 16], [0, 1]);
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} cups={CLASS.map((c) => ({...c, up: 1, warm: 1}))} />
      <KeyText from={T.cta} to={DURATION} hold top={390} color={C.navy} lines={[{t: 'Жазылыңыз', at: T.cta - 20, size: 138}]} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g stroke={C.goldDeep} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={540 - 150 * p} y1={596} x2={540 - 44} y2={596} opacity={p} />
          <line x1={540 + 44} y1={596} x2={540 + 150 * p} y2={596} opacity={p} />
          <circle cx={540} cy={596} r={26} pathLength={1} strokeDasharray={`${p} 1`} strokeWidth={4} opacity={p} />
          <path d={`M540 ${596 - 11 * p}V${596 + 11 * p}M${540 - 11 * p} 596H${540 + 11 * p}`} opacity={p} strokeWidth={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
