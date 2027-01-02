import edl from "./edl.json";
export const fps = edl.fps;
type Id = "hook" | "reveal" | "moment" | "oneword" | "yet" | "limit" | "resolve" | "cta";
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
