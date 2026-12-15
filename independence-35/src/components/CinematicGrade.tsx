import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../config/theme';

/**
 * Creative look layer over footage: teal-shadow / warm-highlight split tone (soft-light),
 * deep-blue top & bottom shading for depth and title legibility, and a vignette.
 * Skin is protected by keeping the tint at soft-light and moderate opacity.
 */
export const CinematicGrade: React.FC<{tint?: number; vignette?: number; topShade?: number; bottomShade?: number}> = ({
  tint = 0.3, vignette = 0.6, topShade = 0.45, bottomShade = 0.5,
}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: tint,
      background: `linear-gradient(180deg, ${COLORS.royalBlue} 0%, rgba(0,169,199,0.6) 30%, rgba(244,215,139,0.75) 62%, ${COLORS.royalBlue} 100%)`}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(8,12,20,${topShade}) 0%, rgba(8,12,20,0) 26%, rgba(8,12,20,0) 70%, rgba(8,12,20,${bottomShade}) 100%)`}} />
    <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 50%, rgba(0,0,0,0) 55%, rgba(5,8,14,${vignette}) 100%)`}} />
  </AbsoluteFill>
);
