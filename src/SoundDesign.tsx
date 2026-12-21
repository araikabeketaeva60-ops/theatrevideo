import React from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';

/** Music level over the film: ducks under the students' real voices. */
const musicVolume = (f: number) =>
  interpolate(
    f,
    [0, 230, 240, 444, 456, 532, 540, 570, 580, 662, 672, 948, 960, 1350],
    [0.85, 0.85, 0.85, 0.85, 0.3, 0.3, 0.75, 0.75, 0.3, 0.3, 0.8, 0.8, 0.85, 0.85],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

type Cue = [file: string, at: number, vol: number];
const CUES: Cue[] = [
  // hook: clock, spotlight, flashes, impact
  ['tick', 0, 0.8], ['tock', 18, 0.6], ['tick', 36, 0.75], ['tock', 54, 0.55], ['tick', 72, 0.5],
  ['spotlight', 6, 0.75], ['whoosh', 16, 0.45], ['impact', 48, 0.95], ['whoosh', 82, 0.55],
  // story: cover opens, pages turn, push in, gold sweep
  ['paper', 118, 0.8], ['paper_short', 142, 0.7], ['paper_short', 158, 0.7], ['whoosh', 178, 0.3], ['shimmer', 206, 0.45],
  // rehearsal: paper becomes video, new pages each bar
  ['shimmer', 236, 0.35], ['paper_short', 304, 0.55], ['paper_short', 376, 0.55],
  // character: heartbeat in the slow-motion pause, light slit
  ['heartbeat', 528, 0.9], ['heartbeat', 556, 0.7], ['whoosh', 572, 0.35], ['shimmer', 596, 0.45],
  // work: a hit on each word, whip-pan whooshes between shots
  ['impact', 666, 0.42], ['impact', 738, 0.45], ['impact', 810, 0.5], ['impact', 882, 0.55],
  ['whoosh', 700, 0.4], ['whoosh', 772, 0.4], ['whoosh', 844, 0.4], ['whoosh', 916, 0.45],
  // climax
  ['shimmer', 966, 0.4], ['riser', 1080, 0.7],
  // finale: curtain, big hit on the downbeat, logo shine, ЖУЫРДА, last tick
  ['curtain', 1106, 0.95], ['impact', 1170, 1.0], ['shimmer', 1204, 0.55], ['impact', 1242, 0.5], ['tick', 1318, 0.55],
];

export const SoundDesign: React.FC = () => (
  <>
    <Audio src={staticFile('audio/score.wav')} volume={musicVolume} />
    {CUES.map(([file, at, vol], i) => (
      <Sequence key={i} from={at} durationInFrames={150}>
        <Audio src={staticFile(`audio/${file}.wav`)} volume={vol} />
      </Sequence>
    ))}
  </>
);
