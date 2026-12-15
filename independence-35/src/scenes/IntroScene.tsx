import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {INTRO_SHOTS, TEXT} from '../config/timeline';
import {ShotTrack} from '../components/ShotTrack';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {LightSweep} from '../components/LightSweep';

/** SCENE 01 — black, clock & heartbeat, dark glimpses of boots, gloves, uniforms, a dancer, the flag. */
export const IntroScene: React.FC = () => {
  const f = useCurrentFrame();
  const footageOpacity = interpolate(f, [20, 40, 190, 210], [0, 0.9, 0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{opacity: footageOpacity}}>
        <ShotTrack shots={INTRO_SHOTS} sceneStart={0} name="intro" />
      </AbsoluteFill>
      {/* central scrim for the words */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 30% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 100%)'}} />
      <GoldenParticles count={34} seed="intro" opacity={interpolate(f, [10, 60], [0, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} sizeRange={[2, 8]} speed={0.6} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        {f < 112 ? (
          <CinematicTitle text={TEXT.intro1} start={28} exitAt={96} fontSize={132} weight={600} variant="gold" stagger={3} trackingFrom={0.55} trackingTo={0.1} sweepAt={62} />
        ) : (
          <div style={{padding: '0 70px'}}>
            <CinematicTitle text={TEXT.intro2} start={112} exitAt={190} fontSize={78} weight={500} italic variant="ivory" stagger={2} trackingFrom={0.3} trackingTo={0.04} />
          </div>
        )}
      </AbsoluteFill>
      <LightSweep start={58} duration={40} opacity={0.18} />
    </AbsoluteFill>
  );
};
