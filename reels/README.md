# ARAI MANASQYZY — Premium Reels (Remotion)

1080×1920, 60 fps. Only the speaker's own footage: no B-roll. The edit is driven by `src/edl.json`
(source in/out points); captions are cued from source seconds.

    npm install && pip install numpy scipy fonttools brotli
    bash scripts/build.sh <source.mp4> <workdir>

- `src/` — composition, caption components, design tokens
- `audio/mix.py` — voice chain, original piano score, −14 LUFS master
- `scripts/` — footage grade and reframing, font check, review stills

Source footage and renders are deliberately **not** committed (`public/`, `out/` are ignored).

Credits: piano samples — Salamander Grand Piano V3, Alexander Holm, CC BY 3.0 (via `@audio-samples/piano-velocity4`); font — Inter (OFL).
