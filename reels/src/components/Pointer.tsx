import React from 'react';

/** macOS-style mouse pointer with a click ripple */
export const Pointer: React.FC<{x: number; y: number; opacity?: number; click?: number; scale?: number}> = ({
  x,
  y,
  opacity = 1,
  click = 0,
  scale = 1,
}) => {
  const ripple = click > 0 && click < 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none', zIndex: 50}}>
      {ripple && (
        <div
          style={{
            position: 'absolute',
            left: -50 * (0.4 + click),
            top: -50 * (0.4 + click),
            width: 100 * (0.4 + click),
            height: 100 * (0.4 + click),
            borderRadius: '50%',
            border: '4px solid rgba(214,181,122,0.9)',
            opacity: 1 - click,
          }}
        />
      )}
      <svg
        width={58}
        height={58}
        viewBox="0 0 24 24"
        style={{transform: `scale(${scale * (1 - 0.15 * Math.sin(Math.PI * Math.min(1, click * 2)))})`, transformOrigin: '0 0', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'}}
      >
        <path d="M3 2l7.5 19 2.4-7.6L20.5 11z" fill="#fff" stroke="#000" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
