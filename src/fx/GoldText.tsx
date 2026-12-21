import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C} from '../timeline';
import {serif} from '../fonts';

const GOLD_GRADIENT =
  'linear-gradient(176deg, #FFF3D1 0%, #F3DFAE 18%, #D6B57A 38%, #9C7536 52%, #E9CF95 64%, #C9A15C 80%, #7A5A2A 100%)';

/** Extrusion depth: stacked hard shadows (dark gold) give volumetric 3D letters. */
const extrude = (depth: number) => {
  const layers: string[] = [];
  for (let i = 1; i <= depth; i++) {
    const shade = Math.round(120 - i * (60 / depth));
    layers.push(`0 ${i}px 0 rgb(${shade + 20},${Math.round(shade * 0.72)},${Math.round(shade * 0.35)})`);
  }
  layers.push(`0 ${depth + 6}px 18px rgba(0,0,0,0.75)`);
  layers.push(`0 0 40px rgba(214,181,122,0.35)`);
  return layers.join(',');
};

export type Reveal = 'light' | 'rise' | 'words' | 'letters' | 'none';

type Props = {
  text: string;
  size: number;
  start: number; // frame the reveal starts (absolute within parent sequence)
  dur?: number;
  reveal?: Reveal;
  depth?: number;
  font?: string;
  weight?: number;
  letterSpacing?: number;
  italic?: boolean;
  align?: 'center' | 'left';
  style?: React.CSSProperties;
  sweep?: boolean; // shine passing across the letters after reveal
  lineHeight?: number;
};

/** Metallic gold 3D type with cinematic reveals. */
export const GoldText: React.FC<Props> = ({
  text,
  size,
  start,
  dur = 24,
  reveal = 'light',
  depth = 6,
  font = serif,
  weight = 600,
  letterSpacing = 0,
  italic = false,
  align = 'center',
  style,
  sweep = true,
  lineHeight = 1.12,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = f - start;
  if (local < 0) return null;

  const base: React.CSSProperties = {
    fontFamily: font,
    fontWeight: weight,
    fontSize: size,
    letterSpacing,
    lineHeight,
    fontStyle: italic ? 'italic' : 'normal',
    textAlign: align,
    whiteSpace: 'pre-wrap',
  };

  const shineX = interpolate(local, [dur * 0.6, dur * 0.6 + 40], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const layerStack = (content: React.ReactNode) => (
    <span style={{position: 'relative', display: 'inline-block'}}>
      {/* extrusion / shadow layer */}
      <span style={{...base, color: '#5E4220', textShadow: extrude(depth), display: 'inline-block'}}>{content}</span>
      {/* metallic face */}
      <span
        aria-hidden
        style={{
          ...base,
          position: 'absolute',
          inset: 0,
          backgroundImage: sweep
            ? `linear-gradient(105deg, rgba(255,255,255,0) ${shineX - 12}%, rgba(255,252,240,0.95) ${shineX}%, rgba(255,255,255,0) ${shineX + 12}%), ${GOLD_GRADIENT}`
            : GOLD_GRADIENT,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          display: 'inline-block',
        }}
      >
        {content}
      </span>
    </span>
  );

  if (reveal === 'light') {
    // A beam of light wipes across, unveiling the letters behind it.
    const p = interpolate(local, [0, dur], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    const edge = p * 130 - 15;
    const mask = `linear-gradient(100deg, #000 ${edge - 15}%, rgba(0,0,0,0) ${edge + 5}%)`;
    const beamO = interpolate(local, [0, 4, dur, dur + 8], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
    return (
      <div style={{position: 'relative', textAlign: align, ...style}}>
        <div style={{WebkitMaskImage: mask, maskImage: mask, filter: `blur(${(1 - p) * 4}px)`}}>{layerStack(text)}</div>
        <div
          style={{
            position: 'absolute',
            top: '-30%',
            bottom: '-30%',
            left: `${edge - 6}%`,
            width: '9%',
            opacity: beamO,
            background: 'linear-gradient(90deg, rgba(255,236,190,0), rgba(255,246,220,0.95), rgba(255,236,190,0))',
            filter: 'blur(10px)',
            mixBlendMode: 'screen',
            transform: 'skewX(-10deg)',
          }}
        />
      </div>
    );
  }

  if (reveal === 'rise') {
    const s = spring({frame: local, fps, config: {damping: 200, mass: 0.9}, durationInFrames: dur});
    return (
      <div
        style={{
          textAlign: align,
          opacity: s,
          transform: `translateY(${(1 - s) * 40}px) scale(${1.06 - s * 0.06})`,
          filter: `blur(${(1 - s) * 10}px)`,
          letterSpacing: letterSpacing + (1 - s) * 18,
          ...style,
        }}
      >
        {layerStack(text)}
      </div>
    );
  }

  if (reveal === 'words' || reveal === 'letters') {
    const units = reveal === 'words' ? text.split(' ') : Array.from(text);
    const step = dur / Math.max(1, units.length);
    return (
      <div style={{textAlign: align, ...style}}>
        {units.map((u, i) => {
          const p = interpolate(local, [i * step, i * step + step * 2.2], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          });
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${(1 - p) * 26}px)`,
                filter: `blur(${(1 - p) * 8}px)`,
                whiteSpace: 'pre',
              }}
            >
              {layerStack(u)}
              {reveal === 'words' && i < units.length - 1 ? <span style={{...base}}> </span> : null}
            </span>
          );
        })}
      </div>
    );
  }

  return <div style={{textAlign: align, ...style}}>{layerStack(text)}</div>;
};

/** Small refined caption text in warm white with soft shadow. */
export const Caption: React.FC<{
  text: string;
  start: number;
  size?: number;
  font?: string;
  italic?: boolean;
  color?: string;
  dur?: number;
  style?: React.CSSProperties;
  letterSpacing?: number;
  weight?: number;
}> = ({text, start, size = 54, font = serif, italic = false, color = C.warm, dur = 18, style, letterSpacing = 0, weight = 500}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - start, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  if (p <= 0) return null;
  return (
    <div
      style={{
        fontFamily: font,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: size,
        fontWeight: weight,
        color,
        letterSpacing,
        textAlign: 'center',
        opacity: p,
        filter: `blur(${(1 - p) * 6}px)`,
        transform: `translateY(${(1 - p) * 14}px)`,
        textShadow: '0 2px 14px rgba(0,0,0,0.85), 0 0 30px rgba(0,0,0,0.6)',
        ...style,
      }}
    >
      {text}
    </div>
  );
};
