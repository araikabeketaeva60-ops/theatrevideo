import React from "react";
import { Composition, Still } from "remotion";
import { ReelsCover } from "./ReelsCover";
import { TheatreTrailer } from "./TheatreTrailer";
import { VIDEO } from "./config";
import "./fonts";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id={VIDEO.id}
      component={TheatreTrailer}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={VIDEO.durationInSeconds * VIDEO.fps}
    />
    <Still id={VIDEO.coverId} component={ReelsCover} width={VIDEO.width} height={VIDEO.height} />
  </>
);
