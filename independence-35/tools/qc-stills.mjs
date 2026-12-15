// Render QC stills at given frames: node tools/qc-stills.mjs 40 300 ...   (outputs output/qc/f<frame>.jpg)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const frames = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const comp = process.argv.includes('--cover') ? 'Cover' : 'Independence35';
const scale = Number(process.env.QC_SCALE ?? 0.5);
const browserExecutable = process.env.REMOTION_BROWSER;
fs.mkdirSync(path.join(root, 'output/qc'), {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const frame of comp === 'Cover' ? [0] : frames) {
  const output = path.join(root, `output/qc/${comp === 'Cover' ? 'cover' : `f${String(frame).padStart(4, '0')}`}.jpg`);
  await renderStill({serveUrl, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 85, scale, browserExecutable, chromiumOptions: {gl: 'swangle'}});
  console.log('rendered', output);
}
