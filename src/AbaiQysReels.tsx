import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {T} from './timeline';
import {ViralHook} from './components/ViralHook';
import {AbaiBook3D} from './components/AbaiBook3D';
import {PromptScene} from './components/Laptop3D';
import {VeoReveal} from './components/VeoReveal';
import {Classroom3D} from './components/Classroom3D';
import {BookmarkCTA} from './components/BookmarkCTA';
import {SoundDesign} from './components/SoundDesign';

export const AbaiQysReels: React.FC = () => (
  <AbsoluteFill style={{background: '#101C30'}}>
    <Sequence from={T.hook.from} durationInFrames={T.hook.dur} name="0–2s Hook">
      <ViralHook />
    </Sequence>
    <Sequence from={T.book.from} durationInFrames={T.book.dur} name="2–6s Abai book">
      <AbaiBook3D />
    </Sequence>
    <Sequence from={T.prompt.from} durationInFrames={T.prompt.dur} name="6–12s Prompt">
      <PromptScene />
    </Sequence>
    <Sequence from={T.veo.from} durationInFrames={T.veo.dur} name="12–20s Veo">
      <VeoReveal />
    </Sequence>
    <Sequence from={T.classroom.from} durationInFrames={T.classroom.dur} name="20–27s Classroom">
      <Classroom3D />
    </Sequence>
    <Sequence from={T.cta.from} durationInFrames={T.cta.dur} name="27–32s CTA">
      <BookmarkCTA />
    </Sequence>
    <SoundDesign />
  </AbsoluteFill>
);
