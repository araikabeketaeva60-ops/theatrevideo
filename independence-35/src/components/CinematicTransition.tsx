import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import type {Fx} from '../config/timeline';

/**
 * Entrance transitions for beat-synced cuts. Wrap the incoming shot.
 *  flash  – warm white flash decaying over 8 frames (on-beat impact)
 *  whip   – whip pan: horizontal slide with directional (x-only) motion blur
 *  zoom   – punch zoom with radial-ish blur
 *  glimpse– fade from black + fade to black (opening “glimpses”)
 */
export const CinematicTransition: React.FC<{fx?: Fx; dur: number; children: React.ReactNode; id: string}> = ({fx = 'cut', dur, children, id}) => {
  const f = useCurrentFrame();
  let transform = '';
  let filter = '';
  let flash = 0;
  let black = 0;
  let dirBlur = 0;
  if (fx === 'whip') {
    const p = interpolate(f, [0, 7], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    transform = `translateX(${p * -420}px) scale(${1 + p * 0.08})`;
    dirBlur = p * 60;
  } else if (fx === 'zoom') {
    const p = interpolate(f, [0, 8], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
    transform = `scale(${1 + p * 0.28})`;
    filter = `blur(${p * 14}px) brightness(${1 + p * 0.4})`;
  } else if (fx === 'flash') {
    flash = interpolate(f, [0, 2, 9], [0.95, 0.75, 0], {extrapolateRight: 'clamp'});
    const p = interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'});
    transform = `scale(${1 + p * 0.06})`;
  } else if (fx === 'glimpse') {
    black = interpolate(f, [0, 6, dur - 7, dur], [1, 0, 0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  }
  const filterId = `dirblur-${id}`;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {dirBlur > 0.5 ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={filterId} x="-20%" y="0%" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${dirBlur} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill style={{transform, filter: `${filter}${dirBlur > 0.5 ? ` url(#${filterId})` : ''}`.trim() || undefined}}>{children}</AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{backgroundColor: '#FFF4DA', opacity: flash, mixBlendMode: 'screen'}} /> : null}
      {black > 0 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: black}} /> : null}
    </AbsoluteFill>
  );
};
