import React from 'react';
import {SceneBase, SceneProps} from '../components/SceneBase';

/** 06 — NATIONAL PRIDE: beat-synchronised hard cuts, rising contrast. БІР ХАЛЫҚ / БІР ОТАН / БІР ТӘУЕЛСІЗДІК */
export const NationalPride: React.FC<SceneProps> = (p) => (
  <SceneBase {...p} id="NationalPride" videoFilter="contrast(1.05) saturate(1.04)" />
);
