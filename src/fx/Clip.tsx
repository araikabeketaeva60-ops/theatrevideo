import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type ClipProps = {
  id: string; // e.g. '0627'
  from: number; // source second to start at
  rate?: number;
  volume?: number | ((f: number) => number);
  zoom?: [number, number]; // slow push-in scale over the clip's lifetime
  pan?: [number, number]; // horizontal drift in px
  panY?: [number, number];
  origin?: string;
  blur?: number;
  grade?: boolean;
  brightness?: number;
  style?: React.CSSProperties;
  objectPosition?: string;
};

/**
 * A real rehearsal shot. Faces and footage are left untouched apart from a
 * global colour grade and camera-style moves (scale / drift).
 */
export const Clip: React.FC<ClipProps> = ({
  id,
  from,
  rate = 1,
  volume = 0,
  zoom = [1.04, 1.12],
  pan = [0, 0],
  panY = [0, 0],
  origin = '50% 40%',
  blur = 0,
  grade = true,
  brightness = 0.95,
  style,
  objectPosition = '50% 50%',
}) => {
  const f = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], {extrapolateRight: 'clamp'});
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = pan[0] + (pan[1] - pan[0]) * p;
  const y = panY[0] + (panY[1] - panY[0]) * p;
  const muted = volume === 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#090709', ...style}}>
      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${s})`,
          transformOrigin: origin,
          filter: `${grade ? `contrast(1.1) saturate(0.86) sepia(0.12) brightness(${brightness})` : ''} ${blur > 0 ? `blur(${blur}px)` : ''}`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/IMG_${id}.mp4`)}
          trimBefore={Math.round(from * fps)}
          playbackRate={rate}
          muted={muted}
          volume={muted ? 0 : volume}
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
