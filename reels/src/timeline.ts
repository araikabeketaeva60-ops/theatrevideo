import edl from './edl.json';
export const FPS = edl.fps;
export type Cut = {id: string; in: number; out: number; frame: 'A' | 'B'; hold?: number; from: number; dur: number};
let t = 0;
export const cuts: Cut[] = (edl.cuts as any[]).map((c) => {
  const dur = Math.round((c.out - c.in) * FPS) + Math.round((c.hold ?? 0) * FPS);
  const r = {...c, from: t, dur};
  t += dur;
  return r;
});
export const SPEECH_END = t;
export const TOTAL = t + Math.round(edl.endCard * FPS);
export const cut = (id: string) => cuts.find((c) => c.id === id)!;
/** source-video second -> output frame, inside a given cut */
export const at = (id: string, s: number) => cut(id).from + Math.round((s - cut(id).in) * FPS);
