import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {CHUNKS} from '../timeline';
import {C, FONT_BODY, goldText} from '../theme';

// Instagram интерфейсіне түспейтін қауіпсіз аймақ: y ≈ 1395–1535, x 90–950
const TOP = 1395;
const HIDE_FROM = 47.0; // CTA соңында үлкен мәтін шығады

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t >= HIDE_FROM) return null;
  const chunk = CHUNKS.find((c) => t >= c.words[0].t - 0.02 && t < c.end);
  if (!chunk) return null;
  const start = chunk.words[0].t;
  const outP = interpolate(t, [chunk.end - 0.08, chunk.end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 130,
        top: TOP,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignContent: 'flex-start',
        columnGap: 18,
        rowGap: 4,
        opacity: outP,
      }}
    >
      {chunk.words.map((w, i) => {
        const lf = frame - Math.round(w.t * fps);
        const visible = lf >= -1;
        const sp = spring({frame: lf + 1, fps, config: {damping: 14, stiffness: 180, mass: 0.6}});
        const blur = interpolate(lf, [-1, 5], [10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const under = interpolate(lf, [2, 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        const firstOfChunk = Math.round(start * fps) === Math.round(w.t * fps);
        return (
          <span
            key={i}
            style={{
              position: 'relative',
              display: 'inline-block',
              fontFamily: FONT_BODY,
              fontWeight: 800,
              fontSize: 58,
              lineHeight: 1.12,
              letterSpacing: -0.5,
              color: C.cream,
              opacity: visible ? Math.min(1, sp * 1.4) : 0,
              transform: `translateY(${(1 - sp) * (firstOfChunk ? 26 : 18)}px) scale(${0.86 + 0.14 * sp})`,
              filter: `blur(${blur}px) drop-shadow(0 3px 10px rgba(5,10,20,0.85)) drop-shadow(0 0 2px rgba(5,10,20,0.9))`,
            }}
          >
            {w.key ? <span style={goldText}>{w.w}</span> : w.w}
            {w.key ? (
              <span
                style={{
                  position: 'absolute',
                  left: 2,
                  bottom: -4,
                  height: 6,
                  borderRadius: 3,
                  width: `${under * 100}%`,
                  background: `linear-gradient(90deg, ${C.gold}, ${C.goldLight})`,
                  boxShadow: '0 0 12px rgba(214,181,122,0.7)',
                }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
};
