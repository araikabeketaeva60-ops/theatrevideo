import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import timeline from '../timeline.json';
import {enter} from '../theme';

/** Frames each clip runs past its cut, so a following dissolve has something under it. */
export const TAIL = 10;

type Move = {from: number; to: number; origin: string; dissolve?: number};

export const Shot: React.FC<{id: string} & Move> = ({id, from, to, origin, dissolve = 0}) => {
  const s = timeline.shots.find((x) => x.id === id)!;
  const length = s.to - s.from;
  return (
    <Sequence from={s.from} durationInFrames={Math.min(length + TAIL, timeline.duration - s.from)} name={id}>
      <Moving id={id} length={length} from={from} to={to} origin={origin} dissolve={dissolve} />
    </Sequence>
  );
};

const Moving: React.FC<{id: string; length: number} & Move> = ({id, length, from, to, origin, dissolve}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, length + TAIL], [from, to]);
  return (
    <AbsoluteFill style={{opacity: dissolve ? enter(frame, 0, dissolve) : 1, overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile(`shots/${id}.mp4`)}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`, transformOrigin: origin}} />
    </AbsoluteFill>
  );
};
