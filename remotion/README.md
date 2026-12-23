# «50 дайын промпт» Reels (Remotion)
1080×1920, 30 fps, 24 с. Таймлайн: `tools/timeline.py` → `src/timeline.json`.

```bash
npm i && pip install numpy scipy opencv-python-headless onnxruntime
python3 tools/timeline.py
python3 tools/matte.py talk.mp4 modnet.onnx public   # HF: Xenova/modnet, onnx/model.onnx
mkdir -p tmp && python3 tools/audio.py talk.mp4 tmp public/audio.wav
python3 tools/srt.py SUBTITLES_KZ.srt
npx remotion studio src/index.ts                     # алдын ала көру
npx remotion render src/index.ts Reel out/video.mp4 --crf 14
npx remotion still src/index.ts Cover out/cover.png
```
`matte.py` алдында `public/talk` және `public/fg` бумалары болуы керек. Музыка мен SFX толығымен `tools/audio.py` ішінде синтезделеді. Қаріп: Montserrat (OFL).
