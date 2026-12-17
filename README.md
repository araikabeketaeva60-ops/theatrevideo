# QARSAQBAEV THEATRE — «Шымылдықтың ар жағында» (Backstage EP01)

A 42-second cinematic Instagram Reels trailer (1080×1920, 30 fps, H.264), cut from rehearsal footage.

## Pipeline
| Step | File | What it does |
|---|---|---|
| Timeline | `src/timeline.json` | Every shot (source, in-point, speed / speed ramp, reframe, push-in) and every caption, frame-accurate. One file drives both FFmpeg and Remotion. |
| Clips | `scripts/prep_clips.py` | FFmpeg: cut, 60→30 fps slow motion, speed ramps, 9:16 reframing, colour grade (burgundy shadows, gold highlights, soft contrast, film grain). |
| Sound | `scripts/make_audio.py` | Original score and sound design synthesised from scratch (no samples, so nothing to license), plus the rehearsal's own sound at 0:17. Mastered to −14 LUFS, −1.4 dBFS peak. |
| Composition | `src/Trailer.tsx` | Remotion: push-ins, parallax, beat-synced punch-ins, whip motion blur, light leaks, vignette, gold typography reveals, end card. |
| Build | `scripts/build.sh <videos dir>` | Runs everything and writes `out/QARSAQBAEV_THEATRE_BACKSTAGE_EP01.mp4`. |

Fonts: Cormorant Garamond and Montserrat (SIL OFL), both with full Kazakh Cyrillic.
Source videos are read only and never modified. Generated media (`public/clips`, `public/audio`, `out/`) is git-ignored.
