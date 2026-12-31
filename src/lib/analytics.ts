import type { Group, Participant, Scores } from "./types";
export const SKILLS_N = 5;
export const complete = (s: Scores) => s.length === SKILLS_N && s.every((v) => v !== null);
export const total = (s: Scores): number | null => (complete(s) ? (s as number[]).reduce((a, b) => a + b, 0) : null);
export const mean = (a: number[]): number | null => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
type P = Pick<Participant, "grp" | "pre" | "post">;
export const gain = (p: Pick<P, "pre" | "post">) => { const a = total(p.pre), b = total(p.post); return a === null || b === null ? null : b - a; };

export function groupStats(all: P[], grp: Group) {
  const g = all.filter((p) => p.grp === grp);
  const both = g.filter((p) => complete(p.pre) && complete(p.post));
  const skill = Array.from({ length: SKILLS_N }, (_, i) => {
    const pre = mean(both.map((p) => p.pre[i]!)), post = mean(both.map((p) => p.post[i]!));
    return { pre, post, gain: pre === null || post === null ? null : post - pre };
  });
  return {
    planned: g.length,
    /** кемінде бір балы енгізілген қатысушы */
    actual: g.filter((p) => [...p.pre, ...p.post].some((v) => v !== null)).length,
    completed: both.length,
    pre: mean(both.map((p) => total(p.pre)!)),
    post: mean(both.map((p) => total(p.post)!)),
    gain: mean(both.map((p) => gain(p)!)),
    skill,
  };
}
/** Барлық орташа мән тек екі өлшеуі де толық қатысушылар бойынша есептеледі. */
export function analyse(all: P[]) {
  const control = groupStats(all, "control"), experiment = groupStats(all, "experiment");
  return {
    control, experiment,
    actual: control.actual + experiment.actual,
    completed: control.completed + experiment.completed,
    difference: control.gain === null || experiment.gain === null ? null : experiment.gain - control.gain,
  };
}
export const fmt = (n: number | null, sign = false) => (n === null ? "—" : (sign && n > 0 ? "+" : "") + (Math.round(n * 100) / 100).toString().replace(".", ",").replace("-", "−"));
