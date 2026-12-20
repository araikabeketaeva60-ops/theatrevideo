import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const FONT = "'Cormorant Garamond', 'Times New Roman', serif";

const GOLD_FILL =
  'linear-gradient(180deg, #FFF6D2 0%, #F5DEAA 16%, #E2C26A 34%, #D4AF37 46%, #8E6A1A 54%, #C99B32 63%, #F2D68A 78%, #FFF0C0 88%, #B4882A 100%)';

// Stacked offsets give the letters a cast-metal edge (the "3D" depth).
const EXTRUDE = [
  '0 1px 0 #C59A33',
  '0 2px 0 #B0862A',
  '0 3px 0 #997322',
  '0 4px 0 #82601B',
  '0 5px 0 #6A4C14',
  '0 6px 1px #523A0F',
  '0 9px 14px rgba(0,0,0,0.75)',
  '0 16px 34px rgba(0,0,0,0.55)',
].join(', ');

export type TextStyle = 'rise' | 'flash' | 'small' | 'whisper';

export const GoldText: React.FC<{
  text: string;
  durationInFrames: number;
  size: number;
  y: number; // centre, percent of height
  style?: TextStyle;
  tracking?: number; // em
  sweepDelay?: number; // frames
}> = ({text, durationInFrames, size, y, style = 'rise', tracking = 0.04, sweepDelay}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = durationInFrames;
  const inLen = style === 'flash' ? 5 : style === 'small' ? 12 : 14;
  const outLen = Math.min(10, Math.floor(d / 4));

  const appear = interpolate(f, [0, inLen], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const vanish = interpolate(f, [d - outLen, d], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const opacity = appear * vanish;

  const blur = style === 'flash' ? interpolate(f, [0, 5], [14, 0], {extrapolateRight: 'clamp'}) : (1 - appear) * 10 + (1 - vanish) * 6;
  const scale =
    style === 'flash'
      ? interpolate(f, [0, 6, d], [1.25, 1.0, 1.04], {extrapolateRight: 'clamp', easing: Easing.out(Easing.exp)})
      : interpolate(f, [0, d], [1.06, 1.0], {easing: Easing.out(Easing.quad)});
  const track = tracking + interpolate(f, [0, d], [0, 0.035]);
  const lift = (1 - appear) * size * 0.25;

  // Golden light sweep crossing the letters once.
  const sd = sweepDelay ?? (style === 'flash' ? 2 : inLen);
  const sweepLen = Math.round(fps * 0.9);
  const sweepPos = interpolate(f, [sd, sd + sweepLen], [-60, 160], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const sweepOn = f >= sd && f <= sd + sweepLen ? 1 : 0;

  // Flash bloom for impact words.
  const bloom = style === 'flash' ? interpolate(f, [0, 3, 14], [1, 0.9, 0.25], {extrapolateRight: 'clamp'}) : 0.25;

  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: style === 'whisper' ? 600 : 700,
    fontSize: size,
    letterSpacing: `${track}em`,
    lineHeight: 1.08,
    whiteSpace: 'pre',
    textAlign: 'center',
    margin: 0,
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: `${y}%`,
        transform: `translateY(calc(-50% + ${lift}px)) scale(${scale})`,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        filter: `blur(${blur}px) drop-shadow(0 0 ${18 + bloom * 40}px rgba(212,175,55,${0.25 + bloom * 0.45}))`,
        padding: '0 60px',
      }}
    >
      <div style={{position: 'relative'}}>
        <div style={{position: 'absolute', inset: '-40% -12%', background: 'radial-gradient(ellipse at center, rgba(16,9,12,0.62) 0%, rgba(16,9,12,0.35) 45%, rgba(16,9,12,0) 72%)', filter: 'blur(10px)'}} />
        <div style={{...base, color: '#5A3F10', textShadow: EXTRUDE}}>{text}</div>
        <div
          style={{
            ...base,
            position: 'absolute',
            inset: 0,
            backgroundImage: GOLD_FILL,
            backgroundSize: '100% 100%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {text}
        </div>
        <div
          style={{
            ...base,
            position: 'absolute',
            inset: 0,
            opacity: sweepOn,
            backgroundImage: `linear-gradient(110deg, rgba(255,255,255,0) ${sweepPos - 14}%, rgba(255,250,225,0.95) ${sweepPos}%, rgba(255,255,255,0) ${sweepPos + 14}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            mixBlendMode: 'screen',
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
