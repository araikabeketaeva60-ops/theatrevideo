import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {SceneBase, SceneProps} from '../components/SceneBase';
import {LightLeak} from '../components/FilmGrain';
import {sec} from '../config/timeline';

const Leak: React.FC = () => {
  const f = useCurrentFrame();
  return <LightLeak progress={interpolate(f, [0, sec(2.2)], [0, 1], {extrapolateRight: 'clamp'})} strength={0.2} />;
};

/** 07 — MY KAZAKHSTAN: the real moving convoy, the flag, then the widest image of the film. */
export const MyKazakhstan: React.FC<SceneProps> = (p) => (
  <SceneBase {...p} id="MyKazakhstan" videoFilter="contrast(1.04)">
    {p.layer === 'video' ? (
      <Sequence from={sec(30.5)} durationInFrames={sec(2.2)} name="light leak">
        <AbsoluteFill>
          <Leak />
        </AbsoluteFill>
      </Sequence>
    ) : null}
  </SceneBase>
);
