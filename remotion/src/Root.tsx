import {Composition,Still} from "remotion";
import {Reel} from "./Reel"; import {Cover} from "./Cover"; import "./fonts";
export const Root=()=><>
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={720}/>
  <Still id="Cover" component={Cover} width={1080} height={1920}/>
</>;
