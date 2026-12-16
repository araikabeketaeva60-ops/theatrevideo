import React from 'react';
import {SceneBase, SceneProps} from '../components/SceneBase';

/** 01 — THE HOOK: darkness, then angel-eye headlights open up in slow motion. "БІЗДІ НЕ БІРІКТІРЕДІ?" */
export const Hook: React.FC<SceneProps> = (p) => (
  <SceneBase {...p} id="Hook" glow={{S01: {x: 0.27, xTo: 0.17, y: 0.44, strength: 0.9}}} />
);
