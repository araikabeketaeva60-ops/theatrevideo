// Быстрая проверка кадров: node scripts/stills.mjs <outDir> <scale> <Composition> f1 f2 ...
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
const [dir, scale, id, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.CHROME ?? undefined;
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const composition = await selectComposition({serveUrl, id, puppeteerInstance});
const q = frames.map(Number);
await Promise.all([0, 1, 2, 3].map(async () => {
  while (q.length) {
    const frame = q.shift();
    const t = Date.now();
    await renderStill({serveUrl, composition, frame, scale: Number(scale), puppeteerInstance, chromiumOptions, output: `${dir}/${String(frame).padStart(4, '0')}.png`, logLevel: 'error'});
    console.log(frame, Date.now() - t, 'ms');
  }
}));
await puppeteerInstance.close({silent: true});
