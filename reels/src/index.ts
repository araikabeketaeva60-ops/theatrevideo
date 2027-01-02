import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel } from "./Reel";
import { fps, total } from "./timeline";
registerRoot(() => React.createElement(Composition, { id: "Reel", component: Reel, width: 1080, height: 1920, fps, durationInFrames: total }));
