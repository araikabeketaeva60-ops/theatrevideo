import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {AudioMix} from './components/AudioMix';
import {ColorGrading} from './components/ColorGrading';
import {Subtitles} from './components/Subtitle';
import {Finale, Hook, Picture, PromiseOne, PromiseThree, PromiseTwo} from './scenes/Scenes';
import './loadFonts';

export const Reel: React.FC = () => (
  <AbsoluteFill>
    <ColorGrading><Picture /></ColorGrading>
    <Sequence from={0} durationInFrames={106} name="Hook"><Hook /></Sequence>
    <Sequence from={104} durationInFrames={149} name="Promise 01"><PromiseOne /></Sequence>
    <Sequence from={253} durationInFrames={155} name="Promise 02"><PromiseTwo /></Sequence>
    <Sequence from={408} durationInFrames={234} name="Promise 03"><PromiseThree /></Sequence>
    <Sequence from={642} durationInFrames={113} name="Finale"><Finale duration={113} /></Sequence>
    <Subtitles />
    <AudioMix />
  </AbsoluteFill>
);
