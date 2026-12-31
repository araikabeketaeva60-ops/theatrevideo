import {Easing, interpolate} from 'remotion';
import serif500c from '@fontsource/noto-serif/files/noto-serif-cyrillic-500-normal.woff2';
import serif500e from '@fontsource/noto-serif/files/noto-serif-cyrillic-ext-500-normal.woff2';
import serif500l from '@fontsource/noto-serif/files/noto-serif-latin-500-normal.woff2';
import sans500c from '@fontsource/inter/files/inter-cyrillic-500-normal.woff2';
import sans500e from '@fontsource/inter/files/inter-cyrillic-ext-500-normal.woff2';
import sans500l from '@fontsource/inter/files/inter-latin-500-normal.woff2';

export const color = {
  ivory: '#F5F0E8',
  gold: '#D6B57A',
  navy: '#101C30',
  white: '#FFFFFF',
  taupe: '#A89B8C',
};

export const SERIF = 'Reel Serif';
export const SANS = 'Reel Sans';

// Instagram UI: caption/buttons cover the bottom, the icon rail covers the right edge.
export const safe = {left: 90, right: 150, top: 262, bottom: 430};

export const fontFiles: [string, string][] = [
  [SERIF, serif500c],
  [SERIF, serif500e],
  [SERIF, serif500l],
  [SANS, sans500c],
  [SANS, sans500e],
  [SANS, sans500l],
];

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 eased progress, 12 frames (400 ms) by default. */
export const enter = (frame: number, start = 0, frames = 12) =>
  interpolate(frame, [start, start + frames], [0, 1], {...clamp, easing: EASE});

/** 1→0 soft exit that finishes on `end`. */
export const exit = (frame: number, end: number, frames = 8) =>
  interpolate(frame, [end - frames, end], [1, 0], {...clamp, easing: Easing.inOut(Easing.quad)});
