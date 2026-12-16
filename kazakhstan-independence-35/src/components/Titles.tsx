import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {ANIM, COLORS} from '../config/colors';
import {HEIGHT, Title, WIDTH, sec} from '../config/timeline';
import {CinematicText} from './CinematicText';
import {GoldTitle} from './GoldTitle';

const TitleBody: React.FC<{title: Title}> = ({title}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const life = (title.end - title.start) * fps;
  const intensity = title.intensity ?? 0;
  // climax titles land with a gentle spring scale (bigger each time), others just breathe
  const pop = intensity
    ? interpolate(spring({frame, fps, config: {damping: 16, stiffness: 120, mass: 0.8}}), [0, 1], [1 + 0.05 * intensity, 1])
    : interpolate(frame, [0, life], [1, 1.025]);
  const out = interpolate(frame, [life - ANIM.titleFadeOut * fps, life], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const align = title.align ?? 'center';
  const x = (title.x ?? 0.5) * WIDTH;

  const lineEls = title.lines.map((l, i) => {
    const delay = title.style === 'split' ? 0 : i * 0.22 * fps;
    const isGold = l.color === 'gold' || (title.style === 'gold' && l.color !== 'white');
    return isGold ? (
      <GoldTitle key={i} text={l.text} size={l.size} t={frame} delay={title.style === 'split' ? 0.28 * fps : delay} font={l.font} bloom={0.4 + 0.15 * intensity} tracking={0.07} />
    ) : (
      <CinematicText key={i} text={l.text} size={l.size} t={frame} life={life} delay={delay} goldGlow={0.5 + 0.15 * intensity} font={l.font} />
    );
  });

  return (
    <AbsoluteFill style={{opacity: out}}>
      <div
        style={{
          position: 'absolute',
          top: title.y * HEIGHT,
          left: align === 'center' ? x : x,
          transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) scale(${pop}) translateY(${(1 - out) * -12}px)`,
          transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
          display: 'flex',
          flexDirection: title.style === 'split' ? 'row' : 'column',
          alignItems: title.style === 'split' ? 'baseline' : align === 'center' ? 'center' : 'flex-start',
          filter: `blur(${(1 - out) * 6}px)`,
        }}
      >
        {lineEls}
        {title.style === 'gold' && title.lines.length === 1 ? (
          <div
            style={{
              marginTop: 14,
              height: 2,
              width: interpolate(frame, [0.3 * fps, 1.2 * fps], [0, 260], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}),
              background: `linear-gradient(90deg, rgba(214,181,122,0), ${COLORS.gold}, rgba(214,181,122,0))`,
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const TitleLayer: React.FC<{title: Title}> = ({title}) => (
  <Sequence from={sec(title.start)} durationInFrames={sec(title.end - title.start)} name={`Title ${title.id}`}>
    <TitleBody title={title} />
  </Sequence>
);
