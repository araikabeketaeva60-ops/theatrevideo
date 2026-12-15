import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {SOURCE, VIDEO} from '../config/theme';
import {FOOTAGE} from '../config/footage';
import type {Shot} from '../config/timeline';
import {FPS} from '../config/timeline';
import {GRADE_FILTERS} from './grades';

/**
 * Vertical “smart crop”: keeps the subject (shot.focus) centred while zooming, clamps so the
 * frame is always fully covered (never stretched, never letter-boxed), animates a slow push.
 * Supports speed ramps by chaining sub-sequences whose source positions are continuous.
 */
export const cropTransform = (shot: Pick<Shot, 'focus' | 'zoom'>, progress: number) => {
  const z = interpolate(progress, [0, 1], shot.zoom, {easing: Easing.inOut(Easing.sin)});
  const scale = Math.max(z, VIDEO.height / SOURCE.height, VIDEO.width / SOURCE.width);
  const w = SOURCE.width * scale;
  const h = SOURCE.height * scale;
  let x = VIDEO.width / 2 - shot.focus[0] * w;
  let y = VIDEO.height / 2 - shot.focus[1] * h;
  x = Math.min(0, Math.max(VIDEO.width - w, x));
  y = Math.min(0, Math.max(VIDEO.height - h, y));
  return {x, y, scale};
};

type Props = {
  shot: Shot;
  /** original-audio volume as a function of the shot-local frame */
  volume?: (f: number) => number;
  extraFilter?: string;
  style?: React.CSSProperties;
};

export const SmartVideoCrop: React.FC<Props> = ({shot, volume, extraFilter = '', style}) => {
  const frame = useCurrentFrame();
  const {x, y, scale} = cropTransform(shot, Math.min(1, frame / Math.max(1, shot.dur - 1)));
  const segments = shot.ramp ?? [{frames: shot.dur, rate: shot.rate ?? 1}];
  const footage = FOOTAGE[shot.clip];
  const muted = !volume || (shot.vol ?? 0) <= 0;

  let localStart = 0;
  let srcPos = shot.src; // seconds
  const parts = segments.map((seg, i) => {
    const part = {from: localStart, frames: seg.frames, rate: seg.rate, src: srcPos, key: i};
    localStart += seg.frames;
    srcPos += (seg.frames * seg.rate) / FPS;
    return part;
  });
  if (srcPos > footage.duration + 0.02) {
    console.warn(`Shot ${shot.clip}@${shot.src} exceeds source (${srcPos.toFixed(2)} > ${footage.duration})`);
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#000', ...style}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: SOURCE.width,
          height: SOURCE.height,
          transformOrigin: '0 0',
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          filter: `${GRADE_FILTERS[shot.grade]} ${extraFilter}`.trim(),
        }}
      >
        {parts.map((p) => (
          <Sequence key={p.key} from={p.from} durationInFrames={p.frames} layout="none">
            <OffthreadVideo
              src={staticFile(footage.file)}
              trimBefore={Math.round(p.src * FPS)}
              playbackRate={p.rate}
              muted={muted}
              volume={muted ? 0 : (f: number) => volume!(f + p.from)}
              style={{width: SOURCE.width, height: SOURCE.height, display: 'block'}}
            />
          </Sequence>
        ))}
      </div>
    </AbsoluteFill>
  );
};
