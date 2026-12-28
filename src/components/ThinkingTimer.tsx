import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, inOut, lerp} from '../theme';
import {T} from '../timeline';
import {KeyText, StepLabel} from './Text';

/** 01 / ОЙЛАНУ. Таймер — иллюстрация метода, а не реальные 10 секунд. */
export const ThinkingTimer: React.FC = () => {
  const f = useCurrentFrame();
  const a = T.timer;
  const p = lerp(f, [a + 6, T.think], [0, 1], inOut);
  const R = 150;
  const L = 2 * Math.PI * R;
  const s = lerp(f, [a, a + 14], [0.92, 1]);
  const ang = p * 2 * Math.PI - Math.PI / 2;
  return (
    <AbsoluteFill>
      <StepLabel n="01" t="ОЙЛАНУ" from={a} top={972} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: lerp(f, [a, a + 8], [0, 1])}}>
        <g transform={`translate(540 1240) scale(${s})`}>
          {Array.from({length: 60}, (_, i) => {
            const t = (i / 60) * 2 * Math.PI - Math.PI / 2;
            const on = i / 60 <= p;
            const r1 = R + 20;
            const r2 = R + (i % 6 ? 27 : 36);
            return <line key={i} x1={Math.cos(t) * r1} y1={Math.sin(t) * r1} x2={Math.cos(t) * r2} y2={Math.sin(t) * r2} stroke={on ? C.goldDeep : '#cfc7ba'} strokeWidth={3} />;
          })}
          <circle r={R} fill="none" stroke="#DDD5C8" strokeWidth={7} />
          <circle r={R} fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${L * p} ${L}`} transform="rotate(-90)" />
          <circle cx={Math.cos(ang) * R} cy={Math.sin(ang) * R} r={12} fill={C.navy} />
          <text textAnchor="middle" y={53} fontFamily={FONT} fontWeight={800} fontSize={150} letterSpacing={-6} fill={C.navy}>10</text>
        </g>
      </svg>
      <KeyText from={a} to={T.think} hold top={1418} color={C.navy} goldColor={C.goldDeep} lines={[{t: '10 секунд үнсіздік', at: a + 5, size: 68}]} />
    </AbsoluteFill>
  );
};
export const ThinkText: React.FC = () => (
  <KeyText from={T.think} to={T.then} hold top={1260} lines={[{t: 'Ойлансын.', at: T.think, size: 128}]} />
);
