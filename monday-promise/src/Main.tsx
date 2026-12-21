import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {f} from './theme';
import {DURATION, T} from './timeline';
import {Camera, Atmosphere} from './ui/Camera';
import {Subtitles} from './ui/Subtitles';
import {SoundDesign} from './ui/Sound';
import {Hook} from './scenes/Hook';
import {Promises, PROMISES_START} from './scenes/Promises';
import {Wednesday, WED_START} from './scenes/Wednesday';
import {Decret, DECRET_START} from './scenes/Decret';
import {Teachers, TEACH_START} from './scenes/Teachers';
import {Method, METHOD_START} from './scenes/Method';
import {CTA, CTA_START} from './scenes/CTA';

const Scene: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => (
  <Sequence from={f(from)} durationInFrames={f(to) - f(from)} layout="none">
    {children}
  </Sequence>
);

export const Main: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#101C30'}}>
    <Camera />
    <Atmosphere />
    <Scene from={0} to={2.5}>
      <Hook />
    </Scene>
    <Scene from={PROMISES_START} to={5.6}>
      <Promises />
    </Scene>
    <Scene from={WED_START} to={T.decret}>
      <Wednesday />
    </Scene>
    <Scene from={DECRET_START} to={T.teach}>
      <Decret />
    </Scene>
    <Scene from={TEACH_START} to={T.method}>
      <Teachers />
    </Scene>
    <Scene from={METHOD_START} to={T.cta}>
      <Method />
    </Scene>
    <Sequence from={f(CTA_START)} durationInFrames={DURATION - f(CTA_START)} layout="none">
      <CTA />
    </Sequence>
    <Subtitles />
    <SoundDesign />
  </AbsoluteFill>
);
