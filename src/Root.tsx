import React from 'react';
import {Composition} from 'remotion';
import {Teaser} from './Teaser';
import {FPS, H, TOTAL, W} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="Teaser" component={Teaser} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
