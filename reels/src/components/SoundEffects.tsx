import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {TOTAL_FRAMES, WORDS, f} from '../theme';
import {CUE} from '../cues';

type Sfx = {src: string; at: number; vol: number; dur?: number};

/** Every sound effect, hard-synced to the cue sheet (which is derived from the words). */
export const SFX_LIST = (): Sfx[] => [
  // HOOK
  {src: 'bass_impact', at: 0, vol: 0.75},
  {src: 'glitch', at: CUE.qate, vol: 0.45},
  {src: 'bass_impact', at: CUE.qate, vol: 0.35},
  // BEFORE
  {src: 'whoosh_short', at: CUE.beforeIn - 3, vol: 0.35},
  {src: 'typing', at: CUE.type1, vol: 0.55, dur: CUE.type1End - CUE.type1 + 2},
  {src: 'mouse_click', at: CUE.send1 - 1, vol: 0.5},
  {src: 'send', at: CUE.send1, vol: 0.4},
  {src: 'error', at: CUE.redX, vol: 0.5},
  // PROBLEM
  {src: 'whoosh_short', at: CUE.beforeOut - 2, vol: 0.3},
  {src: 'pop1', at: CUE.cardClass, vol: 0.5},
  {src: 'pop2', at: CUE.cardTopic, vol: 0.5},
  {src: 'pop3', at: CUE.cardTime, vol: 0.5},
  // HACK
  {src: 'whoosh_short', at: CUE.hackIn - 3, vol: 0.35},
  {src: 'key', at: CUE.newline, vol: 0.5},
  {src: 'typing', at: CUE.type2, vol: 0.55, dur: CUE.type2End - CUE.type2 + 2},
  {src: 'shine', at: CUE.type2End + 1, vol: 0.4},
  {src: 'mouse_click', at: CUE.send2 - 1, vol: 0.5},
  {src: 'whoosh', at: CUE.send2, vol: 0.45},
  {src: 'magic_chime', at: CUE.send2 + 2, vol: 0.45},
  // QUESTIONS
  {src: 'flip', at: CUE.q1, vol: 0.4},
  {src: 'pop1', at: CUE.q1 + 1, vol: 0.45},
  {src: 'flip', at: CUE.q2, vol: 0.4},
  {src: 'pop2', at: CUE.q2 + 1, vol: 0.45},
  {src: 'flip', at: CUE.q3, vol: 0.4},
  {src: 'pop3', at: CUE.q3 + 1, vol: 0.45},
  {src: 'whoosh_short', at: CUE.merge, vol: 0.35},
  {src: 'typing', at: CUE.ans1, vol: 0.35, dur: 8},
  {src: 'check', at: CUE.ans1 + 9, vol: 0.45},
  {src: 'typing', at: CUE.ans2, vol: 0.35, dur: 7},
  {src: 'check', at: CUE.ans2 + 9, vol: 0.45},
  {src: 'typing', at: CUE.ans3, vol: 0.35, dur: 7},
  {src: 'check', at: CUE.ans3 + 9, vol: 0.45},
  // RESULT
  {src: 'whoosh', at: CUE.paper, vol: 0.35},
  {src: 'success', at: CUE.paperDone, vol: 0.5},
  {src: 'whoosh_short', at: CUE.compare, vol: 0.3},
  {src: 'shine', at: CUE.compare + 14, vol: 0.35},
  {src: 'whoosh_short', at: CUE.resultOut - 2, vol: 0.3},
  // CTA — save
  {src: 'whoosh_short', at: CUE.bookmarkRise, vol: 0.4},
  {src: 'tactile_click', at: CUE.save, vol: 0.55},
  {src: 'ding', at: CUE.save + 2, vol: 0.4},
  {src: 'sparkle', at: CUE.save + 3, vol: 0.35},
  // FINAL
  {src: 'whoosh_short', at: CUE.final, vol: 0.25},
  {src: 'shine', at: CUE.final + 16, vol: 0.3},
];

/* --------- music with automatic ducking under the voice --------- */
const SPEECH: [number, number][] = WORDS.map((w) => [f(w.s), f(w.e)]);
const MUSIC_UP = 0.3;
const MUSIC_DUCK = 0.085;
const duckCurve: number[] = (() => {
  const raw = Array.from({length: TOTAL_FRAMES}, (_, fr) => (SPEECH.some(([a, b]) => fr >= a - 4 && fr <= b + 6) ? MUSIC_DUCK : MUSIC_UP));
  // smooth (attack/release ~ 6 frames)
  const out: number[] = [];
  let v = MUSIC_DUCK;
  for (const r of raw) {
    v += (r - v) * (r < v ? 0.45 : 0.15);
    out.push(v);
  }
  return out;
})();

export const musicVolume = (fr: number) => {
  const base = duckCurve[Math.min(duckCurve.length - 1, Math.max(0, fr))];
  const fadeOut = interpolate(fr, [TOTAL_FRAMES - 24, TOTAL_FRAMES - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // little lift on the final card
  const lift = fr >= CUE.final ? 1.25 : 1;
  return base * fadeOut * lift;
};

export const SoundEffects: React.FC = () => (
  <>
    {/* main voice: the speaker's own, cleaned voice */}
    <Audio src={staticFile('media/voice.wav')} volume={1} />
    <Audio src={staticFile('media/music.wav')} volume={musicVolume} />
    {SFX_LIST().map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at)} durationInFrames={s.dur ?? 90} layout="none">
        <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.vol} />
      </Sequence>
    ))}
  </>
);
