import React from 'react';
import {Composition, Still} from 'remotion';
import {Independence35} from './Composition';
import {Cover} from './Cover';
import {VIDEO} from './config/theme';
import {TOTAL, validateTimeline} from './config/timeline';
import {loadFonts} from './config/fonts';

loadFonts();

const problems = validateTimeline();
if (problems.length) {
  throw new Error(`Timeline integrity check failed:\n${problems.join('\n')}`);
}

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Independence35" component={Independence35} durationInFrames={TOTAL} fps={VIDEO.fps} width={VIDEO.width} height={VIDEO.height} />
    <Still id="Cover" component={Cover} width={VIDEO.width} height={VIDEO.height} />
  </>
);
