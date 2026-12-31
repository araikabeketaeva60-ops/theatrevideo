# theatrevideo

«2027 жылы өзіме берген үш уәдем» — Instagram Reel, 1080×1920, 30 fps, 25.2 s, built with Remotion.

## Structure

- `src/timeline.json` — the edit: shots, voice placement and subtitle cues (cue times are in source-recording seconds)
- `src/scenes/Scenes.tsx` — hook, three promises, finale, camera moves
- `src/components/` — Typography, PromiseNumber, Subtitle, Transition, ColorGrading, AudioMix
- `scripts/build-assets.sh` — cuts and grades the clips, builds the voice, music and foley stems
- `scripts/render.sh` — renders and normalises loudness to −14 LUFS

## Rebuild

Media is not committed. Put these files in `assets/` first:

- `source/author.mp4` — the author's recording
- `stock/{writing-4953,book-50731,tea-100252,window-3977}.mp4` — 720p files from Mixkit (number = clip id)
- `piano/*.ogg` — the `audio/` folder of the npm package `@audio-samples/piano-velocity5`

```sh
npm install
pip install numpy scipy
npm run assets
npm run render   # out/2027-ush-uade.mp4
```

## Credits

- Stock clips: Mixkit, Mixkit Stock Video Free License
- Piano samples: Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0. The score itself is original.
- Fonts: Noto Serif and Inter, SIL OFL. (Playfair Display and Manrope lack some Kazakh letters.)
