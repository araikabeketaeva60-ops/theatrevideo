import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, inOut, lerp} from '../theme';
import {T} from '../timeline';
import {Cam, Cups3D, project} from './Cups3D';
import {KeyText, StepLabel} from './Text';

/** 02 / ЖҰППЕН ТАЛҚЫЛАУ. Две чашки сдвигаются, между ними идут два световых импульса. */
export const PairDiscussion: React.FC = () => {
  const f = useCurrentFrame() - T.pair;
  const d = lerp(f, [3, 20], [1.3, 0.8], inOut);
  const k = lerp(f, [0, 76], [0, 1], (t) => t);
  const cam: Cam = {pos: [-0.7 + 1.4 * k, 5.2, 13.8 - 0.5 * k], look: [0, 0.75, 0], fov: 27};
  const A = project(cam, [-d, 1.0, 0]);
  const B = project(cam, [d, 1.0, 0]);
  const M = {x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 230};
  const q = (t: number) => ({
    x: (1 - t) ** 2 * A.x + 2 * t * (1 - t) * M.x + t * t * B.x,
    y: (1 - t) ** 2 * A.y + 2 * t * (1 - t) * M.y + t * t * B.y,
  });
  const line = lerp(f, [18, 32], [0, 1]);
  const pulse = (s: number, rev: boolean) => {
    const t = lerp(f, [s, s + 18], [0, 1], inOut);
    const pt = q(rev ? 1 - t : t);
    const o = Math.sin(Math.PI * t);
    return <g opacity={o}><circle cx={pt.x} cy={pt.y} r={26} fill={C.gold} opacity={0.35} /><circle cx={pt.x} cy={pt.y} r={12} fill={C.goldDeep} /></g>;
  };
  const warmB = lerp(f, [44, 60], [0, 0.6]);
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} cups={[{x: -d, z: 0, up: 1, warm: 1, yaw: Math.PI + 0.45}, {x: d, z: 0, up: 0, warm: warmB, yaw: -0.45}]} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M${A.x} ${A.y} Q${M.x} ${M.y} ${B.x} ${B.y}`} fill="none" stroke={C.goldDeep} strokeWidth={4} pathLength={1} strokeDasharray={`${line} 1`} opacity={line} />
        {pulse(27, false)}
        {pulse(47, true)}
      </svg>
      <StepLabel n="02" t="ЖҰППЕН ТАЛҚЫЛАУ" from={T.pair} top={350} />
      <KeyText from={T.pair} to={T.turn} hold top={430} color={C.navy} goldColor={C.goldDeep} lines={[{t: '30 секунд', at: T.pair + 3, size: 128, gold: '30'}]} />
    </AbsoluteFill>
  );
};
