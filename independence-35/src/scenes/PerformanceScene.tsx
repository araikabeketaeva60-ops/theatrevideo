import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DROP_LOCAL, PERFORMANCE_SHOTS} from '../config/timeline';
import {ShotTrack} from '../components/ShotTrack';
import {GoldenParticles} from '../components/GoldenParticles';
import {LightSweep} from '../components/LightSweep';

/** SCENE 04 — beat-synced montage (cuts on the 100 BPM grid from the drop), whip pans, flashes, speed ramps. */
export const PerformanceScene: React.FC = () => {
  const f = useCurrentFrame();
  // camera “punch” on every beat after the drop (taiko impacts), stronger on bar downbeats
  let punch = 0;
  if (f >= DROP_LOCAL) {
    const sinceBeat = (f - DROP_LOCAL) % 18;
    const beatIdx = Math.floor((f - DROP_LOCAL) / 18);
    punch = Math.exp(-sinceBeat / 3.5) * (beatIdx % 4 === 0 ? 0.022 : 0.01);
  }
  const breath = interpolate(f, [0, DROP_LOCAL], [0.85, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1 + punch})`, opacity: f < DROP_LOCAL ? breath : 1}}>
        <ShotTrack shots={PERFORMANCE_SHOTS} sceneStart={900} name="perf" />
      </AbsoluteFill>
      <GoldenParticles count={30} seed="perf" opacity={0.5} sizeRange={[2, 7]} speed={1.6} />
      <LightSweep start={DROP_LOCAL} duration={22} opacity={0.4} />
      <LightSweep start={DROP_LOCAL + 288} duration={22} opacity={0.3} angle={65} />
    </AbsoluteFill>
  );
};
