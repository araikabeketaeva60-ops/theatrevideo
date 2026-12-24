import React from 'react';import {Composition,Still} from 'remotion';import data from './data.json';import {Reel} from './Reel';import {Cover} from './Cover';
import '@fontsource/montserrat/cyrillic-ext-600.css';import '@fontsource/montserrat/cyrillic-600.css';import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/cyrillic-ext-800.css';import '@fontsource/montserrat/cyrillic-800.css';import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/cyrillic-ext-900.css';import '@fontsource/montserrat/cyrillic-900.css';import '@fontsource/montserrat/latin-900.css';
export const Root=()=><><Composition id="Reel" component={Reel} durationInFrames={data.total} fps={30} width={1080} height={1920}/><Still id="Cover" component={Cover} width={1080} height={1920}/></>;
