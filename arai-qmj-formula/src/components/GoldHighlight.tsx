import React from 'react';
import {C, rgba} from '../BrandTheme';
import {useCamScale} from './ScreenRecording';

type Props = {
  x: number;
  y: number;
  w: number;
  h: number;
  progress: number; // 0..1 border draw
  color?: string; // gold (default) or burgundy for errors
  spotlight?: number; // 0..1 dims everything around the box
  fill?: number; // fill opacity
  glow?: number; // 0..1
  radius?: number;
  opacity?: number;
};

/** Animated highlight drawn in SOURCE pixels (lives inside <ScreenRecording>, so it tracks the camera). */
export const GoldHighlight: React.FC<Props> = ({
  x,
  y,
  w,
  h,
  progress,
  color = C.gold,
  spotlight = 0,
  fill = 0.13,
  glow = 0.6,
  radius = 10,
  opacity = 1,
}) => {
  const s = useCamScale();
  const sw = 3.2 / s; // constant on-screen stroke width
  const r = radius / Math.max(s, 0.6);
  const per = 2 * (w + h);
  const p = Math.max(0, Math.min(1, progress));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          background: rgba(color, fill * p),
          boxShadow: spotlight > 0 ? `0 0 0 6000px ${rgba(C.navy, 0.5 * spotlight)}` : undefined,
        }}
      />
      <svg
        width={w + sw * 2}
        height={h + sw * 2}
        style={{
          position: 'absolute',
          left: -sw,
          top: -sw,
          overflow: 'visible',
          filter: glow > 0 ? `drop-shadow(0 0 ${10 / s}px ${rgba(color, 0.75 * glow * p)})` : undefined,
        }}
      >
        <rect
          x={sw}
          y={sw}
          width={w}
          height={h}
          rx={r}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeDasharray={per}
          strokeDashoffset={per * (1 - p)}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

/** Gold underline that draws from left to right (screen pixels). */
export const DrawLine: React.FC<{x: number; y: number; w: number; progress: number; thickness?: number; color?: string}> = ({
  x,
  y,
  w,
  progress,
  thickness = 4,
  color = C.gold,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      height: thickness,
      width: w * Math.max(0, Math.min(1, progress)),
      background: color,
      borderRadius: thickness,
      boxShadow: `0 0 14px ${rgba(color, 0.55)}`,
    }}
  />
);
