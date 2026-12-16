import React from 'react';
import {Easing, interpolate, useVideoConfig} from 'remotion';
import {COLORS, FONTS} from '../config/colors';

/**
 * Luxury gold type: masked reveal (wipes up from a baseline mask), metallic gradient,
 * one slow shimmer sweep, soft gold bloom. Used for ТУ, ТӘУЕЛСІЗДІК, ҚАЗАҚСТАНЫМ!, 35 …
 */
export const GoldTitle: React.FC<{
  text: string;
  size: number;
  t: number; // frames since start
  delay?: number;
  revealDur?: number; // seconds
  font?: 'sans' | 'serif';
  weight?: number;
  tracking?: number; // em
  bloom?: number; // 0..1
  shimmerAt?: number; // seconds after start of reveal
  lineHeight?: number;
}> = ({text, size, t, delay = 0, revealDur = 0.7, font = 'sans', weight, tracking = 0.06, bloom = 0.5, shimmerAt = 0.45, lineHeight = 1.12}) => {
  const {fps} = useVideoConfig();
  const local = t - delay;
  const r = interpolate(local, [0, revealDur * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.7, 0.2, 1)});
  const s = interpolate(local, [shimmerAt * fps, (shimmerAt + 1.3) * fps], [-30, 130], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const glow = bloom * interpolate(local, [0, revealDur * fps, (revealDur + 1.2) * fps], [0, 1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        display: 'inline-block',
        position: 'relative',
        clipPath: `inset(${(1 - r) * 100}% -10% -15% -10%)`,
        transform: `translateY(${(1 - r) * size * 0.35}px)`,
        opacity: interpolate(r, [0, 0.25], [0, 1]),
        filter: `drop-shadow(0 0 ${size * 0.18 * glow}px rgba(214,181,122,${0.55 * glow})) drop-shadow(0 4px 18px rgba(4,10,22,0.7))`,
      }}
    >
      <span
        style={{
          fontFamily: FONTS[font],
          fontWeight: weight ?? (font === 'sans' ? 800 : 700),
          fontSize: size,
          lineHeight,
          letterSpacing: `${tracking}em`,
          whiteSpace: 'pre',
          fontVariantNumeric: 'lining-nums',
          backgroundImage: `linear-gradient(100deg, rgba(255,255,255,0) ${s - 12}%, rgba(255,248,225,0.95) ${s}%, rgba(255,255,255,0) ${s + 12}%), linear-gradient(100deg, ${COLORS.goldDeep} 0%, ${COLORS.gold} 22%, ${COLORS.goldLight} 40%, ${COLORS.gold} 55%, ${COLORS.goldDeep} 100%)`,
          backgroundBlendMode: 'screen',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        {text}
      </span>
    </div>
  );
};
