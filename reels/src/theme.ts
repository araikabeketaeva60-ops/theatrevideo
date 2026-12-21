import timeline from './timeline.json';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** speech ends at 37.5 s; the last frame is held a little longer for the final CTA */
export const TOTAL_FRAMES = Math.round(38.6 * FPS);
export const SPEECH_FRAMES = Math.round(timeline.speechDuration * FPS);

export const C = {
  navy: '#101C30',
  navyDeep: '#0A1322',
  navyLight: '#1B2A44',
  gold: '#D6B57A',
  goldLight: '#F0D9A8',
  goldDeep: '#B8924F',
  cream: '#F7F1E5',
  white: '#FFFFFF',
  red: '#FF4D5E',
  green: '#3DDC84',
  // ChatGPT dark UI
  gptBg: '#212121',
  gptSurface: '#303030',
  gptBorder: 'rgba(255,255,255,0.10)',
  gptText: '#ECECEC',
  gptMuted: '#A8A8A8',
};

export const FONT_DISPLAY = "'Montserrat', 'Inter', sans-serif";
export const FONT_UI = "'Inter', 'Montserrat', sans-serif";

/** Instagram Reels safe zone (UI overlays: top bar, right action rail, bottom caption) */
export const SAFE = {top: 200, bottom: 1560, left: 60, right: 960};

export type Word = {seg: string; w: string; s: number; e: number};
export type Segment = {id: string; start: number; end: number; src_in: number; src_out: number};

export const WORDS = timeline.words as Word[];
export const SEGMENTS = timeline.segments as Segment[];

export const f = (sec: number) => Math.round(sec * FPS);
/** frame at which word i starts / ends being spoken */
export const ws = (i: number) => f(WORDS[i].s);
export const we = (i: number) => f(WORDS[i].e);
export const seg = (id: string) => {
  const s = SEGMENTS.find((x) => x.id === id);
  if (!s) throw new Error('segment ' + id);
  return {from: f(s.start), to: f(s.end)};
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
