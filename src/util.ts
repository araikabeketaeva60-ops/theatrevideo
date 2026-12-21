import {Easing, interpolate} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Deterministic pseudo random in [0,1) */
export const rnd = (seed: number) => {
  let t = (seed * 2654435761 + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** smooth 1D value noise in [-1,1] */
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = rnd(i + seed * 1000) * 2 - 1;
  const b = rnd(i + 1 + seed * 1000) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

/** interpolate with clamp + easing, compact */
export const tw = (
  f: number,
  from: number,
  to: number,
  a: number,
  b: number,
  ease: (t: number) => number = Easing.bezier(0.33, 0, 0.2, 1),
) => interpolate(f, [from, to], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);

/** Camera shake offset, decays after `start` */
export const shake = (f: number, start: number, dur: number, amp: number, seed = 1) => {
  const t = f - start;
  if (t < 0 || t > dur) return {x: 0, y: 0, r: 0};
  const k = amp * Math.pow(1 - t / dur, 2);
  return {
    x: noise1(t * 0.9, seed) * k,
    y: noise1(t * 0.9, seed + 7) * k,
    r: noise1(t * 0.7, seed + 13) * k * 0.04,
  };
};
