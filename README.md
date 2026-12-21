# QARSAQBAEV THEATRE: «Алғашқы дайындық» Reels teaser

A 45-second Instagram Reels teaser (1080×1920, 30 fps) built in Remotion from the
first rehearsal footage.

Output: `out/QARSAQBAEV_THEATRE_FIRST_REHEARSAL.mp4`

## Structure (frames @ 30 fps, music at 100 BPM, 1 bar = 72 f)

| Time        | Scene                                    | File                       |
|-------------|------------------------------------------|----------------------------|
| 00:00–00:03 | Hook: clock, spotlight, flash cuts, title | `src/scenes/Hook.tsx`      |
| 00:03–00:08 | 3D script book, page flips, macro DOF     | `src/scenes/Story.tsx`     |
| 00:08–00:15 | Paper→video, split screen, 3 "firsts"     | `src/scenes/Rehearsal.tsx` |
| 00:15–00:22 | Real voices, focus pull, slow-mo, masks   | `src/scenes/Character.tsx` |
| 00:22–00:32 | Beat-synced montage: Ізденіс/Еңбек/Сезім/Сенім | `src/scenes/Work.tsx` |
| 00:32–00:39 | Climax composite: group, faces, light, pages | `src/scenes/Climax.tsx` |
| 00:39–00:45 | Curtain, logo, ПРЕМЬЕРАҒА ДАЙЫНДЫҚ, ЖУЫРДА | `src/scenes/Finale.tsx`  |

* All on-screen copy: `src/content.ts`. **Add the play's real title and script
  lines there** (`scriptTitle`, `scriptExcerpts`); they then appear on the
  script cover and pages. While empty, the pages show only out-of-focus ink lines,
  so no script text is invented.
* Effects (grain, spotlight, haze, particles, film burn, light leaks, metallic 3D
  type, curtain, paper): `src/fx/`.
* Sound: `scripts/compose_audio.py` synthesises the original orchestral score and
  every SFX (clock, paper, curtain, spotlight, whoosh, impacts, riser, heartbeat).
  No samples are used, so there are no copyright issues. The mix and ducking under
  the students' real voices are in `src/SoundDesign.tsx`. No voice-over.

## Build

```bash
npm install
scripts/prepare_clips.sh /path/to/raw/footage   # → public/clips/IMG_06xx.mp4
python3 scripts/compose_audio.py public/audio   # (already committed)
node scripts/fetch_fonts.js                     # (already committed)
npm run studio                                  # preview
npm run render                                  # → out/QARSAQBAEV_THEATRE_FIRST_REHEARSAL.mp4
```
