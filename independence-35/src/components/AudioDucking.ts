import {interpolate} from 'remotion';
import {CLIP_DUCK_UNDER_VO, MUSIC, SPEECH_WINDOW, VOICEOVER} from '../config/timeline';

type Window = {from: number; to: number};

/** Smooth 0..1 “presence” of any window at an absolute frame (ramped edges). */
export const windowPresence = (frame: number, windows: Window[], ramp: number) => {
  let p = 0;
  for (const w of windows) {
    const v = interpolate(frame, [w.from - ramp, w.from, w.to, w.to + ramp], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    p = Math.max(p, v);
  }
  return p;
};

const VO_WINDOWS: Window[] = VOICEOVER.map((v) => ({from: v.speechFrom - 4, to: v.speechTo + 4}));

/** Music level with side-chain style ducking under narration and under the preserved original speech. */
export const musicVolumeAt = (frame: number) => {
  const vo = windowPresence(frame, VO_WINDOWS, MUSIC.rampFrames);
  const sp = windowPresence(frame, [SPEECH_WINDOW], MUSIC.rampFrames);
  const duck = Math.min(1 - vo * (1 - MUSIC.duckUnderVo), 1 - sp * (1 - MUSIC.duckUnderSpeech));
  return MUSIC.volume * duck;
};

/** Original clip audio: per-shot level, 4-frame fades, ducked under narration. */
export const clipVolume = (absStart: number, dur: number, level: number) => (f: number) => {
  const fade = interpolate(f, [0, 4, dur - 4, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const vo = windowPresence(absStart + f, VO_WINDOWS, 8);
  return Math.max(0, Math.min(1, level * fade * (1 - vo * (1 - CLIP_DUCK_UNDER_VO))));
};
