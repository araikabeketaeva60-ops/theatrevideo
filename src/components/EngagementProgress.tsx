import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, lerp} from '../theme';
import {ALL_UP, at, LANDS, T} from '../timeline';
import {Cam, CLASS, Cups3D} from './Cups3D';
import {flip} from './TurningPoint';
import {KeyText} from './Text';

/** 4/7 → 7/7. Счётчик символический: считает чашки, а не результат метода. */
export const EngagementProgress: React.FC = () => {
  const f = useCurrentFrame();
  const k = lerp(f, [T.transform, T.brand], [0, 1], (t) => t);
  const cam: Cam = {pos: [0.5 - 0.5 * k, 7.5 + 0.6 * k, 14.4 + 0.7 * k], look: [0.1, 0.95, 0], fov: 27};
  const n = 4 + LANDS.filter((l) => f >= l).length;
  const W = 616;
  return (
    <AbsoluteFill>
      <Cups3D cam={cam} bg="#F0E6D6" cups={CLASS.map((c, i) => ({...c, up: 1, warm: 1, ...(i > 3 ? flip(f, LANDS[i - 4]) : {})}))} />
      <KeyText from={T.transform} to={T.brand} hold top={300} color={C.navy} goldColor={C.goldDeep}
        lines={[{t: 'Жұбының ойын', at: T.transform + 2, size: 104}, {t: 'айту жеңілірек.', at: at(25.7), size: 104, gold: 'жеңілірек.'}]} />
      <div style={{position: 'absolute', top: 1484, left: 232, width: W, fontFamily: FONT, color: C.navy}}>
        <div style={{display: 'flex', gap: 8}}>
          {Array.from({length: 7}, (_, i) => {
            const p = i < 4 ? 1 : lerp(f, [LANDS[i - 4], LANDS[i - 4] + 9], [0, 1]);
            return <div key={i} style={{flex: 1, height: 8, borderRadius: 4, backgroundColor: '#d8cdbb', overflow: 'hidden'}}><div style={{width: `${p * 100}%`, height: 8, backgroundColor: f >= ALL_UP ? C.goldDeep : C.navy}} /></div>;
          })}
        </div>
        <div style={{textAlign: 'center', fontWeight: 800, fontSize: 64, letterSpacing: -1, marginTop: 14, fontVariantNumeric: 'tabular-nums'}}>
          {n}<span style={{color: C.goldDeep, fontWeight: 600}}>/7</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
