import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

/**
 * The primary grade (white balance, curve, skin) is baked per clip in scripts/build-assets.sh.
 * This layer unifies all shots: navy-tinted floor under the text and a very fine moving grain.
 */
export const ColorGrading: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const g = frame % 6;
  return (
    <AbsoluteFill style={{backgroundColor: '#101C30'}}>
      {children}
      <AbsoluteFill style={{background:
        'linear-gradient(180deg, rgba(16,28,48,.16) 0%, rgba(16,28,48,0) 20%, rgba(16,28,48,0) 46%, rgba(14,20,32,.44) 68%, rgba(14,20,32,.5) 100%)'}} />
      <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.1}}>
        <Img src={staticFile(`grain/${g}.png`)} style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
