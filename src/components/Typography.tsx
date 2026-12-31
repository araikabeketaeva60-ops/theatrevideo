import React from 'react';
import {useCurrentFrame} from 'remotion';
import {SERIF, color, enter} from '../theme';

/** "*word*" marks the single gold accent. */
export const Accent: React.FC<{children: string}> = ({children}) => (
  <>
    {children.split('*').map((part, i) =>
      i % 2 ? (
        <span key={i} style={{color: color.gold}}>{part}</span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      ),
    )}
  </>
);

/** Editorial serif lines, each rising out of its own soft-edged mask. */
export const MaskLines: React.FC<{
  lines: string[];
  size?: number;
  start?: number;
  stagger?: number;
  family?: string;
  mode?: 'mask' | 'fade';
}> = ({lines, size = 84, start = 0, stagger = 4, family = SERIF, mode = 'mask'}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{fontFamily: family, fontWeight: 500, fontSize: size, lineHeight: 1.22, color: color.ivory}}>
      {lines.map((line, i) => {
        const p = enter(frame, start + i * stagger, 13);
        return (
          <div key={line} style={{overflow: mode === 'mask' ? 'hidden' : 'visible', paddingBottom: '0.06em'}}>
            <div
              style={{
                whiteSpace: 'nowrap',
                opacity: p,
                transform: `translateY(${(1 - p) * (mode === 'mask' ? 105 : 22)}%)`,
                letterSpacing: `${(1 - p) * 0.03 - 0.01}em`,
                textShadow: '0 2px 28px rgba(16,20,30,.55)',
              }}
            >
              <Accent>{line}</Accent>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Text column anchored inside the Instagram-safe area. */
export const SafeBlock: React.FC<{children: React.ReactNode; opacity?: number; bottom: number; left: number}> = ({
  children,
  opacity = 1,
  bottom,
  left,
}) => <div style={{position: 'absolute', left, bottom, opacity}}>{children}</div>;
