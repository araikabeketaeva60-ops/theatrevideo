// Покадровый рендер с докачкой: node scripts/render_frames.mjs <Reel|ReelClean> <from> <to>
import {existsSync, mkdirSync, renameSync, writeFileSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
const [id, from, to] = process.argv.slice(2);
const dir = `.cache/frames/${id}`;
mkdirSync(dir, {recursive: true});
const name = (f) => `${dir}/${String(f).padStart(4, '0')}.jpeg`;
const common = {serveUrl: process.env.BUNDLE ?? (await bundle({entryPoint: 'src/index.ts'})), browserExecutable: process.env.CHROME, chromiumOptions: {gl: 'swangle'}};
const composition = await selectComposition({...common, id});
const todo = [];
for (let f = Number(from); f < Math.min(Number(to), composition.durationInFrames); f++) if (!existsSync(name(f))) todo.push(f);
// непрерывные куски
const runs = [];
for (const f of todo) { const r = runs.at(-1); if (r && r[1] === f - 1) r[1] = f; else runs.push([f, f]); }
for (const [a, b] of runs) {
  const t = Date.now();
  await renderFrames({...common, composition, inputProps: {}, outputDir: null, muted: true, imageFormat: 'jpeg', jpegQuality: 96, concurrency: 2, frameRange: [a, b], onStart: () => {}, onFrameUpdate: () => {}, logLevel: 'error',
    onFrameBuffer: (buf, f) => { writeFileSync(name(f) + '.tmp', buf); renameSync(name(f) + '.tmp', name(f)); }});
  console.log(id, a, b, ((Date.now() - t) / (b - a + 1)).toFixed(0), 'ms/frame');
}
