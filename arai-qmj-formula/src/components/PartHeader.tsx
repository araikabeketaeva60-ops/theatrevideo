import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, ROW, rgba} from '../BrandTheme';
import {AnimatedNumber} from './AnimatedNumber';
import {DrawLine} from './GoldHighlight';
import {clamp, Reveal, T} from './Kit';

/** Top-left big gold number + title, with a drawn gold underline. */
export const PartHeader: React.FC<{num: string; title: string[]; titleSize?: number; extra?: React.ReactNode}> = ({num, title, titleSize = 70, extra}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 70, top: ROW.header, width: 940}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
        <AnimatedNumber value={num} size={200} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
          <div style={{fontFamily: "'Montserrat'", fontWeight: 600, fontSize: 24, letterSpacing: 7, color: rgba(C.gold, 0.9), opacity: interpolate(f, [4, 12], [0, 1], clamp)}}>
            БӨЛІК {num} / 06
          </div>
          {title.map((line, i) => (
            <Reveal key={i} delay={4 + i * 3}>
              <T size={titleSize}>{line}</T>
            </Reveal>
          ))}
        </div>
      </div>
      <DrawLine x={0} y={212} w={940} progress={interpolate(f, [8, 26], [0, 1], clamp)} thickness={2} color={rgba(C.gold, 0.7)} />
      {extra}
    </div>
  );
};
