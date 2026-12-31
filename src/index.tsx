import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Reel} from './Reel';
import timeline from './timeline.json';

registerRoot(() => (
  <Composition id="ThreePromises" component={Reel} width={1080} height={1920} fps={timeline.fps} durationInFrames={timeline.duration} />
));
