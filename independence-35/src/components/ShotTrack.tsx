import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import type {PlacedShot, Shot} from '../config/timeline';
import {SmartVideoCrop} from './SmartVideoCrop';
import {CinematicTransition} from './CinematicTransition';
import {CinematicGrade} from './CinematicGrade';
import {GRADE_LOOK} from './grades';
import {clipVolume} from './AudioDucking';

/** A single graded shot with its entrance transition and ducked original audio. absStart = absolute film frame. */
export const ShotView: React.FC<{shot: Shot & {fx?: PlacedShot['fx']}; absStart: number; id: string; grade?: boolean}> = ({shot, absStart, id, grade = true}) => {
  const look = GRADE_LOOK[shot.grade];
  return (
    <CinematicTransition fx={shot.fx} dur={shot.dur} id={id}>
      <SmartVideoCrop shot={shot} volume={shot.vol ? clipVolume(absStart, shot.dur, shot.vol) : undefined} />
      {grade ? <CinematicGrade tint={look.tint} vignette={look.vignette} topShade={look.topShade} /> : null}
    </CinematicTransition>
  );
};

/** Hard-cut track of placed shots inside a scene. sceneStart = absolute frame of the scene. */
export const ShotTrack: React.FC<{shots: PlacedShot[]; sceneStart: number; name: string}> = ({shots, sceneStart, name}) => (
  <AbsoluteFill>
    {shots.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur} name={`${name}#${i} ${s.clip}@${s.src}s`}>
        <ShotView shot={s} absStart={sceneStart + s.from} id={`${name}-${i}`} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
