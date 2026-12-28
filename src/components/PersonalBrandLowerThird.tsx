import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, lerp} from '../theme';
import {at, T} from '../timeline';
import {KeyText} from './Text';

export const PersonalBrandLowerThird: React.FC = () => {
  const f = useCurrentFrame();
  const a = at(28.0);
  if (f < a || f >= T.method) return null;
  const p = lerp(f, [a, a + 18], [0, 1]);
  const q = lerp(f, [a + 9, a + 26], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 90, top: 1225, fontFamily: FONT, color: C.ivory, display: 'flex', gap: 28}}>
      <div style={{width: 5, height: 150 * p, backgroundColor: C.gold}} />
      <div>
        <div style={{overflow: 'hidden', paddingBottom: 8}}><div style={{transform: `translateY(${(1 - p) * 110}%)`, fontWeight: 800, fontSize: 70, letterSpacing: 0.5, lineHeight: 1.15}}>АРАЙ БЕКЕТАЕВА</div></div>
        <div style={{overflow: 'hidden'}}><div style={{transform: `translateY(${(1 - q) * 110}%)`, fontWeight: 500, fontSize: 42, lineHeight: 1.3, color: C.gold}}>Қазақ тілі мұғалімі</div></div>
      </div>
    </div>
  );
};
export const MethodText: React.FC = () => (
  <AbsoluteFill>
    <KeyText from={T.method} to={T.save} hold top={1170} color={C.navy} goldColor={C.goldDeep}
      lines={[{t: 'Сабақта бірден', at: T.method + 5, size: 98, gold: 'бірден'}, {t: 'қолданатын тәсілдер', at: at(33.95) - 3, size: 82}]} />
    <Rule />
  </AbsoluteFill>
);
const Rule: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', top: 1420, left: 540 - 60, width: lerp(f, [T.method + 24, T.method + 44], [0, 120]), height: 4, backgroundColor: C.gold}} />;
};
