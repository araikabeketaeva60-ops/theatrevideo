// node scripts/render.mjs concurrency from-to ...
import {bundle} from '@remotion/bundler'; import {selectComposition, renderMedia} from '@remotion/renderer'; import path from 'path';
const [c, ...rs] = process.argv.slice(2); const browserExecutable = process.env.CHR, chromeMode = 'headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), symlinkPublicDir: true});
const composition = await selectComposition({serveUrl, id: 'Film', browserExecutable, chromeMode});
for (const r of rs) { const [a, b] = r.split('-').map(Number); const t = Date.now(); let last = 0;
  await renderMedia({serveUrl, composition, codec: 'h264', muted: true, frameRange: [a, b], concurrency: +c, crf: 17, x264Preset: 'medium', jpegQuality: 95, imageFormat: 'jpeg', colorSpace: 'bt709', outputLocation: `out/p_${String(a).padStart(4, '0')}.mp4`, browserExecutable, chromeMode, timeoutInMilliseconds: 120000, onProgress: ({progress}) => { if (progress - last > .1) { last = progress; console.log(r, Math.round(progress * 100) + '%', Math.round((Date.now() - t) / 1000) + 's'); } }});
  console.log('DONE', r, Math.round((Date.now() - t) / 1000) + 's'); }
process.exit(0);
