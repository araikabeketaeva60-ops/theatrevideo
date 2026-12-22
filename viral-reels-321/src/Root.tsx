import {Composition, Still} from 'remotion';
import T from './timeline.json';
import {Cover} from './Cover';
import {Reel} from './Reel';
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} width={1080} height={1920} fps={T.fps} durationInFrames={T.frames} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
