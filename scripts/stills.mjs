// node scripts/stills.mjs out frame...
import {bundle} from '@remotion/bundler'; import {selectComposition, renderStill, openBrowser} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const [out, ...fr] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), symlinkPublicDir: true});
const exe = '/opt/pw-browsers/chromium_headless_shell'; const b = fs.readdirSync('/opt/pw-browsers').includes('chromium_headless_shell') ? undefined : undefined;
const browserExecutable = process.env.CHR; const browser = await openBrowser('chrome', {browserExecutable, chromeMode: 'headless-shell'});
const comp = await selectComposition({serveUrl, id: 'Film', puppeteerInstance: browser});
const q = [...fr]; await Promise.all([0, 1].map(async () => { while (q.length) { const f = +q.shift(); const t = Date.now(); try { await renderStill({serveUrl, composition: comp, frame: f, output: `${out}/${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', scale: +(process.env.SCALE ?? .5), puppeteerInstance: browser, timeoutInMilliseconds: 60000}); console.log(f, Date.now() - t, 'ms'); } catch (e) { console.log(f, 'ERR', String(e.message).slice(0, 200)); } } })); await browser.close({silent: true}); process.exit(0);
