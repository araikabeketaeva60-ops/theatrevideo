import {Easing, interpolate, spring} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const lin = (x: number, inp: number[], out: number[], easing?: (n: number) => number) =>
  interpolate(x, inp, out, {...clamp, easing});

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // easeOutQuint тәрізді
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);

export const sp = (
  frame: number,
  fps: number,
  delay = 0,
  config: {damping?: number; stiffness?: number; mass?: number} = {damping: 12, stiffness: 160, mass: 0.7},
) => spring({frame: frame - delay, fps, config});

/** Кілттік кадрлар бойынша тегіс интерполяция: [[t, v], ...] */
export const keyframes = (t: number, pts: [number, number][], e = easeInOut) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i];
    const [t1, v1] = pts[i + 1];
    if (t >= t0 && t <= t1) {
      if (t1 === t0) return v1;
      return v0 + (v1 - v0) * e((t - t0) / (t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
};

/** Детерминистік кездейсоқ сан (рендер тұрақты болуы үшін) */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

import {useCurrentFrame, useVideoConfig} from 'remotion';
/** Sequence ішінде ғаламдық уақытты (сек) және кадрды қайтарады */
export const useGlobal = (startSec: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gf = frame + Math.round(startSec * fps);
  return {t: gf / fps, gf, fps};
};
