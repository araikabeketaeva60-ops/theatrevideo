import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {BACKSTAGE_DISSOLVE, BACKSTAGE_SHOTS, BACKSTAGE_TEXT, TEXT_LINES} from '../config/timeline';
import {DissolveSeries} from './DissolveSeries';
import {LightLeaks} from '../components/LightSweep';
import {CinematicTitle} from '../components/CinematicTitle';
import {GoldenParticles} from '../components/GoldenParticles';
import {OrnamentDivider} from '../components/KazakhOrnament';

/** SCENE 03 — anticipation: presenters, children in costume, readers, teachers, the young singer. Warm, slow, dissolves. */
export const BackstageScene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - BACKSTAGE_TEXT.from;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <DissolveSeries shots={BACKSTAGE_SHOTS} dissolve={BACKSTAGE_DISSOLVE} sceneStart={450} name="backstage" />
      <LightLeaks opacity={0.28} seed={1} />
      <GoldenParticles count={26} seed="bs" opacity={0.55} sizeRange={[2, 7]} speed={0.5} />
      <Sequence from={BACKSTAGE_TEXT.from} durationInFrames={BACKSTAGE_TEXT.dur}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,20,0) 40%, rgba(8,12,20,0.6) 62%, rgba(8,12,20,0.6) 80%, rgba(8,12,20,0) 100%)',
          opacity: interpolate(t, [0, 15, BACKSTAGE_TEXT.dur - 15, BACKSTAGE_TEXT.dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
        <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1180}}>
          <CinematicTitle text={TEXT_LINES.backstage[0]} start={0} exitAt={BACKSTAGE_TEXT.dur - 18} fontSize={96} weight={600} italic variant="ivory" stagger={2} trackingFrom={0.25} trackingTo={0.03} />
          <CinematicTitle text={TEXT_LINES.backstage[1]} start={14} exitAt={BACKSTAGE_TEXT.dur - 18} fontSize={104} weight={700} variant="gold" stagger={2} trackingFrom={0.25} trackingTo={0.03} sweepAt={60} />
          <OrnamentDivider width={640} scale={0.5} progress={interpolate(t, [30, 70, BACKSTAGE_TEXT.dur - 18, BACKSTAGE_TEXT.dur - 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} style={{marginTop: 20}} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
