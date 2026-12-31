import type {CSSProperties, ReactNode} from 'react';
import {useCurrentFrame} from 'remotion';
import {color, enter, ramp, safe} from '../BrandTheme';

export type Line = {from: number; content: ReactNode};
export const Gold = ({children}: {children: ReactNode}) => <span style={{color: color.gold}}>{children}</span>;

/** Мағыналық жолдармен шығатын тақырып */
export const MotionTypography = ({lines, size, top = safe.top, tone = color.white, weight = 800, style}: {
  lines: Line[]; size: number; top?: number; tone?: string; weight?: number; style?: CSSProperties;
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: safe.side, right: safe.side, textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.1, letterSpacing: '-0.015em', color: tone, ...style}}>
      {lines.map((l, i) => <div key={i} style={{whiteSpace: 'nowrap', ...enter(ramp(f, l.from, 9), 14)}}>{l.content}</div>)}
    </div>
  );
};
