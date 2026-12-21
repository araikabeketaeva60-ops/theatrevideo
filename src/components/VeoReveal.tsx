import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {tw} from '../util';
import {Flash} from './CinematicTransitions';
import {SnowBurst} from './SnowParticles';
import {SnowPortal} from './SnowPortal';

/**
 * 12–20 s: the original Veo clip, full 8 seconds, untouched (no text, no overlays).
 * Effects only live in the first ~20 frames (the portal transition).
 */
export const VeoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const settle = tw(f, 0, 26, 1.12, 1);
  const bright = tw(f, 0, 14, 1.5, 1);
  return (
    <AbsoluteFill>
      <SnowPortal start={0} dur={11} cy={1000}>
        <AbsoluteFill style={{background: C.navy}}>
          <OffthreadVideo
            src={staticFile('veo.mp4')}
            volume={1}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: settle > 1.0001 ? `scale(${settle})` : undefined,
              filter: bright > 1.001 ? `brightness(${bright})` : undefined,
            }}
          />
        </AbsoluteFill>
      </SnowPortal>
      {/* transition-only effects */}
      <SnowBurst start={0} duration={22} count={120} seed={33} color={C.goldLight} power={1.2} size={0.7} streak={0.5} glow cy={1000} />
      <Flash at={0} dur={12} color={C.ice} peak={0.85} y="52%" />
      <Flash at={2} dur={14} color={C.gold} peak={0.4} y="52%" />
    </AbsoluteFill>
  );
};
