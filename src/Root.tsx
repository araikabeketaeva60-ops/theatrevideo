import {Composition} from 'remotion';
import {Film} from './Film';
import edl from './edl.json';
export const Root = () => (
  <Composition id="Film" component={Film} width={1080} height={1920} fps={edl.fps} durationInFrames={edl.duration} />
);
