import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import {Trailer} from './Trailer';
import tl from './timeline.json';

// Make sure every Kazakh glyph is loaded before frames are captured.
const fontHandle = delayRender('fonts');
Promise.all(
  ['600', '700'].map((w) => document.fonts.load(`${w} 40px "Cormorant Garamond"`, 'ӘҒҚҢӨҰҮҺІ әғқңөұүһі АБВ abc «»…—'))
).then(() => continueRender(fontHandle));

export const Root: React.FC = () => (
  <Composition
    id="Trailer"
    component={Trailer}
    durationInFrames={Math.round(tl.durationSec * tl.fps)}
    fps={tl.fps}
    width={1080}
    height={1920}
  />
);
