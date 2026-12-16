/**
 * ORIGINAL USER VOICEOVER — timing map.
 *
 * Source: public/audio/voiceover_kz.wav (cleaned copy of the user's own recording,
 * analysis/voiceover_kz_original.m4a, 29.65 s). Speech segments were measured with
 * FFmpeg silencedetect (-40 dB, 0.2 s) and matched one-to-one to the script.
 *
 * The voice is never time-stretched, pitched or re-ordered. It is only placed on the
 * timeline in four chunks, each cut inside a natural silence, so the film can
 * breathe a little longer before the two emotional turns ("Бірақ…" and "Бір халық").
 * All pauses of the original are kept; we only add air.
 */

export type VoChunk = {
  /** start / end inside the voiceover file, seconds */
  srcIn: number;
  srcOut: number;
  /** where srcIn lands on the film timeline, seconds */
  filmAt: number;
};

export const VO_FILE = 'audio/voiceover_kz.wav';

export const VO_CHUNKS: VoChunk[] = [
  {srcIn: 1.5, srcOut: 8.3, filmAt: 2.8}, // Біз әртүрліміз… Арманымыз… Бағытымыз…
  {srcIn: 8.3, srcOut: 19.6, filmAt: 10.3}, // Бірақ… / Тәуелсіздік — …
  {srcIn: 19.6, srcOut: 24.2, filmAt: 22.2}, // Бір халық. Бір Отан. Бір Тәуелсіздік!
  {srcIn: 24.2, srcOut: 29.65, filmAt: 27.2}, // Менің елім. Менің мақтанышым. Менің Қазақстаным!
];

/** Speech segments in the ORIGINAL voiceover file (seconds), with the words spoken. */
export const VO_PHRASES: {srcStart: number; srcEnd: number; text: string}[] = [
  {srcStart: 1.71, srcEnd: 3.17, text: 'Біз әртүрліміз…'},
  {srcStart: 3.96, srcEnd: 5.33, text: 'Арманымыз әртүрлі.'},
  {srcStart: 6.36, srcEnd: 7.67, text: 'Бағытымыз әртүрлі.'},
  {srcStart: 8.55, srcEnd: 12.2, text: 'Бірақ бәрімізді біріктіретін бір құндылық бар.'},
  {srcStart: 13.29, srcEnd: 14.15, text: 'Тәуелсіздік —'},
  {srcStart: 15.02, srcEnd: 16.58, text: 'бабаларымыздың аманаты,'},
  {srcStart: 17.27, srcEnd: 18.86, text: 'ұрпағымыздың болашағы.'},
  {srcStart: 19.97, srcEnd: 20.73, text: 'Бір халық.'},
  {srcStart: 21.27, srcEnd: 22.02, text: 'Бір Отан.'},
  {srcStart: 22.53, srcEnd: 23.67, text: 'Бір Тәуелсіздік!'},
  {srcStart: 24.51, srcEnd: 25.27, text: 'Менің елім.'},
  {srcStart: 25.81, srcEnd: 27.02, text: 'Менің мақтанышым.'},
  {srcStart: 27.57, srcEnd: 29.06, text: 'Менің Қазақстаным!'},
];

/** Map a time inside the voiceover file to film time. */
export const voToFilm = (srcT: number): number => {
  const c = VO_CHUNKS.find((k) => srcT >= k.srcIn && srcT < k.srcOut) ?? VO_CHUNKS[VO_CHUNKS.length - 1];
  return c.filmAt + (srcT - c.srcIn);
};

/** Speech phrases on the film timeline (seconds). */
export const FILM_PHRASES = VO_PHRASES.map((p) => ({
  start: voToFilm(p.srcStart),
  end: voToFilm(p.srcEnd),
  text: p.text,
}));
