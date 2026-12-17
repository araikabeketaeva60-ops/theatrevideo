// Export the burned-in subtitles as SRT (same paging as the video).
import fs from 'node:fs';
import {paginate, toSrt} from '../src/subtitles.ts';
const tl = JSON.parse(fs.readFileSync(new URL('../src/data/timeline.json', import.meta.url)));
const out = process.argv[2] ?? 'output/ARAI_QMJ_FORMULA_SUBTITLES.srt';
fs.writeFileSync(out, toSrt(paginate(tl.cues)), 'utf8');
console.log('wrote', out);
