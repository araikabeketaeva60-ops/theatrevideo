// Render preview stills at given seconds: node scripts/preview.mjs ReelA outDir 1.0 2.5 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [, , id, out, ...times] = process.argv;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_BROWSER;
const comp = await selectComposition({serveUrl, id, browserExecutable});
for (const t of times) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(Number(t) * comp.fps));
  await renderStill({serveUrl, composition: comp, frame, output: `${out}/${id}_${String(t).padStart(5, '0')}.png`, browserExecutable, scale: 0.5});
  console.log('rendered', t);
}
