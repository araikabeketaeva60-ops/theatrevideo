# theatrevideo
.

## QARSAQBAEV THEATRE — Reels trailer

Final video: `output/QARSAQBAEV_THEATRE_trailer.mp4` (1080×1920, 30 fps, 40 s, H.264 + AAC, −13 LUFS).

Project in `trailer/` (Remotion + FFmpeg):
- `src/timeline.json` — the whole edit: shots, voice lines, text, music cues.
- `tools/prep.py` — cuts and colour-grades the shots (FFmpeg) into `public/clips/`.
- `tools/music.py` — the original score, synthesised from scratch (piano, cello, bass, heartbeat).
- `tools/mix.py` — the students' own voices over the score, with ducking and loudness normalisation.
- `src/*.tsx` — gold 3D lettering, light sweeps, gold dust, velvet-curtain finale with the logo.

Rebuild: `cd trailer && npm i && SRC_DIR=<footage dir> python3 tools/prep.py . && python3 tools/music.py . && SRC_DIR=<footage dir> python3 tools/mix.py . && npx remotion render src/index.ts Trailer build/video.mp4`, then mux `build/video.mp4` with `build/audio.wav`.
