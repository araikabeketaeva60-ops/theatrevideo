// node scripts/stills.mjs <outDir> <sec,sec,...> — контрольные кадры (4 параллельно)
import {bundle} from '@remotion/bundler'; import {openBrowser, renderStill, selectComposition} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const [,, dir, list] = process.argv; fs.mkdirSync(dir, {recursive: true});
const exe = process.env.CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const b = await openBrowser('chrome', {browserExecutable: exe}); const composition = await selectComposition({serveUrl, id: 'AIQate02', puppeteerInstance: b});
console.log(composition.durationInFrames / composition.fps, 's');
const q = list.split(',').map(Number); await Promise.all([0, 1, 2, 3].map(async () => {while (q.length) {const s = q.shift(); await renderStill({composition, serveUrl, puppeteerInstance: b, frame: Math.round(s * 60), output: `${dir}/${s.toFixed(2).padStart(5, '0')}.png`});}}));
await b.close({silent: true}); process.exit(0);
