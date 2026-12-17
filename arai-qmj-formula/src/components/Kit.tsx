import React from 'react';
import {Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, rgba} from '../BrandTheme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Sound effect placed at a local frame. */
export const Sfx: React.FC<{name: string; at: number; volume?: number}> = ({name, at, volume = 1}) => (
  <Sequence from={at} layout="none">
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

export const useSpring = (delay = 0, config = {damping: 16, stiffness: 150, mass: 0.8}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config});
};

/** Text that rises out of a mask with a short blur — kinetic typography building block. */
export const Reveal: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({
  delay = 0,
  children,
  style,
  from = 60,
}) => {
  const f = useCurrentFrame() - delay;
  const sp = useSpring(delay);
  return (
    <div style={{clipPath: 'inset(-60% -15% 0 -15%)', paddingBottom: 6, ...style}}>
      <div
        style={{
          transform: `translateY(${(1 - sp) * from}px)`,
          opacity: interpolate(f, [0, 5], [0, 1], clamp),
          filter: `blur(${interpolate(f, [0, 7], [8, 0], clamp)}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Golden light sweep passing over the glyphs of its children (masked bright copy). */
export const LightSweep: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 22, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [-0.3, 1.3], clamp);
  const active = f >= at && f <= at + dur;
  const mask = `linear-gradient(105deg, transparent ${p * 100 - 14}%, black ${p * 100}%, transparent ${p * 100 + 14}%)`;
  return (
    <div style={{position: 'relative', display: 'inline-block'}}>
      {children}
      {active ? (
        <div aria-hidden style={{position: 'absolute', inset: 0, pointerEvents: 'none', filter: 'brightness(1.9) saturate(0.6)', WebkitMaskImage: mask, maskImage: mask}}>
          {children}
        </div>
      ) : null}
    </div>
  );
};

/** Scene entry: blur + fade + slight push (cinematic). */
export const SceneIn: React.FC<{children: React.ReactNode; dur: number; inFrames?: number; outFrames?: number}> = ({
  children,
  dur,
  inFrames = 6,
  outFrames = 4,
}) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, inFrames], [0, 1], clamp);
  const b = interpolate(f, [dur - outFrames, dur], [1, 0], clamp);
  const blur = (1 - a) * 12 + (1 - b) * 8;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(a, 0.25 + 0.75 * b) ** 0.6, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, transform: `scale(${1.04 - 0.04 * a + 0.03 * (1 - b)})`}}>
      {children}
    </div>
  );
};

export const GlassCard: React.FC<{style?: React.CSSProperties; children: React.ReactNode; strong?: boolean}> = ({style, children, strong}) => (
  <div
    style={{
      position: 'absolute',
      borderRadius: 24,
      background: `linear-gradient(150deg, ${rgba(C.ivory, strong ? 0.14 : 0.1)}, ${rgba(C.ivory, 0.03)})`,
      border: `1.5px solid ${rgba(C.gold, strong ? 0.75 : 0.38)}`,
      boxShadow: `0 24px 60px ${rgba('#000000', 0.35)}${strong ? `, 0 0 30px ${rgba(C.gold, 0.22)}` : ''}`,
      backdropFilter: 'blur(14px)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const T: React.FC<{size: number; weight?: 600 | 700 | 800; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({
  size,
  weight = 700,
  color = C.ivory,
  style,
  children,
}) => (
  <div style={{fontFamily: weight === 600 ? F.sub : F.title, fontWeight: weight, fontSize: size, color, lineHeight: 1.08, letterSpacing: size > 60 ? -0.5 : 0.5, ...style}}>
    {children}
  </div>
);
