import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {C} from '../timeline';
import {content} from '../content';
import {serif, sans} from '../fonts';

/** Paper fibre texture via SVG turbulence (static per page). */
export const PaperTexture: React.FC<{seed?: number; opacity?: number}> = ({seed = 3, opacity = 0.5}) => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity, mixBlendMode: 'multiply'}}>
    <filter id={`paper${seed}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="3" seed={seed} />
      <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.35 0" />
    </filter>
    <filter id={`paperb${seed}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="2" seed={seed + 9} />
      <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0.5 0" />
    </filter>
    <rect width="100%" height="100%" filter={`url(#paper${seed})`} />
    <rect width="100%" height="100%" filter={`url(#paperb${seed})`} />
  </svg>
);

/**
 * A script page. If real excerpts are configured in content.ts they are
 * printed; otherwise the lines are rendered as soft "ink" strokes – shown
 * out of focus, so no script text is ever invented.
 */
export const ScriptPage: React.FC<{
  w: number;
  h: number;
  seed: number;
  highlightLine?: number; // index of the line being "read" (gold marker)
  highlight?: number; // 0..1 marker progress
  excerpt?: string;
  lines?: number;
  style?: React.CSSProperties;
}> = ({w, h, seed, highlightLine = -1, highlight = 0, excerpt, lines = 22, style}) => {
  const pad = w * 0.12;
  const lh = (h - pad * 2.2) / lines;
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        background: `radial-gradient(ellipse at 40% 35%, #FBF3E6 0%, ${C.warm} 55%, #E3D2B6 100%)`,
        overflow: 'hidden',
        boxShadow: 'inset 0 0 60px rgba(120,80,40,0.35)',
        ...style,
      }}
    >
      <PaperTexture seed={seed} />
      {/* page number / header rule */}
      <div style={{position: 'absolute', left: pad, right: pad, top: pad * 0.55, height: 1.5, background: 'rgba(53,13,28,0.35)'}} />
      <div
        style={{
          position: 'absolute',
          right: pad,
          top: pad * 0.2,
          fontFamily: sans,
          fontSize: w * 0.022,
          letterSpacing: 3,
          color: 'rgba(53,13,28,0.55)',
        }}
      >
        {seed + 1}
      </div>
      {excerpt ? (
        <div
          style={{
            position: 'absolute',
            left: pad,
            right: pad,
            top: pad * 1.2,
            fontFamily: serif,
            fontSize: w * 0.06,
            lineHeight: 1.4,
            color: '#2A1414',
          }}
        >
          {excerpt}
        </div>
      ) : (
        new Array(lines).fill(0).map((_, i) => {
          const isGap = random(`g${seed}-${i}`) < 0.14;
          if (isGap) return null;
          const indent = random(`i${seed}-${i}`) < 0.3 ? w * 0.18 : 0;
          const len = 0.35 + random(`l${seed}-${i}`) * 0.6;
          const words = 3 + Math.floor(random(`w${seed}-${i}`) * 6);
          const top = pad * 1.1 + i * lh;
          const lineW = (w - pad * 2 - indent) * len;
          return (
            <div key={i} style={{position: 'absolute', left: pad + indent, top, width: lineW, height: lh * 0.24, display: 'flex', gap: lh * 0.3}}>
              {i === highlightLine && (
                <div
                  style={{
                    position: 'absolute',
                    left: -8,
                    top: -lh * 0.24,
                    height: lh * 0.72,
                    width: (lineW + 16) * highlight,
                    background: 'linear-gradient(90deg, rgba(214,181,122,0.75), rgba(240,210,140,0.6))',
                    borderRadius: 4,
                    mixBlendMode: 'multiply',
                  }}
                />
              )}
              {new Array(words).fill(0).map((__, k) => (
                <div
                  key={k}
                  style={{
                    flex: 0.5 + random(`k${seed}-${i}-${k}`),
                    height: '100%',
                    borderRadius: lh,
                    background: `rgba(42,20,20,${0.5 + random(`o${seed}-${i}-${k}`) * 0.3})`,
                  }}
                />
              ))}
            </div>
          );
        })
      )}
    </div>
  );
};

/** Script cover: bordo leather, gold border & emblem; title only if real. */
export const ScriptCover: React.FC<{w: number; h: number}> = ({w, h}) => (
  <div
    style={{
      position: 'relative',
      width: w,
      height: h,
      background: `radial-gradient(ellipse at 35% 30%, #5A1830 0%, ${C.bordo} 55%, #1C0610 100%)`,
      overflow: 'hidden',
      boxShadow: 'inset 0 0 80px rgba(0,0,0,0.6)',
    }}
  >
    <PaperTexture seed={21} opacity={0.35} />
    <div style={{position: 'absolute', inset: w * 0.05, border: `2px solid ${C.gold}`, opacity: 0.85}} />
    <div style={{position: 'absolute', inset: w * 0.065, border: `1px solid ${C.gold}`, opacity: 0.5}} />
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: h * 0.14,
        textAlign: 'center',
        fontFamily: sans,
        fontWeight: 500,
        fontSize: w * 0.04,
        letterSpacing: w * 0.012,
        color: C.gold,
      }}
    >
      {content.theatre}
    </div>
    <Img
      src={staticFile('logo.png')}
      style={{
        position: 'absolute',
        left: w * 0.27,
        top: h * 0.24,
        width: w * 0.46,
        height: w * 0.46,
        clipPath: 'circle(49% at 50% 50%)',
        filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.6))',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: h * 0.64,
        textAlign: 'center',
        fontFamily: serif,
        fontWeight: 600,
        fontSize: w * 0.1,
        letterSpacing: w * 0.02,
        backgroundImage: 'linear-gradient(176deg, #FFF3D1, #D6B57A 45%, #8A6A35 70%, #E9CF95)',
        WebkitBackgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {content.scriptWord}
    </div>
    {content.scriptTitle ? (
      <div
        style={{
          position: 'absolute',
          left: w * 0.1,
          right: w * 0.1,
          top: h * 0.76,
          textAlign: 'center',
          fontFamily: serif,
          fontStyle: 'italic',
          fontSize: w * 0.075,
          color: C.goldLight,
        }}
      >
        «{content.scriptTitle}»
      </div>
    ) : null}
    <div style={{position: 'absolute', left: w * 0.3, right: w * 0.3, top: h * 0.88, height: 1.5, background: C.gold, opacity: 0.6}} />
  </div>
);
