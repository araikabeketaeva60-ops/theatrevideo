import React from 'react';

/** Text with a golden light sweep running through the glyphs (background-clip: text). */
export const SweepText: React.FC<{children: React.ReactNode; sweep: number; style?: React.CSSProperties}> = ({children, sweep, style}) => {
  const p = -40 + sweep * 180; // %
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      {children}
      {sweep > 0 && sweep < 1 && (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            color: 'transparent',
            textShadow: 'none',
            WebkitTextStroke: '0px transparent',
            backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${p - 12}%, rgba(255,247,225,0.95) ${p}%, rgba(255,255,255,0) ${p + 12}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          {children}
        </span>
      )}
    </span>
  );
};
