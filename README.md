# QARSAQBAEV THEATRE — «Тастамашы, ана» trailer

A cinematic 40-second Instagram Reels trailer for the media project
**«Шымылдық артында»**, built with [Remotion](https://www.remotion.dev)
(React + TypeScript) and rendered in the cloud by GitHub Actions.

| | |
|---|---|
| Composition | `TheatreTrailer` (cover: `ReelsCover`) |
| Format | 1080 × 1920 (9:16), 30 fps, 40 s = 1200 frames |
| Video | H.264 MP4, yuv420p |
| Audio | AAC 320 kb/s, 48 kHz stereo, mastered to −14 LUFS, true peak ≤ −1.5 dBTP |

## Get the video on your iPhone

**Easiest: the release link.** Open the repository on github.com → **Releases** →
**Latest trailer render** → tap `qarsaqbaev-trailer.mp4`. It plays in Safari;
tap **Share → Save Video** to put it in Photos.

**From the workflow artifact.** **Actions** tab → **Render video** → newest run (green ✓).
Scroll to **Artifacts** → tap `qarsaqbaev-trailer-N`. A `.zip` downloads; open it in
the **Files** app (tap it to unzip), then long-press the MP4 → **Share → Save Video**.
The zip also holds the Reels cover (`qarsaqbaev-reels-cover.jpg`).

**Re-render without changes:** Actions → Render video → **Run workflow**.
A render takes about 10–20 minutes.

## Change something from the iPhone

Edit a file on github.com (pencil ✏️ icon) and tap **Commit changes**. The video re-renders automatically.

| What | File |
|---|---|
| All text, colours, image list, sound-effect cues, mix levels | `src/config.ts` |
| Scene timing / sync points (seconds) | `src/timing.json` ¹ |
| Visual design of each scene | `src/scenes.tsx`, `src/fx.tsx` |

¹ The music is composed against these times. After changing them, the soundtrack needs
regenerating (`python3 scripts/generate-audio.py`); ask Claude to do it for you.

## Storyboard

| Time | Scene | Text |
|---|---|---|
| 0–5 s | Black → velvet curtain, narrow golden spotlight, dust | Әр сахнаның өз сыры бар… |
| 5–10 s | Empty stage, chair, spotlight switches on | Әр кейіпкердің өз тағдыры бар… |
| 10–15 s | Script pages, notes, pen; pages turn | Ал кейбір тағдырлар үнсіз қалмауы керек… |
| 15–22 s | Lonely child → silence → title over mother & child | Тастамашы, ана |
| 22–32 s | Monumental metallic 77, moving spotlights | 77 күн · Бір команда · Бір спектакль |
| 32–40 s | Curtains open, logo, climax, fade to black | QARSAQBAEV THEATRE · ШЫМЫЛДЫҚ АРТЫНДА · ЖУЫРДА |

## Sound

The whole soundtrack is **original**, synthesised from code by `scripts/generate-audio.py`
(no samples, no existing music): melancholic piano, cello and violin lines, pads,
orchestral percussion, plus separate layers for the clock, heartbeat, booms, bass
impacts, risers, reverse risers, whooshes, paper, page turns, theatre ambience,
spotlight, golden shimmer, velvet curtain and reverb tails. Each layer is placed
frame-accurately in `src/AudioMix.tsx` from the cue list in `src/config.ts`.

## Assets

`public/assets/images` — storyboard panels, mother & child (from the poster, without its lettering) and the logo.
`public/assets/audio` — generated WAV stems. `public/fonts` — Cormorant Garamond and Montserrat
(SIL Open Font License), both with full Kazakh Cyrillic (Ә Ғ Қ Ң Ө Ұ Ү І Һ).
All lettering is rendered as live text, never baked into images.

## Commands (cloud session or computer)

```bash
npm ci
npm run studio      # live preview
npm run typecheck   # TypeScript
npm run qc          # text / fonts / assets / timing check (needs: pip install fonttools brotli)
npm run render      # → out/qarsaqbaev-trailer.mp4 + out/qarsaqbaev-reels-cover.{png,jpg}
npm run audio       # regenerate the soundtrack (needs: pip install numpy scipy)
```

`npm run render` runs
`npx remotion render src/index.ts TheatreTrailer …`, then masters the audio
(ffmpeg two-pass loudnorm) and checks resolution, frame count, duration and loudness.
