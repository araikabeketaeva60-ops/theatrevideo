import edit from './data/edit.json';
import captions from './data/captions.json';

export const FPS = edit.fps;
/** Бастапқы секунд → бастапқы кадр */
export const srcFrame = (t: number) => Math.floor(t * FPS + 0.5);

let cursor = 0;
export const segments = edit.segments.map((s) => {
  const trim = srcFrame(s.in);
  const duration = srcFrame(s.out) - trim;
  const seg = {id: s.id, trim, duration, from: cursor, srcOut: s.out};
  cursor += duration;
  return seg;
});
export const TOTAL_FRAMES = cursor;

export const seg = (id: string) => {
  const s = segments.find((x) => x.id === id);
  if (!s) throw new Error(`Segment ${id} not found`);
  return {...s, end: s.from + s.duration};
};

/** Бастапқы бейнедегі секунд → монтаждағы кадр */
export const at = (t: number) => {
  for (const s of segments) {
    if (t <= s.srcOut) return s.from + Math.max(0, srcFrame(t) - s.trim);
  }
  return TOTAL_FRAMES;
};

export type Caption = {from: number; to: number; lines: string[]; accent: string[]; display: boolean};
export const captionTrack: Caption[] = captions.map((c) => ({
  from: at(c.start),
  to: at(c.end),
  lines: c.lines,
  accent: c.accent,
  display: (c as {display?: boolean}).display !== false,
}));
