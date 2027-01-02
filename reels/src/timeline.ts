import edl from "./edl.json";
export const fps = edl.fps;
type Id = "hook" | "reveal" | "broll1" | "broll2" | "oneword" | "yet" | "limit" | "resolve" | "cta";
let t = 0;
export const seg = Object.fromEntries(
  edl.segments.map((s) => {
    const dur = Math.round((s.out - s.in) * fps);
    const r = [s.id, { from: t, dur, in: s.in }] as const;
    t += dur;
    return r;
  }),
) as Record<Id, { from: number; dur: number; in: number }>;
export const total = t;
/** timeline frame at which a given source second is heard */
export const at = (id: Id, sourceSec: number) => seg[id].from + Math.round((sourceSec - seg[id].in) * fps);
/** pen shot starts under the previous line (L-cut) */
export const writeFrom = seg.oneword.from + Math.round(1.2 * fps);
