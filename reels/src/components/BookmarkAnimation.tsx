import React from 'react';
import {AbsoluteFill, interpolate, random, spring} from 'remotion';
import {C, FONT_DISPLAY, FPS, clamp} from '../theme';
import {CUE} from '../cues';
import {Pointer} from './Pointer';

export const BOOKMARK = {cx: 245, cy: 1190, w: 190, h: 240};

/** Bookmark glyph: outline first, then filled with gold from bottom to top */
export const BookmarkGlyph: React.FC<{fill: number; size?: number; stroke?: number}> = ({fill, size = 1, stroke = 9}) => (
  <svg width={BOOKMARK.w * size} height={BOOKMARK.h * size} viewBox="0 0 100 126" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="bmGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FFF1CF" />
        <stop offset="0.45" stopColor={C.gold} />
        <stop offset="1" stopColor="#9C7A3E" />
      </linearGradient>
      <clipPath id="bmClip">
        <path d="M14 6 H86 a8 8 0 0 1 8 8 V118 L50 92 L6 118 V14 a8 8 0 0 1 8 -8 Z" />
      </clipPath>
    </defs>
    <path d="M14 6 H86 a8 8 0 0 1 8 8 V118 L50 92 L6 118 V14 a8 8 0 0 1 8 -8 Z" fill="rgba(16,28,48,0.35)" />
    <g clipPath="url(#bmClip)">
      <rect x="0" y={126 - 126 * fill} width="100" height="126" fill="url(#bmGold)" />
      {/* glossy highlight */}
      <path d="M14 6 H40 L18 118 H6 V14 a8 8 0 0 1 8 -8Z" fill="rgba(255,255,255,0.25)" opacity={fill} />
    </g>
    <path
      d="M14 6 H86 a8 8 0 0 1 8 8 V118 L50 92 L6 118 V14 a8 8 0 0 1 8 -8 Z"
      fill="none"
      stroke={fill > 0.95 ? '#FFF6E0' : C.gold}
      strokeWidth={stroke}
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * CTA: a 3D bookmark rises from the bottom as an outline, a virtual cursor clicks it exactly on
 * "сақтап", it fills with gold, gold particles burst, it springs bigger and back, and
 * "САҚТАП АЛЫҢЫЗ" lands. On CUE.final it travels up into the final card.
 */
export const BookmarkAnimation: React.FC<{frame: number}> = ({frame}) => {
  if (frame < CUE.bookmarkRise - 1) return null;
  const lf = frame - CUE.bookmarkRise;
  const rise = spring({frame: lf, fps: FPS, config: {damping: 13, stiffness: 110, mass: 0.9}});
  const sv = frame - CUE.save;
  const fill = interpolate(sv, [0, 7], [0, 1], clamp);
  const bounce = sv >= 0 ? spring({frame: sv, fps: FPS, config: {damping: 6, stiffness: 260, mass: 0.6}}) : 0;
  const bounceScale = sv >= 0 ? 1 + 0.3 * Math.sin(Math.min(1, sv / 9) * Math.PI) * (1 - Math.min(1, sv / 20)) : 1;
  const wobble = Math.sin(frame / 9) * 14;

  // final: move up and shrink into the end card
  const fin = spring({frame: frame - CUE.final, fps: FPS, config: {damping: 16, stiffness: 110}});
  const finY = frame >= CUE.final ? interpolate(fin, [0, 1], [0, 470 - BOOKMARK.cy]) : 0;
  const finX = frame >= CUE.final ? interpolate(fin, [0, 1], [0, 540 - BOOKMARK.cx]) : 0;
  const finS = frame >= CUE.final ? interpolate(fin, [0, 1], [1, 0.62]) : 1;

  const y = interpolate(rise, [0, 1], [1100, 0]) + finY;

  // pointer
  const pIn = CUE.pointerIn;
  const pt = interpolate(frame, [pIn, CUE.save - 1], [0, 1], {...clamp, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const px = interpolate(pt, [0, 1], [760, BOOKMARK.cx + 10]);
  const py = interpolate(pt, [0, 1], [1560, BOOKMARK.cy + 20]);
  const pOp = interpolate(frame, [pIn, pIn + 5, CUE.save + 10, CUE.save + 18], [0, 1, 1, 0], clamp);
  const click = interpolate(sv, [0, 12], [0, 1], clamp);

  const text = spring({frame: sv - 1, fps: FPS, config: {damping: 10, stiffness: 180}});
  const textOut = interpolate(frame, [CUE.final - 2, CUE.final + 6], [1, 0], clamp);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* soft glow behind */}
      <div
        style={{
          position: 'absolute',
          left: BOOKMARK.cx - 260 + finX,
          top: BOOKMARK.cy - 260 + y,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(214,181,122,${0.15 + 0.4 * fill}) 0%, rgba(214,181,122,0) 65%)`,
          transform: `scale(${finS})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: BOOKMARK.cx - BOOKMARK.w / 2 + finX,
          top: BOOKMARK.cy - BOOKMARK.h / 2 + y,
          width: BOOKMARK.w,
          height: BOOKMARK.h,
          perspective: 900,
          transform: `scale(${bounceScale * finS})`,
        }}
      >
        <div style={{transformStyle: 'preserve-3d', transform: `rotateY(${wobble + (1 - rise) * 70}deg) rotateX(8deg)`}}>
          {/* extruded depth */}
          {[10, 7, 4].map((z) => (
            <div key={z} style={{position: 'absolute', inset: 0, transform: `translateZ(-${z * 2}px)`, opacity: 0.5}}>
              <BookmarkGlyph fill={fill} />
            </div>
          ))}
          <div style={{position: 'relative', filter: `drop-shadow(0 22px 30px rgba(0,0,0,0.55)) drop-shadow(0 0 ${30 * fill}px rgba(240,217,168,0.9))`}}>
            <BookmarkGlyph fill={fill} />
          </div>
        </div>
      </div>

      {/* ring wave */}
      {sv >= 0 && sv < 22 && (
        <div
          style={{
            position: 'absolute',
            left: BOOKMARK.cx - 150,
            top: BOOKMARK.cy - 150 + y,
            width: 300,
            height: 300,
            borderRadius: '50%',
            border: `6px solid ${C.goldLight}`,
            transform: `scale(${0.6 + sv / 9})`,
            opacity: 1 - sv / 22,
          }}
        />
      )}

      {/* gold particles */}
      {sv >= 0 &&
        sv < 40 &&
        Array.from({length: 34}).map((_, i) => {
          const a = random('pa' + i) * Math.PI * 2;
          const v = 9 + random('pv' + i) * 16;
          const t = sv;
          const x = Math.cos(a) * v * t;
          const yy = Math.sin(a) * v * t + 0.55 * t * t;
          const size = 6 + random('ps' + i) * 12;
          const star = i % 4 === 0;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: BOOKMARK.cx + x,
                top: BOOKMARK.cy + yy + y,
                width: size,
                height: size,
                borderRadius: star ? 2 : '50%',
                transform: star ? `rotate(${45 + t * 12}deg)` : undefined,
                background: i % 3 === 0 ? '#FFF6E0' : C.gold,
                boxShadow: `0 0 12px ${C.goldLight}`,
                opacity: interpolate(t, [0, 28, 40], [1, 0.8, 0], clamp),
              }}
            />
          );
        })}

      <Pointer x={px} y={py} opacity={pOp} click={click} />

      {/* САҚТАП АЛЫҢЫЗ */}
      {sv >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1378,
            textAlign: 'center',
            fontFamily: FONT_DISPLAY,
            fontWeight: 900,
            fontSize: 88,
            letterSpacing: 1,
            color: C.goldLight,
            transform: `scale(${0.5 + 0.5 * text}) translateY(${(1 - text) * 40}px)`,
            opacity: Math.min(1, text * 2) * textOut,
            textShadow: '0 0 40px rgba(214,181,122,0.75), 0 8px 24px rgba(0,0,0,0.7)',
            WebkitTextStroke: '2px rgba(16,28,48,0.5)',
            paintOrder: 'stroke fill',
          }}
        >
          САҚТАП АЛЫҢЫЗ
        </div>
      )}
    </AbsoluteFill>
  );
};
