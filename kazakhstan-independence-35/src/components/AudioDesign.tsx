import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {AMBIENCE, DURATION_S, FPS, MUSIC, MUSIC_LEVELS, SFX_CUES, SPEECH, sec} from '../config/timeline';
import {VO_CHUNKS, VO_FILE} from '../config/voiceover';

const db = (d: number) => Math.pow(10, d / 20);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const SFX_LENGTH: Record<string, number> = {wind: 12, rumble: 6, impact: 2.5, whoosh: 0.9, riser: 2.4, boom: 5, shimmer: 3};

/** 0..1 voice activity with 0.2 s attack and 0.45 s release, for ducking. */
export const speechActivity = (t: number) => {
  let a = 0;
  for (const s of SPEECH) {
    const v = Math.min(
      interpolate(t, [s.start - 0.35, s.start - 0.1], [0, 1], clamp),
      interpolate(t, [s.end + 0.1, s.end + 0.55], [1, 0], clamp),
    );
    a = Math.max(a, v);
  }
  return a;
};

/** Section level (dB) blended over 0.4 s at section boundaries. */
const sectionLevel = (t: number, key: 'open' | 'duck') => {
  let v = MUSIC_LEVELS[0][key];
  for (let i = 1; i < MUSIC_LEVELS.length; i++) {
    const s = MUSIC_LEVELS[i];
    v = interpolate(t, [s.from - 0.2, s.from + 0.2], [v, s[key]], clamp);
  }
  return v;
};

export const musicGainDb = (t: number, duck: boolean) => {
  const open = sectionLevel(t, 'open');
  if (!duck) return open;
  const d = sectionLevel(t, 'duck');
  return open + (d - open) * speechActivity(t);
};

export const AudioDesign: React.FC<{voice: boolean}> = ({voice}) => {
  const {m1, m2, filterOpen} = MUSIC;
  const lpMix = (t: number) => interpolate(t, [filterOpen.from, filterOpen.to], [1, 0], clamp);
  const m1Env = (t: number) =>
    interpolate(t, [m1.filmAt, m1.filmAt + 1.6], [0, 1], clamp) * interpolate(t, [m1.filmOut - m1.xfade, m1.filmOut], [1, 0], clamp);
  const m2Env = (t: number) =>
    interpolate(t, [m2.filmAt, m2.filmAt + 0.5], [0, 1], clamp) * interpolate(t, [DURATION_S - 1.3, DURATION_S - 0.05], [1, 0], clamp);

  return (
    <>
      {/* ORIGINAL USER VOICE — placed, never stretched */}
      {voice
        ? VO_CHUNKS.map((c, i) => (
            <Sequence key={`vo${i}`} from={sec(c.filmAt)} durationInFrames={sec(c.srcOut - c.srcIn)} name={`VO chunk ${i + 1}`}>
              <Audio
                src={staticFile(VO_FILE)}
                trimBefore={sec(c.srcIn)}
                volume={(f) => interpolate(f, [0, 2, sec(c.srcOut - c.srcIn) - 3, sec(c.srcOut - c.srcIn)], [0, 1, 1, 0], clamp)}
              />
            </Sequence>
          ))
        : null}

      {/* MUSIC M1: intro, low-passed copy opens into full range on the flag reveal */}
      <Sequence from={sec(m1.filmAt)} durationInFrames={sec(m1.filmOut - m1.filmAt)} name="Music M1 (full)">
        <Audio
          src={staticFile(MUSIC.file)}
          trimBefore={sec(m1.srcIn)}
          volume={(f) => {
            const t = m1.filmAt + f / FPS;
            return db(musicGainDb(t, voice)) * m1Env(t) * (1 - lpMix(t));
          }}
        />
      </Sequence>
      <Sequence from={sec(m1.filmAt)} durationInFrames={sec(filterOpen.to + 0.2 - m1.filmAt)} name="Music M1 (low-pass)">
        <Audio
          src={staticFile(MUSIC.lowpassFile)}
          trimBefore={sec(m1.srcIn)}
          volume={(f) => {
            const t = m1.filmAt + f / FPS;
            return db(musicGainDb(t, voice) + 3) * m1Env(t) * lpMix(t);
          }}
        />
      </Sequence>

      {/* MUSIC M2: breakdown → final section → natural ending */}
      <Sequence from={sec(m2.filmAt)} durationInFrames={sec(m2.filmOut - m2.filmAt)} name="Music M2">
        <Audio
          src={staticFile(MUSIC.file)}
          trimBefore={sec(m2.srcIn)}
          volume={(f) => {
            const t = m2.filmAt + f / FPS;
            return db(musicGainDb(t, voice)) * m2Env(t);
          }}
        />
      </Sequence>

      {/* SOUND DESIGN */}
      {SFX_CUES.map((c, i) => {
        const kind = c.file.replace(/^.*sfx_|\.wav$/g, '');
        const len = c.length ?? SFX_LENGTH[kind] ?? 3;
        const fo = c.fadeOut ?? 0;
        return (
          <Sequence key={`sfx${i}`} from={sec(c.at)} durationInFrames={sec(len)} name={`SFX ${c.label}`}>
            <Audio
              src={staticFile(c.file)}
              volume={(f) => db(c.gainDb) * (fo ? interpolate(f / FPS, [len - fo, len], [1, 0], clamp) : 1)}
            />
          </Sequence>
        );
      })}

      {/* LOCATION SOUND from the original clips */}
      {AMBIENCE.map((a, i) => (
        <Sequence key={`amb${i}`} from={sec(a.at)} durationInFrames={sec(a.length)} name={`Location sound ${i + 1}`}>
          <Audio
            src={staticFile(a.file)}
            trimBefore={sec(a.srcIn)}
            volume={(f) => db(a.gainDb) * interpolate(f / FPS, [0, 0.4, a.length - 0.5, a.length], [0, 1, 1, 0], clamp)}
          />
        </Sequence>
      ))}
    </>
  );
};
