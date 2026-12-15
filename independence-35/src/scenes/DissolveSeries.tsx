import React from 'react';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import type {Shot} from '../config/timeline';
import {ShotView} from '../components/ShotTrack';

/** Shots joined by smooth cross-dissolves (TransitionSeries). Length = Σdur − (n−1)·dissolve. */
export const DissolveSeries: React.FC<{shots: Shot[]; dissolve: number; sceneStart: number; name: string}> = ({shots, dissolve, sceneStart, name}) => {
  let cursor = 0;
  const starts = shots.map((s, i) => {
    const st = cursor;
    cursor += s.dur - dissolve;
    return st;
  });
  return (
    <TransitionSeries>
      {shots.flatMap((s, i) => {
        const seq = (
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.dur} name={`${name}#${i} ${s.clip}@${s.src}s`}>
            <ShotView shot={s} absStart={sceneStart + starts[i]} id={`${name}-${i}`} />
          </TransitionSeries.Sequence>
        );
        return i < shots.length - 1
          ? [seq, <TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({durationInFrames: dissolve})} />]
          : [seq];
      })}
    </TransitionSeries>
  );
};
