import type {Grade} from '../config/timeline';

/**
 * Per-shot colour correction (CSS filter chain applied to the footage layer).
 * Creative look (teal shadows / warm highlights, vignette, grain) is added by <CinematicGrade/>.
 * Flag-bearing grades keep saturation and hue neutral so the flag colours stay true.
 */
export const GRADE_FILTERS: Record<Grade, string> = {
  noir: 'brightness(0.62) contrast(1.28) saturate(0.55) sepia(0.12)',
  ceremony: 'brightness(0.96) contrast(1.12) saturate(1.04)',
  flag: 'brightness(0.94) contrast(1.14) saturate(1.06)',
  warm: 'brightness(0.95) contrast(1.1) saturate(0.95) sepia(0.16)',
  vivid: 'brightness(0.95) contrast(1.16) saturate(1.12)',
  emotional: 'brightness(0.97) contrast(1.07) saturate(0.98) sepia(0.1)',
  titleBg: 'brightness(0.42) contrast(1.2) saturate(0.75) blur(3px)',
};

/** Strength of the warm/teal creative overlay per grade (0..1). */
export const GRADE_LOOK: Record<Grade, {tint: number; vignette: number; topShade: number}> = {
  noir: {tint: 0.5, vignette: 0.95, topShade: 0.7},
  ceremony: {tint: 0.25, vignette: 0.55, topShade: 0.45},
  flag: {tint: 0.15, vignette: 0.55, topShade: 0.45},
  warm: {tint: 0.45, vignette: 0.6, topShade: 0.5},
  vivid: {tint: 0.3, vignette: 0.55, topShade: 0.45},
  emotional: {tint: 0.4, vignette: 0.6, topShade: 0.5},
  titleBg: {tint: 0.2, vignette: 0.8, topShade: 0.3},
};
