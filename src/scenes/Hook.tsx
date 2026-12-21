import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {Clip} from '../fx/Clip';
import {FilmBurn, Haze, Particles, Spotlight, Vignette} from '../fx/Atmosphere';
import {GoldText} from '../fx/GoldText';
import {content} from '../content';
import {C} from '../timeline';

/** 00:00–00:03 — dark, ticking clock, spotlight, flash cuts, gold title. */
const FLASHES = [
  {id: '0627', from: 33.2, at: 20},
  {id: '0641', from: 30.6, at: 27},
  {id: '0634', from: 6.4, at: 34},
  {id: '0629', from: 10.4, at: 41},
];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const spot = interpolate(f, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bgO = interpolate(f, [48, 62], [0, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const out = interpolate(f, [84, 96], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const textPush = interpolate(f, [80, 96], [1, 1.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: C.black}}>
      {/* background group shot under the light once the title lands */}
      <Sequence from={48}>
        <AbsoluteFill style={{opacity: bgO * out}}>
          <Clip id="0628" from={0.2} zoom={[1.15, 1.22]} blur={3} brightness={0.6} />
        </AbsoluteFill>
      </Sequence>

      {/* flash cuts */}
      {FLASHES.map((c, i) => (
        <Sequence key={i} from={c.at} durationInFrames={7}>
          <AbsoluteFill style={{opacity: 0.95}}>
            <Clip id={c.id} from={c.from} zoom={[1.18, 1.1]} brightness={0.9} />
          </AbsoluteFill>
        </Sequence>
      ))}
      <FilmBurn at={20} dur={6} seed="h1" />
      <FilmBurn at={48} dur={10} seed="h2" />

      <AbsoluteFill style={{opacity: spot * out}}>
        <Spotlight intensity={0.9} />
        <Haze opacity={0.6} />
      </AbsoluteFill>
      <Particles count={40} seed="hook" opacity={spot * 0.9} />
      <Vignette strength={0.9} />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: 140,
          opacity: out,
          transform: `scale(${textPush})`,
          filter: `blur(${(textPush - 1) * 30}px)`,
        }}
      >
        <GoldText text={content.hook[0]} size={92} start={48} dur={16} reveal="light" depth={6} style={{width: 920}} />
        <div style={{height: 26}} />
        <GoldText text={content.hook[1]} size={118} start={58} dur={16} reveal="light" depth={8} weight={700} style={{width: 960}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
