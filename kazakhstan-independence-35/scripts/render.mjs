// Usage: node scripts/render.mjs [final|novoice|clean|cover|stills|all] [frames...]
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'output');
fs.mkdirSync(out, {recursive: true});
const findBrowser = () => {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  const base = '/opt/pw-browsers';
  if (!fs.existsSync(base)) return undefined; // let Remotion download its own
  for (const d of fs.readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-'))) {
    for (const sub of fs.readdirSync(path.join(base, d))) {
      const p = path.join(base, d, sub, 'chrome-headless-shell');
      if (fs.existsSync(p)) return p;
    }
  }
  return undefined;
};
const browserExecutable = findBrowser();
const [mode = 'final', ...rest] = process.argv.slice(2);

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const common = {serveUrl, browserExecutable, chromiumOptions: {gl: 'swangle'}, logLevel: 'warn'};

let composition_seconds = 38;
const master = (tmp, dst) => {
  // two-pass EBU R128 loudness normalisation: -14 LUFS integrated, -1 dBTP, 48 kHz AAC; video stream copied
  const probe = execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], {stdio: ['ignore', 'pipe', 'pipe']}).toString();
  let s = '';
  try { s = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats -i "${tmp}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p'`]).toString(); } catch (e) { s = ''; }
  const m = JSON.parse(s);
  const af = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-t', String(composition_seconds), '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', dst]);
  fs.rmSync(tmp);
  void probe;
};

const renderFilm = async (id, file) => {
  const composition = await selectComposition({...common, id});
  composition_seconds = composition.durationInFrames / composition.fps;
  const tmp = path.join(out, `.${file}.tmp.mp4`);
  let last = -1;
  await renderMedia({
    ...common,
    composition,
    codec: 'h264',
    crf: 18,
    x264Preset: 'slow',
    pixelFormat: 'yuv420p',
    imageFormat: 'png', // lossless frames -> true yuv420p (not yuvj) and no JPEG artefacts
    colorSpace: 'bt709',
    audioCodec: 'aac',
    audioBitrate: '320k',
    outputLocation: tmp,
    concurrency: 4,
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) { last = p; console.log(`${id}: ${p * 10}%`); }
    },
  });
  master(tmp, path.join(out, file));
  console.log('wrote', path.join(out, file));
};

const renderCover = async () => {
  const composition = await selectComposition({...common, id: 'Cover'});
  await renderStill({...common, composition, output: path.join(out, 'KAZAKHSTAN_35_COVER.png'), imageFormat: 'png'});
  console.log('wrote cover');
};

if (mode === 'audio') {
  // audio-only renders for mix analysis
  for (const id of ['Final', 'NoVoice']) {
    const composition = await selectComposition({...common, id});
    await renderMedia({...common, composition, codec: 'wav', outputLocation: path.join(out, 'qc', `${id}.wav`)});
  }
  console.log('audio done');
} else if (mode === 'stills') {
  const composition = await selectComposition({...common, id: rest[0] && isNaN(+rest[0]) ? rest.shift() : 'Final'});
  fs.mkdirSync(path.join(out, 'qc'), {recursive: true});
  for (const f of rest.map(Number)) {
    await renderStill({...common, composition, frame: f, output: path.join(out, 'qc', `f${String(f).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, scale: 0.5});
  }
  console.log('stills done');
} else {
  if (mode === 'final' || mode === 'all') await renderFilm('Final', 'KAZAKHSTAN_35_FINAL.mp4');
  if (mode === 'novoice' || mode === 'all') await renderFilm('NoVoice', 'KAZAKHSTAN_35_NO_VOICE.mp4');
  if (mode === 'clean' || mode === 'all') await renderFilm('Clean', 'KAZAKHSTAN_35_CLEAN.mp4');
  if (mode === 'cover' || mode === 'all') await renderCover();
}
