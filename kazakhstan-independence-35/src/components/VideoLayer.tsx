import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Shot} from '../config/timeline';

/**
 * One shot: graded proxy + digital camera move (push / pull / drift) + dissolve-in.
 * Rendered inside a <Sequence> starting at shot.start, so frame 0 = shot start.
 */
export const VideoLayer: React.FC<{shot: Shot; glow?: {x: number; y: number; strength: number; xTo?: number}}> = ({shot, glow}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const len = (shot.end - shot.start) * fps;
  const p = interpolate(frame, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 0, 0.25, 1)});
  const m = shot.motion;
  const scale = m.scaleFrom + (m.scaleTo - m.scaleFrom) * p;
  const tx = (m.xFrom ?? 0) + ((m.xTo ?? 0) - (m.xFrom ?? 0)) * p;
  const ty = (m.yFrom ?? 0) + ((m.yTo ?? 0) - (m.yFrom ?? 0)) * p;

  let opacity = 1;
  if (shot.fadeIn) {
    const hold = shot.fadeFromBlack ? 0.3 * fps : 0; // 0.3 s of atmospheric darkness before the image opens
    opacity = interpolate(frame, [hold, hold + shot.fadeIn * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease)});
  }

  return (
    <AbsoluteFill style={{opacity, overflow: 'hidden', backgroundColor: shot.fadeFromBlack ? '#000' : undefined}}>
      <AbsoluteFill
        style={{
          transform: `translate(${tx}%, ${ty}%) scale(${scale})`,
          transformOrigin: `${(m.originX ?? 0.5) * 100}% ${(m.originY ?? 0.5) * 100}%`,
        }}
      >
        <OffthreadVideo
          src={staticFile(shot.file)}
          trimBefore={Math.round(shot.srcIn * fps)}
          playbackRate={shot.rate}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
        {glow ? (
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at ${(glow.x + ((glow.xTo ?? glow.x) - glow.x) * p) * 100}% ${glow.y * 100}%, rgba(255,236,200,${0.32 * glow.strength}) 0%, rgba(255,214,150,${0.12 * glow.strength}) 9%, rgba(0,0,0,0) 26%)`,
              mixBlendMode: 'screen',
            }}
          />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
