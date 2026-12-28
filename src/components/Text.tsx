import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, lerp} from '../theme';

type Line = {t: string; at: number; size: number; weight?: number; gold?: string; color?: string};
/** Крупная типографика: строка выезжает из-под маски и мягко уходит. */
export const KeyText: React.FC<{lines: Line[]; from: number; to: number; top: number; color?: string; goldColor?: string; hold?: boolean}> = ({lines, from, to, top, color = C.ivory, goldColor = C.gold, hold}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const out = hold ? 1 : lerp(f, [to - 6, to], [1, 0]);
  return (
    <div style={{position: 'absolute', top, left: 90, width: 900, textAlign: 'center', fontFamily: FONT, opacity: out}}>
      {lines.map((l) => {
        const p = lerp(f, [l.at, l.at + 13], [0, 1]);
        return (
          <div key={l.t} style={{overflow: 'hidden', padding: '0 0 0.16em', marginBottom: '-0.06em'}}>
            <div style={{transform: `translateY(${(1 - p) * 105}%)`, opacity: p, fontSize: l.size, fontWeight: l.weight ?? 800, letterSpacing: -l.size * 0.03, lineHeight: 1.12, color: l.color ?? color}}>
              {l.t.split(' ').map((w, i) => (
                <span key={i} style={{color: l.gold && l.gold.split(' ').includes(w) ? goldColor : undefined}}>{i ? ' ' : ''}{w}</span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Маркировка шага: «01 / ОЙЛАНУ» с тонкой золотой линией. */
export const StepLabel: React.FC<{n: string; t: string; from: number; top: number; color?: string}> = ({n, t, from, top, color = C.navy}) => {
  const f = useCurrentFrame();
  const p = lerp(f, [from, from + 14], [0, 1]);
  return (
    <div style={{position: 'absolute', top, left: 90, width: 900, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 38, letterSpacing: 5, color, opacity: p}}>
      <span style={{color: C.goldDeep}}>{n}</span> / {t}
      <div style={{width: 110 * p, height: 3, backgroundColor: C.gold, margin: '16px auto 0'}} />
    </div>
  );
};
