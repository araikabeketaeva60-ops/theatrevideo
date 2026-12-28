import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {SEGMENTS} from '../timeline';
import {C} from '../theme';

/** Реальная съёмка автора, собранная по edit.json. Лицо не ретушируется — только кадрирование. */
export const Talk: React.FC = () => (
  <>
    {SEGMENTS.map((s) => (
      <Sequence key={s.src} from={s.out} durationInFrames={s.len} premountFor={10}>
        <OffthreadVideo src={staticFile('video/talk.mp4')} trimBefore={s.src} muted style={{width: 1080, height: 1920}} />
      </Sequence>
    ))}
  </>
);

/** Кадрирование автора; центр масштабирования — между глаз. */
export const Framed: React.FC<{scale: number; shade?: number; y?: number; children: React.ReactNode}> = ({scale, shade = 1, y = 0, children}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `translateY(${y}px) scale(${scale})`, transformOrigin: '430px 700px'}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{opacity: shade, background: `linear-gradient(transparent 57%, ${C.navy}94 67%, ${C.navy}9e 80%, ${C.navy}66 100%)`}} />
  </AbsoluteFill>
);
export const useF = useCurrentFrame;
