import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, GOLD_GRADIENT} from '../config/theme';

type Props = {
  text: string;
  /** frame (local) at which the reveal starts */
  start?: number;
  /** frame (local) at which the exit starts; undefined = stays */
  exitAt?: number;
  fontSize: number;
  font?: 'serif' | 'sans';
  weight?: number;
  variant?: 'gold' | 'ivory';
  /** frames between letters */
  stagger?: number;
  /** letter-spacing animation, em */
  trackingFrom?: number;
  trackingTo?: number;
  italic?: boolean;
  uppercase?: boolean;
  style?: React.CSSProperties;
  sweepAt?: number;
};

/** Movie-title typography: per-letter blur/rise reveal, slow tracking-in, optional gold face + sweep, soft exit. */
export const CinematicTitle: React.FC<Props> = ({
  text, start = 0, exitAt, fontSize, font = 'serif', weight = 600, variant = 'ivory', stagger = 2,
  trackingFrom = 0.32, trackingTo = 0.06, italic = false, uppercase = false, style, sweepAt,
}) => {
  const frame = useCurrentFrame() - start;
  const chars = Array.from(text);
  const reveal = 22;
  const total = chars.length * stagger + reveal;
  const tracking = interpolate(frame, [0, total + 50], [trackingFrom, trackingTo], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const exit = exitAt === undefined ? 0 : interpolate(frame + start, [exitAt, exitAt + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sweep = sweepAt === undefined ? -1 : interpolate(frame + start, [sweepAt, sweepAt + 40], [-0.15, 1.15], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const face: React.CSSProperties =
    variant === 'gold'
      ? {backgroundImage: GOLD_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}
      : {color: COLORS.ivory};
  return (
    <div
      style={{
        fontFamily: font === 'serif' ? FONTS.serif : FONTS.sans,
        fontSize,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        textTransform: uppercase ? 'uppercase' : 'none',
        letterSpacing: `${tracking}em`,
        textAlign: 'center',
        lineHeight: 1.12,
        opacity: 1 - exit,
        filter: `blur(${exit * 10}px) drop-shadow(0 4px 18px rgba(0,0,0,0.75))${variant === 'gold' ? ' drop-shadow(0 0 14px rgba(212,175,55,0.35))' : ''}`,
        transform: `translateY(${-exit * 20}px)`,
        position: 'relative',
        ...style,
      }}
    >
      {chars.map((c, i) => {
        const p = interpolate(frame - i * stagger, [0, reveal], [0, 1], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
        });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              opacity: p,
              transform: `translateY(${(1 - p) * fontSize * 0.25}px) scale(${1 + (1 - p) * 0.15})`,
              filter: `blur(${(1 - p) * 14}px)`,
              ...face,
            }}
          >
            {c}
          </span>
        );
      })}
      {sweep > -0.2 && sweep < 1.2 ? (
        <div
          aria-hidden
          style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', whiteSpace: 'pre-wrap',
            backgroundImage: 'linear-gradient(110deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0) 60%)',
            backgroundSize: '260% 100%',
            backgroundPosition: `${130 - sweep * 160}% 0`,
            WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', mixBlendMode: 'screen',
          }}
        >
          {chars.map((c, i) => (
            <span key={i} style={{display: 'inline-block', whiteSpace: 'pre'}}>{c}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
