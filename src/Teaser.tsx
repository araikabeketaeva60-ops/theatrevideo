import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {T, C} from './timeline';
import {Hook} from './scenes/Hook';
import {Story} from './scenes/Story';
import {Rehearsal} from './scenes/Rehearsal';
import {Character} from './scenes/Character';
import {Work} from './scenes/Work';
import {Climax} from './scenes/Climax';
import {Finale, FINALE_LEAD} from './scenes/Finale';
import {SoundDesign} from './SoundDesign';
import {FilmGrain} from './fx/Atmosphere';

const seq = (r: readonly [number, number]) => ({from: r[0], durationInFrames: r[1] - r[0]});

export const Teaser: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.black}}>
    <Sequence {...seq(T.hook)} name="00:00 Hook"><Hook /></Sequence>
    <Sequence {...seq(T.story)} name="00:03 Story"><Story /></Sequence>
    <Sequence {...seq(T.rehearsal)} name="00:08 Rehearsal"><Rehearsal /></Sequence>
    <Sequence {...seq(T.character)} name="00:15 Character"><Character /></Sequence>
    <Sequence {...seq(T.work)} name="00:22 Work"><Work /></Sequence>
    <Sequence {...seq(T.climax)} name="00:32 Climax"><Climax /></Sequence>
    <Sequence from={T.finale[0] - FINALE_LEAD} durationInFrames={T.finale[1] - T.finale[0] + FINALE_LEAD} name="00:39 Finale"><Finale /></Sequence>
    <FilmGrain opacity={0.05} />
    <SoundDesign />
  </AbsoluteFill>
);
