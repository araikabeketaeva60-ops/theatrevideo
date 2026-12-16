import React from 'react';
import {Composition, Still} from 'remotion';
import {Cover} from './Cover';
import {IndependenceFilm} from './IndependenceFilm';
import {loadFonts} from './components/fonts';
import {DURATION_FRAMES, FPS, HEIGHT, WIDTH} from './config/timeline';

loadFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Final" component={IndependenceFilm} durationInFrames={DURATION_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{voice: true, titles: true}} />
    <Composition id="NoVoice" component={IndependenceFilm} durationInFrames={DURATION_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{voice: false, titles: true}} />
    <Composition id="Clean" component={IndependenceFilm} durationInFrames={DURATION_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{voice: true, titles: false}} />
    <Still id="Cover" component={Cover} width={WIDTH} height={HEIGHT} />
  </>
);
