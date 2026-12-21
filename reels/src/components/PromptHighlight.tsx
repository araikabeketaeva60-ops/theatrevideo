import React from 'react';
import {C} from '../theme';

/**
 * Golden highlight for the "one sentence" prompt:
 *  - golden frame (border) fading in, soft golden glow
 *  - animated underline (drawn left -> right)
 *  - light sweep travelling across the text once typing is complete
 */
export const PromptHighlight: React.FC<{
  children: React.ReactNode;
  border: number; // 0..1
  underline: number; // 0..1
  sweep: number; // 0..1 (position of the light sweep), <=0 or >=1 hidden
  glow?: number; // 0..1
  style?: React.CSSProperties;
}> = ({children, border, underline, sweep, glow = border, style}) => {
  const sweepX = -30 + sweep * 160; // percent
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: '6px 14px 12px',
        margin: '6px -14px 0',
        borderRadius: 18,
        border: `3px solid rgba(214,181,122,${border})`,
        background: `rgba(214,181,122,${0.12 * border})`,
        boxShadow: `0 0 ${46 * glow}px rgba(214,181,122,${0.45 * glow}), inset 0 0 ${24 * glow}px rgba(214,181,122,${0.18 * glow})`,
        color: border > 0.2 ? C.goldLight : undefined,
        overflow: 'hidden',
        ...style,
      }}
    >
      <span style={{position: 'relative', zIndex: 2}}>{children}</span>
      {/* underline */}
      <span
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 6,
          height: 5,
          borderRadius: 3,
          background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldLight}, ${C.gold})`,
          transform: `scaleX(${underline})`,
          transformOrigin: 'left center',
          boxShadow: `0 0 14px rgba(214,181,122,0.9)`,
          zIndex: 3,
        }}
      />
      {/* light sweep */}
      {sweep > 0 && sweep < 1 && (
        <span
          style={{
            position: 'absolute',
            top: -20,
            bottom: -20,
            left: `${sweepX}%`,
            width: '28%',
            background:
              'linear-gradient(100deg, rgba(255,240,200,0) 0%, rgba(255,236,190,0.55) 45%, rgba(255,255,255,0.85) 50%, rgba(255,236,190,0.55) 55%, rgba(255,240,200,0) 100%)',
            mixBlendMode: 'screen',
            transform: 'skewX(-18deg)',
            zIndex: 4,
          }}
        />
      )}
    </span>
  );
};
