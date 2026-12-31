import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {SANS, SERIF, color, enter, exit, safe} from '../theme';
import {MaskLines} from './Typography';

/** Chapter card: translucent numeral, the spoken ordinal, and the meaning in two or three lines. */
export const PromiseCard: React.FC<{
  n: string;
  ordinal: string;
  ordinalAt: number;
  lines: string[];
  duration: number;
  mode?: 'mask' | 'fade';
}> = ({n, ordinal, ordinalAt, lines, duration, mode}) => {
  const frame = useCurrentFrame();
  const p = enter(frame, 2, 14);
  const o = enter(frame, ordinalAt, 10);
  return (
    <div style={{position: 'absolute', left: safe.left, bottom: safe.bottom, opacity: exit(frame, duration)}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 34, marginBottom: 6}}>
        <div style={{overflow: 'hidden', height: 272}}>
          <div
            style={{
              fontFamily: SERIF,
              fontSize: 280,
              lineHeight: '272px',
              letterSpacing: '-0.04em',
              color: color.ivory,
              opacity: 0.62 * p,
              // Slower drift than the footage push-in: a light parallax.
              transform: `translateY(${(1 - p) * 60 + interpolate(frame, [0, duration], [6, -6])}px)`,
            }}
          >
            {n}
          </div>
        </div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 48, color: color.ivory, opacity: o,
          transform: `translateY(${(1 - o) * 12}px)`, textShadow: '0 2px 20px rgba(16,20,30,.6)'}}>
          {ordinal}
        </div>
      </div>
      <MaskLines lines={lines} start={7} mode={mode} />
    </div>
  );
};

/** The numeral keeps the chapter alive, small, while the author speaks. */
export const ChapterMark: React.FC<{n: string; duration: number}> = ({n, duration}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: safe.left, top: safe.top, fontFamily: SERIF, fontSize: 76,
      color: color.ivory, opacity: 0.8 * enter(frame, 4) * exit(frame, duration),
      textShadow: '0 2px 24px rgba(16,20,30,.55)'}}>
      {n}
    </div>
  );
};
