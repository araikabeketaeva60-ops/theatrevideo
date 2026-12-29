import { Composition } from "remotion";
import edl from "./edl.json";
import { Reel } from "./Reel";
export const Root = () => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={edl.fps} durationInFrames={edl.total}
    defaultProps={{ question: "Шаршамадың ба?" }} />
);
