import {cancelRender, continueRender, delayRender} from 'remotion';
import {fontFiles} from './theme';

// Subsets have disjoint glyphs, so unicodeRange lets one family span all of them.
const ranges = (url: number) =>
  [
    'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
    'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
    'U+0000-00FF,U+2000-206F',
  ][url % 3];

const handle = delayRender('fonts');
Promise.all(
  fontFiles.map(async ([family, url], i) => {
    const face = new FontFace(family, `url(${url})`, {weight: '500', unicodeRange: ranges(i)});
    (document.fonts as unknown as Set<FontFace>).add(await face.load());
  }),
)
  .then(() => continueRender(handle))
  .catch(cancelRender);
