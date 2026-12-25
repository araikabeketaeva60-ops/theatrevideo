import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import T from './timeline.json';
export const Root = () => <Composition id="Film" component={Film} durationInFrames={T.total} fps={30} width={1920} height={1080}/>;
