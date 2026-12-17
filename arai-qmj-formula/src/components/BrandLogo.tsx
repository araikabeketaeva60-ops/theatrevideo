import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, F, MEDIA, rgba} from '../BrandTheme';

/**
 * ARAI logo. If MEDIA.logo points to a supplied file it is used as-is (small size);
 * otherwise a typographic wordmark is shown (no invented logo artwork).
 */
export const BrandLogo: React.FC<{size?: number; opacity?: number}> = ({size = 1, opacity = 1}) => {
  if (MEDIA.logo) {
    return <Img src={staticFile(MEDIA.logo)} style={{height: 96 * size, opacity, objectFit: 'contain'}} />;
  }
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16 * size, opacity}}>
      <div
        style={{
          fontFamily: F.title,
          fontWeight: 800,
          fontSize: 46 * size,
          letterSpacing: 14 * size,
          color: C.gold,
          paddingLeft: 14 * size,
          textShadow: `0 0 24px ${rgba(C.gold, 0.3)}`,
        }}
      >
        ARAI
      </div>
      <div style={{width: 1.5, height: 40 * size, background: rgba(C.gold, 0.6)}} />
      <div
        style={{
          fontFamily: F.sub,
          fontWeight: 600,
          fontSize: 17 * size,
          letterSpacing: 3 * size,
          lineHeight: 1.35,
          color: rgba(C.ivory, 0.85),
          textTransform: 'uppercase',
        }}
      >
        Creative Education
        <br />& AI
      </div>
    </div>
  );
};
