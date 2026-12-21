# AI PROMPT — Viral Reels (Remotion)

Мұғалімдерге арналған «бір сөйлем» лайфхагы туралы премиум Instagram Reels.
Нәтиже: `../AI_PROMPT_VIRAL_REELS_FINAL.mp4` — 1080×1920, 30 fps, H.264 + AAC 320k, -14 LUFS.

## Құрылым

```
reels/
├─ public/
│  ├─ media/source_IMG_0573.mp4   бастапқы түсірілім (өзгертілмейді)
│  ├─ media/talking.mp4           монтаждалған + цветокоррекция (build_media.py жасайды, git-ке кірмейді)
│  ├─ media/voice.wav             тазартылған дауыс
│  ├─ media/music.wav             синтезделген фондық музыка (авторлық құқықсыз)
│  └─ sfx/*.wav                   синтезделген дыбыстық эффектілер
├─ tools/
│  ├─ edl.py            монтаж шешімдері: қай үзінді қалады, не айтылды
│  ├─ align.py          сөздерді дауыспен дәл туралау (torchaudio MMS forced alignment)
│  ├─ words_aligned.json  туралау нәтижесі (кэш)
│  ├─ build_media.py    FFmpeg: кесу, цветокоррекция, дауысты тазалау, src/timeline.json
│  ├─ make_audio.py     SFX + музыка синтезі
│  ├─ stills.mjs        тексеру үшін жеке кадрлар
│  └─ finalize.sh       соңғы дыбыс мастеринг (-14 LUFS) + faststart
└─ src/
   ├─ Main.tsx  Root.tsx  theme.ts  cues.ts (барлық оқиғалар сөз уақыттарынан есептеледі)
   ├─ components/
   │  ViralHook · ChatGPTInterface · TypewriterAnimation · PromptHighlight · QuestionCards3D
   │  DynamicCaptions · BeforeAfterComparison · TestPaperTransformation · BookmarkAnimation
   │  FinalCTA (+ ShareAnimation) · SoundEffects · TalkingHead · ContextCards · Worksheet …
   └─ scenes/  BeforeScene (жалпылама промпт) · SmartChatScene (лайфхак → 3 сұрақ → нәтиже)
```

## Қайта құрастыру

```bash
npm install
python3 tools/build_media.py      # talking.mp4, voice.wav, src/timeline.json
python3 tools/make_audio.py       # sfx + music (қажет болса)
npm run studio                    # Remotion Studio-да өңдеу
npm run render                    # out/render.mp4
tools/finalize.sh                 # ../AI_PROMPT_VIRAL_REELS_FINAL.mp4
```

Монтажды өзгерту: `tools/edl.py`-дағы уақыттарды түзетіп, `python3 tools/align.py public/media/source_IMG_0573.mp4`
(torch керек), содан кейін `build_media.py`. Анимация мен дыбыстар `src/cues.ts` арқылы сөздерге байланған,
сондықтан олар өздігінен жаңа таймингке ереді.

Python тәуелділіктері: numpy, scipy (дыбыс), torch + torchaudio (тек align.py үшін).
Қаріптер: Montserrat және Inter (@fontsource, қазақ әріптерінің бәрі бар).
