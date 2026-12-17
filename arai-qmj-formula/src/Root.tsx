import React from 'react';
import {Composition, Still} from 'remotion';
import {FPS, H, MEDIA, W} from './BrandTheme';
import {Cover} from './Cover';
import {buildTimeline, Reel, ReelProps} from './Reel';

const A = buildTimeline('A');

export const Root: React.FC = () => (
  <>
    {/* Main: voice-over + SFX + music */}
    <Composition id="ReelA" component={Reel} durationInFrames={A.total} fps={FPS} width={W} height={H} defaultProps={{withMusic: true, variant: 'A'} as ReelProps} />
    {/* Same edit without the music bed (voice-over + SFX) */}
    <Composition id="ReelNoMusic" component={Reel} durationInFrames={A.total} fps={FPS} width={W} height={H} defaultProps={{withMusic: false, variant: 'A'} as ReelProps} />
    {/* A/B test — only the hook changes. Enabled when MEDIA.hookB.voiceover is set (separate recording needed). */}
    {MEDIA.hookB.voiceover ? (
      <Composition
        id="ReelB"
        component={Reel}
        durationInFrames={A.total}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{withMusic: true, variant: 'B', hookBFrames: A.hookA, hookBCues: []} as ReelProps}
        calculateMetadata={({props}) => ({durationInFrames: buildTimeline('B', props.hookBFrames).total})}
      />
    ) : null}
    <Still id="Cover" component={Cover} width={W} height={H} />
  </>
);
