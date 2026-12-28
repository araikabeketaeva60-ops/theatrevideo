import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, lerp} from '../theme';
import {at, SUBS, T} from '../timeline';

/** Субтитры по реальной речи. Фразы, вынесенные в крупную типографику, не дублируются. */
export const KineticSubtitles: React.FC = () => {
  const f = useCurrentFrame();
  const s = SUBS.find((x) => !x.key && f >= at(x.a) && !(f >= T.forThem - 5 && f < T.forThem) && f < at(x.b));
  if (!s) return null;
  const a = at(s.a);
  const p = lerp(f, [a, a + 7], [0, 1]);
  const dark = (f >= T.pair && f < T.turn) || (f >= T.flip && f < T.forThem) || (f >= T.timer && f < T.think);
  const lowerThird = f >= T.brand && f < T.method;
  const top = f >= T.timer && f < T.think ? 1512 : f >= T.flip && f < T.forThem ? 440 : lowerThird ? 1432 : 1400;
  return (
    <div style={{position: 'absolute', top, left: 90, width: 900, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: lowerThird ? 46 : 60, letterSpacing: -1, lineHeight: 1.2}}>
      <div style={{overflow: 'hidden', paddingBottom: 10}}>
        <div style={{display: 'inline-block', transform: `translateY(${(1 - p) * 60}%)`, opacity: p, color: dark ? C.navy : C.ivory, fontSize: f >= T.timer && f < T.think ? 50 : undefined}}>
          {s.t.split(' ').map((w, i) => (
            <span key={i} style={{color: w === s.hl ? (dark ? C.goldDeep : C.gold) : undefined}}>{i ? ' ' : ''}{w}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
