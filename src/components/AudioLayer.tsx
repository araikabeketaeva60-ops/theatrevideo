import {Html5Audio, Sequence, interpolate, staticFile} from 'remotion';
import {at, captionTrack, seg} from '../timeline';
import {SPLIT_IN} from './VideoLayer';

const DUCKED = 0.13;
const OPEN = 0.24;
/** Автор сөйлегенде музыка бәсеңдейді (кіріс 5 кадр, шығыс 12 кадр) */
const musicVolume = (f: number) => {
  const speech = Math.max(...captionTrack.map((c) => interpolate(f, [c.from - 5, c.from, c.to, c.to + 12], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  return OPEN + (DUCKED - OPEN) * speech;
};

const SFX: [string, number, number][] = [
  ['impact', 0, 0.34],
  ['paper', 4, 0.12],
  ['whoosh', seg('role').from - 8, 0.13],
  ['typing', at(10.5), 0.07],
  ['click', at(13.2), 0.16],
  ['whoosh', SPLIT_IN, 0.11],
  ['click', at(18.98), 0.13],
  ['click', at(20.8), 0.13],
  ['click', at(22.54), 0.13],
  ['paper', at(28.64), 0.09],
  ['click', at(34.8), 0.13],
  ['click', at(41.34), 0.13],
];

export const AudioLayer = () => (
  <>
    <Html5Audio src={staticFile('audio/voice.wav')} />
    <Html5Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
    {SFX.map(([name, from, volume], i) => (
      <Sequence key={i} from={from} layout="none"><Html5Audio src={staticFile(`audio/${name}.wav`)} volume={volume} /></Sequence>
    ))}
  </>
);
