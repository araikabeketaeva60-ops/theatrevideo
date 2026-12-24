# theatrevideo — «Оқу мақсаты vs Сабақ мақсаты» Reels

Remotion (React + three.js) жобасы: 1080×1920, 30 fps, ≈41 с.

## Рендер
```bash
npm install
npx remotion studio                         # алдын ала қарау
npx remotion render src/index.ts Reel out/reel.mp4 --gl=swangle --crf=16
```
Репозиторий ашық болғандықтан `public/frames` (кадрлар) мен `public/mix.wav` (дауыс) git-ке салынбаған, оларды төмендегі қадамдармен бастапқы видеодан қайта жасау керек.

## Дайындау қадамдары (`$S` — жұмыс қалтасы, `$V` — бастапқы видео)
1. `ffmpeg -i $V -ar 48000 $S/an/a48.wav`; модельдер: `$S/m/df` (soniqo/DeepFilterNet3-ONNX), `$S/m/rvm/p.onnx` (sentientsai/rvm-mobilenetv3, 720x1280)
2. `cd $S && python3 <repo>/pipeline/denoise.py` — шу тазалау
3. `cd pipeline && python3 voice.py $S` — дауысты қиып жинау, EQ, компрессор
4. `python3 frames.py $S $V` — түс, адам маскасы, бас трекингі
5. `python3 refine.py && python3 refine_left.py` — маска шетін тазалау
6. `python3 audio.py $S` — музыка, SFX, ducking, мастеринг → `public/mix.wav`

## Негізгі файлдар
- `pipeline/cuts.py` — монтаж тізімі (бастапқы таймкодтар)
- `src/keys.json` — анимация мен SFX ортақ кадрлары
- `src/captions.ts` — субтитрлер
- `src/Reel.tsx`, `src/three.tsx`, `src/ui.tsx` — сахналар, 3D нысандар, интерфейс
