import React from 'react';
import {Composition, Still} from 'remotion';
import {Main} from './Main';
import {Cover} from './Cover';
import {DURATION} from './timeline';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="MondayPromise" component={Main} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
    <Still id="MondayPromiseCover" component={Cover} width={1080} height={1920} />
  </>
);
