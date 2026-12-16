import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AudioDesign} from './components/AudioDesign';
import {FilmGrain, Vignette} from './components/FilmGrain';
import {DifferentDreams} from './scenes/DifferentDreams';
import {DifferentPeople} from './scenes/DifferentPeople';
import {FlagReveal} from './scenes/FlagReveal';
import {GrandFinale} from './scenes/GrandFinale';
import {Hook} from './scenes/Hook';
import {MyKazakhstan} from './scenes/MyKazakhstan';
import {NationalPride} from './scenes/NationalPride';
import {NextGeneration} from './scenes/NextGeneration';
import {Layer} from './components/SceneBase';

export type FilmProps = {voice: boolean; titles: boolean};

const SCENE_COMPONENTS = [Hook, DifferentPeople, DifferentDreams, FlagReveal, NextGeneration, NationalPride, MyKazakhstan, GrandFinale];

const Layers: React.FC<{layer: Layer; titles: boolean}> = ({layer, titles}) => (
  <>
    {SCENE_COMPONENTS.map((S, i) => (
      <S key={i} layer={layer} titles={titles} />
    ))}
  </>
);

/**
 * БІЗДІ БІРІКТІРЕТІН БІР ТУ БАР! — Kazakhstan Independence 35.
 * Stack: footage (all scenes) → vignette → grain → typography → audio.
 */
export const IndependenceFilm: React.FC<FilmProps> = ({voice, titles}) => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <Layers layer="video" titles={titles} />
    <Vignette strength={0.5} />
    <FilmGrain opacity={0.06} />
    <Layers layer="graphics" titles={titles} />
    <AudioDesign voice={voice} />
  </AbsoluteFill>
);
