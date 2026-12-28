import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, lerp} from '../theme';
import {at, T} from '../timeline';
import {Cam, CLASS, Cups3D} from './Cups3D';
import {KeyText} from './Text';

export const SilenceText: React.FC = () => (
  <KeyText from={T.silence} to={T.fear} hold top={1240} lines={[{t: 'Олар да', at: at(5.6), size: 104}, {t: 'білуі мүмкін.', at: at(5.95), size: 104}]} />
);
/** Перевёрнутая чашка едва вздрагивает — «білем, бірақ қорқамын». */
export const FearCup: React.FC = () => {
  const f = useCurrentFrame() - T.fear;
  const k = lerp(f, [0, 52], [0, 1], (t) => t);
  const cam: Cam = {pos: [0.6 + 0.5 * k, 3.5, 9.6 - 0.7 * k], look: [0.74, 1.45, 1.5], fov: 27};
  const t = Math.max(0, f - 4);
  const tilt = Math.sin(t * 0.75) * 0.05 * Math.exp(-t / 9);
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} bg="#6F7584" light={0.8} cups={CLASS.map((c, i) => ({...c, up: i < 3 ? 1 : 0, warm: i < 3 ? 0.75 : 0, tilt: i === 3 ? tilt : 0}))} />
      <AbsoluteFill style={{opacity: lerp(f, [0, 22], [0.25, 1]), background: `radial-gradient(ellipse 62% 40% at 50% 64%, transparent 30%, ${C.navy}d0 100%)`}} />
      <KeyText from={T.fear} to={T.ask} hold top={320}
        lines={[{t: 'Қателесуден', at: at(7.14) - 3, size: 112}, {t: 'қорқады.', at: T.fearWord - 2, size: 132, color: C.gold}]} />
    </AbsoluteFill>
  );
};
