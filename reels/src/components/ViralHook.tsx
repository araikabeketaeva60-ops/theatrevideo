import React from 'react';
import {AbsoluteFill, interpolate, random, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE} from '../cues';

/**
 * 0–2 s hook: punch zoom lives in TalkingHead; here — the giant red "ҚАТЕ" with a short
 * RGB-split glitch exactly when the word is spoken, plus a red flash.
 */
export const ViralHook: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.qate - 1 || frame > CUE.hookEnd + 6) return null;
  const lf = frame - CUE.qate;
  const s = spring({frame: lf, fps: FPS, config: {damping: 11, stiffness: 260, mass: 0.7}});
  const scale = interpolate(s, [0, 1], [1.9, 1]);
  const out = interpolate(frame, [CUE.hookEnd - 4, CUE.hookEnd + 4], [1, 0], clamp);
  const glitchOn = lf >= 0 && lf < 11;
  const gx = glitchOn ? (random('gx' + lf) - 0.5) * 34 : 0;
  const gy = glitchOn ? (random('gy' + lf) - 0.5) * 10 : 0;
  const split = glitchOn ? 10 + random('sp' + lf) * 14 : 0;
  const flash = interpolate(lf, [0, 2, 8], [0, 0.32, 0], clamp);

  const word = (color: string, dx: number, dy: number, extra: React.CSSProperties = {}) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `translate(${dx}px, ${dy}px)`,
        fontFamily: FONT_DISPLAY,
        fontWeight: 900,
        fontSize: 285,
        letterSpacing: 6,
        color,
        ...extra,
      }}
    >
      ҚАТЕ
    </div>
  );

  // horizontal slices that jump sideways during the glitch
  const slices = glitchOn
    ? [0, 1, 2].map((k) => {
        const top = random(`st${lf}${k}`) * 80;
        const h = 6 + random(`sh${lf}${k}`) * 14;
        const dx = (random(`sd${lf}${k}`) - 0.5) * 90;
        return {top, h, dx};
      })
    : [];

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: C.red, opacity: flash, mixBlendMode: 'overlay'}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1090,
          height: 300,
          transform: `scale(${scale}) rotate(-4deg) translate(${gx}px, ${gy}px)`,
          opacity: Math.min(1, s * 3) * out,
        }}
      >
        {glitchOn && word('rgba(0,255,255,0.75)', -split, 0, {mixBlendMode: 'screen'})}
        {glitchOn && word('rgba(255,0,60,0.85)', split, 0, {mixBlendMode: 'screen'})}
        {word(C.red, 0, 0, {
          WebkitTextStroke: '6px #fff',
          paintOrder: 'stroke fill',
          textShadow: `0 0 60px rgba(255,77,94,0.8), 0 18px 40px rgba(0,0,0,0.6)`,
        })}
        {slices.map((sl, i) => (
          <div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${sl.top}% 0 ${100 - sl.top - sl.h}% 0)`}}>
            {word(C.red, sl.dx, 0, {WebkitTextStroke: '6px #fff', paintOrder: 'stroke fill'})}
          </div>
        ))}
      </div>
      {/* strike-through bar under the word, drawn after the glitch */}
      <div
        style={{
          position: 'absolute',
          left: 170,
          width: 740,
          top: 1342,
          height: 14,
          borderRadius: 7,
          background: C.red,
          transform: `rotate(-4deg) scaleX(${interpolate(lf, [6, 14], [0, 1], clamp)})`,
          transformOrigin: 'left center',
          opacity: out,
          boxShadow: '0 0 24px rgba(255,77,94,0.9)',
        }}
      />
    </AbsoluteFill>
  );
};
