import { Easing, interpolate } from "remotion";
import edl from "./edl.json";
export const NAVY = "#101C30", GOLD = "#D6B57A", WHITE = "#F8F7F4";
export const SANS = "'Onest Variable'", SERIF = "'Lora Variable'";
export const soft = Easing.bezier(0.22, 0.8, 0.24, 1);
/** Бастапқы видеодағы секунд -> монтаждағы кадр (tools/edl.py-мен бірдей) */
export const at = (t: number) => {
  const f = t * edl.fps;
  for (const s of edl.segs) {
    if (f < s.src) return s.out;
    if (f <= s.src + s.n) return s.out + f - s.src;
  }
  return edl.total;
};
export const ramp = (f: number, from: number, dur: number, a = 0, b = 1) =>
  interpolate(f, [from, from + dur], [a, b], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: soft });
/** Жұмсақ пайда болу және жоғалу */
export const life = (f: number, a: number, b: number, i = 8, o = 7) => Math.min(ramp(f, a, i), ramp(f, b - o, o, 1, 0));
