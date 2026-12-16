// Generates analysis/edit_decision_list.json and output/subtitles_kz.srt from src/config (single source of truth).
import fs from 'node:fs';
import {DURATION_S, FPS, MUSIC, SFX_CUES, SHOTS, TITLES, FINALE} from '../src/config/timeline';
import {FILM_PHRASES, VO_CHUNKS} from '../src/config/voiceover';

const r = (n: number) => Math.round(n * 1000) / 1000;
const tc = (s: number) => {
  const f = Math.round(s * FPS);
  const ss = Math.floor(f / FPS);
  return `00:${String(Math.floor(ss / 60)).padStart(2, '0')}:${String(ss % 60).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`;
};
const edl = {
  title: 'БІЗДІ БІРІКТІРЕТІН БІР ТУ БАР! — Қазақстан Тәуелсіздігіне 35 жыл',
  format: {width: 1080, height: 1920, fps: FPS, duration_s: DURATION_S, frames: Math.round(DURATION_S * FPS)},
  note: 'Times in seconds. src_in/src_out refer to the ORIGINAL camera files (rotation applied). Shots with a dissolve overlap the previous shot by transition length.',
  shots: SHOTS.map((s, i) => {
    const dur = s.end - s.start;
    const phrases = FILM_PHRASES.filter((p) => p.end > s.start && p.start < s.end).map((p) => p.text);
    return {
      n: i + 1, id: s.id, scene: s.scene, source_file: s.source,
      src_in: r(s.srcIn), src_out: r(s.srcIn + dur * s.rate),
      speed: s.rate === 1 ? '100%' : `${s.rate * 100}% (true 60fps slow motion)`,
      timeline_in: r(s.start), timeline_out: r(s.end), timeline_in_tc: tc(s.start), timeline_out_tc: tc(s.end),
      duration: r(dur), voiceover: phrases, transition: s.transition, effects: s.effects,
      camera_move: s.motion, description: s.note,
    };
  }),
  titles: [
    ...TITLES.map((t) => ({id: t.id, text: t.lines.map((l) => l.text).join(t.style === 'split' ? '' : ' / ').trim(), in: t.start, out: t.end, style: t.style})),
    {id: 'FINALE', text: `${FINALE.line1} / ${FINALE.number} / ${FINALE.unit} / ${FINALE.slogan}`, in: FINALE.line1At, out: DURATION_S, style: 'finale'},
  ],
  voiceover: {file: 'public/audio/voiceover_kz.wav (cleaned copy of the user recording)', chunks: VO_CHUNKS, phrases_on_timeline: FILM_PHRASES.map((p) => ({...p, start: r(p.start), end: r(p.end)}))},
  music: MUSIC,
  sound_design: SFX_CUES,
};
fs.writeFileSync('analysis/edit_decision_list.json', JSON.stringify(edl, null, 2));

const srtTime = (s: number) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), sec = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
};
// merge the three split parts of the "Тәуелсіздік — …" sentence into readable subtitle events
const groups: {start: number; end: number; text: string}[] = [];
for (const p of FILM_PHRASES) {
  const prev = groups[groups.length - 1];
  if (prev && prev.text.endsWith('—')) {
    prev.end = p.end; prev.text = `${prev.text}\n${p.text}`;
  } else groups.push({...p});
}
const srt = groups.map((g, i) => `${i + 1}\n${srtTime(g.start - 0.05)} --> ${srtTime(g.end + 0.25)}\n${g.text}\n`).join('\n');
fs.writeFileSync('output/subtitles_kz.srt', srt);
console.log('EDL + SRT written:', SHOTS.length, 'shots,', groups.length, 'subtitle events');
