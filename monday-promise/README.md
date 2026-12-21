# «Дүйсенбіден бастап…» — Instagram Reels (Remotion)

1080×1920, 30 fps, H.264 + AAC, ~49 сек. Барлық графика, 3D анимация, музыка және дыбыс эффектілері кодпен жасалған (сыртқы материал жоқ, авторлық құқық мәселесі жоқ).

## Құрылым

| Файл | Мазмұны |
|---|---|
| `tools/edit.json` | Бастапқы видеодан алынатын үзінділер (паузалар мен қайталау алынған) |
| `tools/make_edit.py` | Монтаж: кесу, шуды тазарту, дауыс EQ/компрессия, жылы cinematic грейдинг, 1080×1920 |
| `tools/make_audio.py` | 19 дыбыс эффектісі + lo-fi/piano музыка синтезі, сөйлеу кезінде авто-ducking |
| `tools/make_srt.py` | `src/timeline.ts`-тен SRT субтитр |
| `src/timeline.ts` | Сөздердің нақты таймкодтары (Whisper large-v3 + энергия талдауы) |
| `src/ui/Camera.tsx` | Digital zoom / punch-in, freeze-frame, desaturation, жылы реңк, vignette |
| `src/ui/Subtitles.tsx` | Word-by-word субтитр (blur-to-sharp, spring, алтын highlight + underline) |
| `src/ui/Sound.tsx` | Дауыс, музыка және сөзге синхрондалған SFX |
| `src/scenes/*` | Hook, Promises (сағат/кітап/ноутбук), Wednesday, Decret, Teachers, Method, CTA |
| `src/Cover.tsx` | Обложка |

## Қайта жинау

```bash
npm install
python3 tools/make_edit.py /path/to/IMG_0613.mp4   # public/base.mp4, voice.wav
python3 tools/make_audio.py                        # public/music.wav, public/sfx/
npx remotion studio                                # preview
npx remotion render MondayPromise out/Monday_Promise_raw.mp4 --crf=17
ffmpeg -i out/Monday_Promise_raw.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 256k Monday_Promise_Final.mp4
npx remotion still MondayPromiseCover Monday_Promise_Cover.png
python3 tools/make_srt.py Monday_Promise_Subtitles.srt
```

Python тәуелділіктері: `numpy scipy` (+ транскрипция үшін `faster-whisper`).
