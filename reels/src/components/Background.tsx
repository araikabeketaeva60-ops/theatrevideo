import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';

/** Premium deep-navy backdrop with a slowly drifting golden glow and a fine perspective grid */
export const Background: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 30;
  const gx = 50 + 18 * Math.sin(t * 0.35);
  const gy = 30 + 10 * Math.cos(t * 0.27);
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(214,181,122,0.20) 0%, rgba(214,181,122,0) 42%),
             radial-gradient(circle at ${100 - gx}% ${80 - gy / 2}%, rgba(64,110,190,0.22) 0%, rgba(64,110,190,0) 45%),
             linear-gradient(180deg, ${C.navyLight} 0%, ${C.navy} 45%, ${C.navyDeep} 100%)`,
        }}
      />
      {/* perspective grid floor */}
      <div
        style={{
          position: 'absolute',
          left: -600,
          right: -600,
          bottom: -200,
          height: 1100,
          transform: 'perspective(900px) rotateX(68deg)',
          transformOrigin: '50% 100%',
          backgroundImage:
            'linear-gradient(rgba(214,181,122,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(214,181,122,0.16) 2px, transparent 2px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0 ${(frame * 1.2) % 90}px`,
          maskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0))',
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.9), rgba(0,0,0,0))',
        }}
      />
      {/* floating dust */}
      {Array.from({length: 18}).map((_, i) => {
        const x = (i * 137) % 1080;
        const y = (1920 - ((frame * (0.6 + (i % 5) * 0.25) + i * 211) % 2100)) | 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 4 + (i % 3) * 2,
              height: 4 + (i % 3) * 2,
              borderRadius: 10,
              background: C.gold,
              opacity: 0.18 + (i % 4) * 0.06,
              filter: 'blur(1px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Section label shown at the top of the UI scenes ("БҰРЫН", "БІР ҒАНА СӨЙЛЕМ"...) */
export const TopLabel: React.FC<{
  text: string;
  appear: number; // 0..1
  tone?: 'gold' | 'red' | 'green';
  pulse?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({text, appear, tone = 'gold', pulse = 0, size = 58, style}) => {
  const col = tone === 'gold' ? C.gold : tone === 'red' ? C.red : C.green;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        top: 236,
        transform: `translateY(${(1 - appear) * -40}px) scale(${1 + 0.08 * pulse})`,
        transformOrigin: 'left center',
        opacity: appear,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        ...style,
      }}
    >
      <div style={{width: 14, height: 14, borderRadius: 7, background: col, boxShadow: `0 0 18px ${col}`}} />
      <div
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 900,
          fontSize: size,
          letterSpacing: 1,
          color: tone === 'gold' ? C.goldLight : '#fff',
          textShadow: `0 0 30px ${col}66`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};
