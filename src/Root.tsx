import React from 'react';
import {Composition} from 'remotion';
import {Trailer} from './Trailer';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Trailer"
    component={Trailer}
    durationInFrames={timeline.durationInFrames}
    fps={timeline.fps}
    width={1080}
    height={1920}
  />
);
