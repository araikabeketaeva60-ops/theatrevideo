import React from 'react';
import {Composition} from 'remotion';
import './theme';
import {ViralHook} from './components/ViralHook';
import {AbaiBook3D} from './components/AbaiBook3D';
import {PromptScene} from './components/Laptop3D';
import {Classroom3D} from './components/Classroom3D';
import {VeoReveal} from './components/VeoReveal';
import {BookmarkCTA} from './components/BookmarkCTA';
import {AbaiQysReels} from './AbaiQysReels';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="AbaiQysReels" component={AbaiQysReels} durationInFrames={960} fps={30} width={1080} height={1920} />
    <Composition id="Hook" component={ViralHook} durationInFrames={62} fps={30} width={1080} height={1920} />
    <Composition id="Book" component={AbaiBook3D} durationInFrames={128} fps={30} width={1080} height={1920} />
    <Composition id="Prompt" component={PromptScene} durationInFrames={186} fps={30} width={1080} height={1920} />
    <Composition id="Class" component={Classroom3D} durationInFrames={212} fps={30} width={1080} height={1920} />
    <Composition id="Veo" component={VeoReveal} durationInFrames={240} fps={30} width={1080} height={1920} />
    <Composition id="CTA" component={BookmarkCTA} durationInFrames={152} fps={30} width={1080} height={1920} />
  </>
);
