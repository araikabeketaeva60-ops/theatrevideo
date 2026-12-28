import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {ALL_UP, LAND4, LANDS, T} from '../timeline';

type Cue = [file: string, frame: number, volume: number];
/** Каждый звук привязан к событию в кадре; f — кадр удара. */
const CUES: Cue[] = [
  ['impact', 0, 0.75], ['tap_soft', 1, 0.35], ['tap_soft', 6, 0.3], ['tap_soft', 11, 0.3],
  ['impact', T.rest + 3, 0.5],
  ['tap_echo', T.fear + 4, 0.75],
  ['pulse', T.timer + 2, 0.45], ['tick', T.timer + 12, 0.4], ['tick', T.timer + 27, 0.4], ['tick', T.timer + 42, 0.4], ['tick', T.timer + 57, 0.4],
  ['slide', T.pair + 3, 0.5], ['whoosh', T.pair, 0.3], ['tap', T.pair + 20, 0.4], ['chime', T.pair + 30, 0.28], ['chime_hi', T.pair + 50, 0.28],
  ['rise', T.question - 14, 0.35], ['impact', T.question, 0.4],
  ['whoosh', LAND4 - 17, 0.25], ['tap', LAND4, 0.8], ['impact', LAND4, 0.5],
  ['whoosh', LANDS[0] - 17, 0.18], ['tap', LANDS[0], 0.6],
  ['whoosh', LANDS[1] - 17, 0.18], ['tap', LANDS[1], 0.65],
  ['whoosh', LANDS[2] - 17, 0.18], ['tap', LANDS[2], 0.7], ['chime', ALL_UP, 0.3], ['chime_hi', ALL_UP + 4, 0.25],
  ['whoosh', T.method - 6, 0.2],
  ['tap_soft', T.cta + 2, 0.4], ['chime', T.cta + 10, 0.3],
];
export const SoundDesignLayer: React.FC = () => (
  <>
    <Audio src={staticFile('audio/voice.wav')} />
    {/* music.wav уже содержит ducking под голос — см. scripts/build_audio.py */}
    <Audio src={staticFile('audio/music.wav')} />
    {CUES.map(([n, f, v], i) => (
      <Sequence key={i} from={Math.max(0, f)}><Audio src={staticFile(`audio/${n}.wav`)} volume={v} /></Sequence>
    ))}
  </>
);
