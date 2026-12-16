import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {SceneBase, SceneProps} from '../components/SceneBase';
import {LightLeak} from '../components/FilmGrain';
import {sec} from '../config/timeline';

const Leak: React.FC = () => {
  const f = useCurrentFrame();
  return <LightLeak progress={interpolate(f, [0, sec(1.6)], [0, 1], {extrapolateRight: 'clamp'})} strength={0.16} />;
};

/** 04 — THE FLAG REVEAL: detail of the sun & eagle in 60fps slow motion, zooming out to the full scene. "БІР ТУ" */
export const FlagReveal: React.FC<SceneProps> = (p) => (
  <SceneBase {...p} id="FlagReveal">
    {p.layer === 'video' ? (
      <Sequence from={sec(10.45)} durationInFrames={sec(1.6)} name="light leak">
        <AbsoluteFill>
          <Leak />
        </AbsoluteFill>
      </Sequence>
    ) : null}
  </SceneBase>
);
