// node render.mjs out.mp4            full render
// node render.mjs --stills 10,60 dir review frames
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
const exe = process.env.CHROME_PATH, chromeMode = 'headless-shell';
const serveUrl = await bundle({entryPoint: new URL('./src/index.ts', import.meta.url).pathname});
const o = {serveUrl, browserExecutable: exe, chromeMode, id: 'Reel'};
const composition = await selectComposition(o);
const a = process.argv.slice(2);
if (a[0] === '--stills') {
  for (const f of a[1].split(',')) await renderStill({...o, composition, frame: +f, scale: 0.5, output: `${a[2]}/s${f.padStart(4, '0')}.png`});
} else {
  await renderMedia({...o, composition, codec: 'h264', outputLocation: a[0], videoBitrate: '20M', audioCodec: 'aac', audioBitrate: '320k', pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 96, x264Preset: 'medium', concurrency: 4, sampleRate: 48000});
}
