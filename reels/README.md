# ARAI MANASQYZY — Premium Reels (Remotion)

1080×1920, 60 fps. The edit is driven by `src/edl.json` (source in/out points); captions are cued from source seconds.

    npm install && pip install bpy numpy scipy pillow fonttools brotli
    bash scripts/build.sh <source.mp4> <workdir>

- `src/` — composition, caption components, design tokens
- `broll/` — notebook / pen shots, modelled in Blender Cycles (no stock, no generated people)
- `audio/mix.py` — voice chain, original piano score, pen foley, −14 LUFS master
- `scripts/` — footage grade, B-roll finishing, font check, review stills

Source footage and renders are deliberately **not** committed (`public/`, `out/` are ignored).

Credits: piano samples — Salamander Grand Piano, Alexander Holm (via `@audio-samples/piano-velocity4`); wood and paper textures — ambientCG (CC0); fonts — Inter, Caveat (OFL).
