# «35 жыл. Бір ел. Бір рух.» — cinematic Reels film

A 90-second cinematic short for the 35th anniversary of the Independence of Kazakhstan.
Event: «Тәуелсіздік – 35 жылдық тағылым, мәңгілік мұрат!» · Абдолла Қарсақбаев атындағы орта мектеп · 2026

**Deliverables**
- `output/Independence_35_Cinematic_Reels.mp4`: 1080×1920, 30 fps, 2700 frames, H.264 + AAC 48 kHz, −14 LUFS
- `output/Independence_35_Cover.png`: 1080×1920 Reels cover
- `docs/footage_manifest.md`: footage inventory, quality ratings and selections
- `docs/timeline.md` / `docs/timeline.json`: the full shot list, with VO and SFX cues
- `docs/voiceover_timestamps.md`: narration script with timestamps (also a guide for re-recording with a human narrator)
- `docs/audio_assets_and_licensing.md`: audio assets and licensing

## Structure
```
src/
  config/      timeline.ts (EDIT HERE), footage.ts, theme.ts, fonts.ts, narration.json, audio_cues.json, vo_durations.json
  components/  SmartVideoCrop, MetallicGoldText, CinematicTitle, GoldenParticles, FilmGrain, LightSweep (+LightLeaks, LightRays, LensFlare),
               KazakhOrnament, CinematicTransition, CinematicGrade, AudioDucking, ShotTrack, grades
  scenes/      IntroScene, FlagCeremonyScene, BackstageScene, PerformanceScene, AwardScene, ClimaxScene, FinalTitleScene
  Composition.tsx, Cover.tsx, Root.tsx
public/        videos/ (preprocessed), audio/ (score, sfx, vo), fonts/, assets/
tools/         preprocess.sh, make_score.py, make_voiceover.py, vo_select.py, qc-stills.mjs, export-docs.mjs, finalize.sh
```

## Rebuild from scratch
```bash
npm install
tools/preprocess.sh <folder-with-IMG_*.mp4> public/videos   # stabilize, upscale, normalize
python3 tools/make_score.py                                  # original score + SFX
python3 tools/make_voiceover.py                              # Kazakh narration (needs torch + transformers)
export REMOTION_BROWSER=/path/to/chrome-headless-shell       # optional; otherwise Remotion downloads one
npx remotion render src/index.ts Independence35 output/raw_render.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k
tools/finalize.sh output/raw_render.mp4 output/Independence_35_Cinematic_Reels.mp4   # −14 LUFS / −1 dBTP
npx remotion still src/index.ts Cover output/Independence_35_Cover.png
npm run studio    # interactive editing
```
Change anything (shots, in-points, crops, speeds, titles, VO times, SFX, levels) in `src/config/timeline.ts`.
On load, the Root runs `validateTimeline()`, which rejects bad scene totals, gaps or overlaps, and line splits that change the spelling of a title.
