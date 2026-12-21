import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE} from '../cues';

/**
 * 00:06–00:09 — "ЖИ менің сыныбымды, тақырыбымды, уақытымды білмейді":
 * three glassmorphism 3D cards with a question mark, each springing in on its word.
 * They sit on the shoulders / chest area so the face is never covered.
 */
const CARDS = [
  {label: 'СЫНЫП', at: () => CUE.cardClass, x: 44, y: 1010, rot: 16},
  {label: 'ТАҚЫРЫП', at: () => CUE.cardTopic, x: 393, y: 1120, rot: 0},
  {label: 'УАҚЫТ', at: () => CUE.cardTime, x: 742, y: 1010, rot: -16},
];
const W = 294;
const H = 290;

export const ContextCards: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.cardClass - 2 || frame > CUE.problemOut + 4) return null;
  const out = interpolate(frame, [CUE.problemOut - 6, CUE.problemOut + 2], [1, 0], clamp);
  return (
    <AbsoluteFill style={{perspective: 1400, pointerEvents: 'none'}}>
      {CARDS.map((c, i) => {
        const lf = frame - c.at();
        if (lf < 0) return null;
        const s = spring({frame: lf, fps: FPS, config: {damping: 10, stiffness: 180, mass: 0.7}});
        const bob = Math.sin((frame + i * 20) / 14) * 8;
        const q = spring({frame: lf - 5, fps: FPS, config: {damping: 7, stiffness: 200}});
        return (
          <div
            key={c.label}
            style={{
              position: 'absolute',
              left: c.x,
              top: c.y + bob,
              width: W,
              height: H,
              transformStyle: 'preserve-3d',
              transform: `translateY(${(1 - s) * 160}px) rotateY(${c.rot + (1 - s) * 50}deg) rotateX(${(1 - s) * -40 + 6}deg) scale(${0.4 + 0.6 * s})`,
              opacity: Math.min(1, s * 2) * out,
            }}
          >
            {/* depth layer */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 40,
                background: 'rgba(16,28,48,0.55)',
                transform: 'translateZ(-26px)',
                filter: 'blur(2px)',
                boxShadow: '0 40px 70px rgba(0,0,0,0.55)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 40,
                background: 'linear-gradient(145deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.08) 55%, rgba(214,181,122,0.16) 100%)',
                backdropFilter: 'blur(22px) saturate(140%)',
                WebkitBackdropFilter: 'blur(22px) saturate(140%)',
                border: '2px solid rgba(255,255,255,0.45)',
                boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -20px 40px rgba(16,28,48,0.25), 0 0 40px rgba(214,181,122,0.25)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 900,
                  fontSize: 150,
                  lineHeight: 1,
                  color: C.gold,
                  transform: `scale(${0.6 + 0.4 * q}) rotate(${(1 - q) * -20}deg)`,
                  textShadow: '0 6px 0 #9c7a3e, 0 14px 30px rgba(0,0,0,0.45), 0 0 40px rgba(214,181,122,0.6)',
                }}
              >
                ?
              </div>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 900,
                  fontSize: c.label.length > 6 ? 40 : 46,
                  color: '#fff',
                  letterSpacing: 1.5,
                  textShadow: '0 3px 12px rgba(0,0,0,0.55)',
                }}
              >
                {c.label}
              </div>
              {/* glass reflection */}
              <div
                style={{
                  position: 'absolute',
                  top: -120,
                  left: interpolate(lf, [0, 30], [-300, 420], clamp),
                  width: 90,
                  height: 600,
                  transform: 'rotate(25deg)',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))',
                }}
              />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
