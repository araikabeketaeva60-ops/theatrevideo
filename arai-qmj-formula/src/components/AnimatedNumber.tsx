import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, rgba} from '../BrandTheme';

/** Large gold number (01–06, 6, 45 …) with masked rise + spring scale. */
export const AnimatedNumber: React.FC<{
  value: string;
  size: number;
  delay?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({value, size, delay = 0, color = C.gold, style}) => {
  const f = useCurrentFrame() - delay;
  const {fps} = useVideoConfig();
  const sp = spring({frame: f, fps, config: {damping: 14, stiffness: 140, mass: 0.7}});
  const rise = interpolate(sp, [0, 1], [0.55, 0]);
  const blur = interpolate(f, [0, 6], [10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{clipPath: 'inset(-40% -25% -4% -25%)', lineHeight: 1, paddingBottom: size * 0.04, ...style}}>
      <div
        style={{
          fontFamily: F.number,
          fontWeight: 800,
          fontSize: size,
          color,
          letterSpacing: -size * 0.03,
          transform: `translateY(${rise * size}px) scale(${interpolate(sp, [0, 1], [0.85, 1])})`,
          transformOrigin: '50% 100%',
          opacity: f < 0 ? 0 : interpolate(f, [0, 4], [0, 1], {extrapolateRight: 'clamp'}),
          filter: `blur(${blur}px)`,
          textShadow: `0 0 ${size * 0.25}px ${rgba(color, 0.35)}`,
        }}
      >
        {value}
      </div>
    </div>
  );
};
