import React from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {AWARD_DISSOLVE, AWARD_SHOTS, AWARD_TEXT, TEXT_LINES} from '../config/timeline';
import {DissolveSeries} from './DissolveSeries';
import {LightLeaks} from '../components/LightSweep';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {OrnamentDivider} from '../components/KazakhOrnament';

/** SCENE 05 — the speech (original audio), certificates, proud teachers, the young generation. Soft, emotional. */
export const AwardScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - AWARD_TEXT.from;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <DissolveSeries shots={AWARD_SHOTS} dissolve={AWARD_DISSOLVE} sceneStart={1500} name="award" />
      <LightLeaks opacity={0.22} seed={3} />
      <GoldenParticles count={30} seed="aw" opacity={0.6} sizeRange={[2, 8]} speed={0.45} />
      <Sequence from={AWARD_TEXT.from} durationInFrames={AWARD_TEXT.dur}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,20,0) 38%, rgba(8,12,20,0.62) 60%, rgba(8,12,20,0.62) 80%, rgba(8,12,20,0) 100%)',
          opacity: interpolate(t, [0, 15, AWARD_TEXT.dur - 15, AWARD_TEXT.dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
        <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1150}}>
          <CinematicTitle text={TEXT_LINES.award[0]} start={0} exitAt={AWARD_TEXT.dur - 18} fontSize={96} weight={600} italic variant="ivory" stagger={2} trackingFrom={0.25} trackingTo={0.03} />
          <CinematicTitle text={TEXT_LINES.award[1]} start={16} exitAt={AWARD_TEXT.dur - 18} fontSize={100} weight={700} variant="gold" stagger={2} trackingFrom={0.22} trackingTo={0.02} sweepAt={70} />
          <OrnamentDivider width={640} scale={0.5} progress={interpolate(t, [34, 74, AWARD_TEXT.dur - 18, AWARD_TEXT.dur - 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} style={{marginTop: 20}} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
