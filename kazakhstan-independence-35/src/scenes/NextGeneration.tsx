import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {SceneBase, SceneProps} from '../components/SceneBase';
import {sec} from '../config/timeline';

/** Gentle warm light lift on the faces — exposure only, faces are never altered. */
const Lift: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, sec(1), sec(7.5), sec(8.57)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'soft-light',
        background: `radial-gradient(ellipse 60% 40% at 40% 32%, rgba(255,225,190,${0.22 * a}) 0%, rgba(0,0,0,0) 70%)`,
      }}
    />
  );
};

/** 05 — THE NEXT GENERATION: slower rhythm, long dissolves, the children and the flag. */
export const NextGeneration: React.FC<SceneProps> = (p) => (
  <SceneBase {...p} id="NextGeneration">
    {p.layer === 'video' ? (
      <Sequence from={sec(14.05)} durationInFrames={sec(8.57)} name="light lift">
        <Lift />
      </Sequence>
    ) : null}
  </SceneBase>
);
