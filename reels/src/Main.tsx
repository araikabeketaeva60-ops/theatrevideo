import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import './fonts';
import {clamp} from './theme';
import {CUE} from './cues';
import {Background} from './components/Background';
import {TalkingHead} from './components/TalkingHead';
import {ViralHook} from './components/ViralHook';
import {ContextCards} from './components/ContextCards';
import {BookmarkAnimation} from './components/BookmarkAnimation';
import {FinalCTA} from './components/FinalCTA';
import {DynamicCaptions} from './components/DynamicCaptions';
import {SoundEffects} from './components/SoundEffects';
import {BeforeScene} from './scenes/BeforeScene';
import {SmartChatScene} from './scenes/SmartChatScene';

/**
 * AI PROMPT — viral Reels for teachers.
 * Layers (bottom -> top): navy backdrop, ChatGPT scenes, the speaker (full frame or PiP),
 * motion graphics, captions. Audio: own voice + ducked music + synced SFX.
 */
export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const pipOpacity = interpolate(frame, [CUE.compare, CUE.compare + 8, CUE.resultOut - 4, CUE.resultOut], [1, 0, 0, 1], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: '#101C30'}}>
      <Background frame={frame} />
      <BeforeScene frame={frame} />
      <SmartChatScene frame={frame} />
      <TalkingHead frame={frame} pipOpacity={pipOpacity} />
      <ViralHook frame={frame} />
      <ContextCards frame={frame} />
      <FinalCTA frame={frame} />
      <BookmarkAnimation frame={frame} />
      <DynamicCaptions frame={frame} />
      <SoundEffects />
    </AbsoluteFill>
  );
};
