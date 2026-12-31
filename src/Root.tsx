import {Composition} from 'remotion';
import {MainComposition} from './MainComposition';
import {FPS, TOTAL_FRAMES} from './timeline';

export const Root = () => (
  <Composition id="LifeStrategy2027" component={MainComposition} fps={FPS} width={1080} height={1920} durationInFrames={TOTAL_FRAMES} />
);
