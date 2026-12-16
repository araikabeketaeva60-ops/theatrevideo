import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ANIM, COLORS, FONTS} from '../config/colors';

/**
 * Letter-by-letter cinematic reveal: each glyph rises softly out of a blur,
 * tracking widens slowly over the life of the title, selected letters catch a gold glow.
 * Not a typewriter: letters overlap in time and fade, they never "type".
 */
export const CinematicText: React.FC<{
  text: string;
  size: number;
  /** frames since the title started */
  t: number;
  /** total title frames */
  life: number;
  delay?: number; // frames
  goldGlow?: number; // 0..1
  font?: 'sans' | 'serif';
  color?: string;
}> = ({text, size, t, life, delay = 0, goldGlow = 0.6, font = 'sans', color = COLORS.white}) => {
  const {fps} = useVideoConfig();
  const letters = Array.from(text);
  const local = t - delay;
  const tracking = interpolate(local, [0, life], [ANIM.trackingFrom, ANIM.trackingTo], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  // letters that carry the gold glint: every 4th non-space glyph, offset by text length (stable, not random)
  const glintIdx = new Set(letters.map((c, i) => (c !== ' ' && (i + text.length) % 4 === 0 ? i : -1)).filter((i) => i >= 0));
  return (
    <div
      style={{
        fontFamily: FONTS[font],
        fontWeight: font === 'sans' ? 800 : 600,
        fontSize: size,
        lineHeight: 1.08,
        letterSpacing: `${tracking}em`,
        color,
        whiteSpace: 'pre',
        textShadow: '0 3px 22px rgba(4,10,22,0.65), 0 1px 3px rgba(0,0,0,0.5)',
      }}
    >
      {letters.map((c, i) => {
        const start = i * ANIM.letterStagger * fps;
        const dur = ANIM.titleFadeIn * fps;
        const a = interpolate(local, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        const glint = glintIdx.has(i)
          ? goldGlow * interpolate(local, [start + dur * 0.6, start + dur * 1.6, start + dur * 3.5], [0, 1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
          : 0;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: a,
              transform: `translateY(${(1 - a) * ANIM.riseFromPx}px)`,
              filter: `blur(${(1 - a) * 7}px)`,
              textShadow:
                glint > 0.01
                  ? `0 0 ${18 * glint}px rgba(214,181,122,${0.9 * glint}), 0 0 ${42 * glint}px rgba(214,181,122,${0.45 * glint}), 0 3px 22px rgba(4,10,22,0.65)`
                  : undefined,
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
};
