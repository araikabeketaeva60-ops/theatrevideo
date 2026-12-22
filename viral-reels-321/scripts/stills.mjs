// node scripts/stills.mjs BUNDLE OUTDIR f1 f2 ...  – quick QA stills with one shared browser
import {selectComposition, renderStill, openBrowser} from '@remotion/renderer';
const [,, b, out, ...fr] = process.argv; const ex = '/opt/pw-browsers/chromium_headless_shell';
const browserExecutable = process.env.CHROME;
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl: b, id: 'Reel', puppeteerInstance, browserExecutable});
const q = [...fr];
await Promise.all([0, 1, 2].map(async () => { while (q.length) { const f = +q.shift(); await renderStill({serveUrl: b, composition, frame: f, output: `${out}/${String(f).padStart(4, '0')}.jpeg`, imageFormat: 'jpeg', scale: .5, puppeteerInstance, browserExecutable}); } }));
await puppeteerInstance.close({silent: true});
