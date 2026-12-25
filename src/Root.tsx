import {Composition} from 'remotion';
import {MainVideo} from './MainVideo';
import {FPS, TOTAL} from './lib';
export const Root = () => <Composition id="AIQate02" component={MainVideo} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />;
