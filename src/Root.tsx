import React from 'react';
import {Composition, Still} from 'remotion';
import {Reel} from './Reel';
import {Cover} from './components/Cover';
import {SoundDesignLayer} from './components/SoundDesignLayer';
import {DURATION, FPS} from './timeline';

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{subtitles: true}} />
    <Composition id="ReelClean" component={Reel} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{subtitles: false}} />
    {/* Только звук: быстрый экспорт микса без рендера 3D */}
    <Composition id="Mix" component={SoundDesignLayer} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Still id="Cover" component={Cover} width={1080} height={1920} />
  </>
);
