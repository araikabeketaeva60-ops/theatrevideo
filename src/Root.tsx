import React from "react";
import { Composition } from "remotion";
import { TheatreTrailer } from "./TheatreTrailer";
import { VIDEO } from "./config";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={VIDEO.id}
      component={TheatreTrailer}
      width={VIDEO.width}
      height={VIDEO.height}
      fps={VIDEO.fps}
      durationInFrames={VIDEO.durationInSeconds * VIDEO.fps}
    />
  );
};
