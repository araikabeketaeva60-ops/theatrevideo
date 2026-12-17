# ARAI — QMJ FORMULA · «60 секундта ЖИ»

Instagram Reels: **«ҚМЖ жобасы: 1 формула, 6 бөлік»** — Remotion + React + TypeScript + FFmpeg.

## Дайын файлдар (`output/`)

| Файл | Сипаттама |
|---|---|
| `ARAI_QMJ_FORMULA_REELS_A.mp4` | Негізгі нұсқа: озвучка + SFX + фондық музыка |
| `ARAI_QMJ_FORMULA_NO_MUSIC.mp4` | Сол монтаж, музыкасыз (озвучка + SFX) — лицензиялы музыканы Instagram-да қосу үшін |
| `ARAI_QMJ_FORMULA_COVER.png` | Мұқаба 1080×1920 (негізгі мәтін 1080×1350 аймақта) |
| `ARAI_QMJ_FORMULA_SUBTITLES.srt` | Қазақша субтитрлер (видеодағы субтитрлермен бірдей) |
| `ARAI_QMJ_FORMULA_REELS_B.mp4` | **Жасалмады** — B-хук озвучкасы ұсынылмаған (төменде қараңыз) |

Экспорт: H.264 High · 1080×1920 · 30 fps · yuv420p · ~14 Mbps (12–16 VBR) · Rec.709 · AAC 320 kbps 48 kHz · `+faststart`.

## Құрылым

```
src/
  Root.tsx            композициялар: ReelA, ReelNoMusic, (ReelB), Cover
  Reel.tsx            сахналар уақыт сызығы, прогресс, субтитр, аудио
  BrandTheme.ts       түстер, қаріптер, қауіпсіз аймақ, медиа жолдары
  Cover.tsx           Instagram мұқабасы
  subtitles.ts        субтитр беттеу (видео мен SRT үшін ортақ)
  data/timeline.json  озвучка уақыттары мен сахна шекаралары (scripts/process_vo.py жасайды)
  scenes/             Hook, WrongPrompt, FormulaIntro, Part01–06, Result, ExpertPosition, CTA
  components/         Subtitle, GoldHighlight, ProgressBar, AnimatedNumber, ScreenRecording, BrandLogo, …
public/
  assets/             экран жазбасынан алынған қиылған прокси + стоп-кадрлар (жеке ақпаратсыз)
  audio/              voiceover.wav, music_bed.wav, sfx/*.wav
scripts/
  prepare_screen.sh   экран жазбасын қию (қойындылар, URL, аккаунт аты бар панель, CapCut заставкасы алынады)
  process_vo.py       озвучка: ұзақ паузаларды қысқарту, жұмсақ тазалау, −16 LUFS, уақыт картасы
  gen_audio.py        SFX және вокалсыз фондық музыка (кодпен синтезделген, авторлық құқықсыз)
  make_srt.mjs        SRT экспорты
  export.sh           толық render + FFmpeg мастеринг
  preview.mjs         жекелеген кадрларды PNG ретінде алу
```

## Қайта құрастыру

```bash
npm install
scripts/prepare_screen.sh "/жол/экран_жазбасы.mov"
python3 scripts/process_vo.py "/жол/Озвучка.m4a"
python3 scripts/gen_audio.py
npm run studio          # интерактивті preview
scripts/export.sh       # барлық дайын файлдар → output/
```

* Музыканы ауыстыру: `public/audio/music_bed.wav` файлын лицензиялы трекпен ауыстырыңыз (атауы сол күйі), деңгейі шамамен −38 LUFS.
* Логотип: файлды `public/assets/` ішіне салып, `BrandTheme.ts` → `MEDIA.logo` жолын көрсетіңіз (қазір мәтіндік wordmark).
* A/B тест: B-хук озвучкасын `public/audio/voiceover_hook_B.wav` етіп сақтап, `MEDIA.hookB.voiceover` көрсетіңіз да, `Root.tsx` ішіндегі `hookBFrames` (озвучка ұзақтығы, кадр) мен `hookBCues` (субтитр) мәндерін толтырыңыз. Тек хук өзгереді.

Ескерту: Remotion жеке тұлғаларға және шағын командаларға тегін; ірі компаниялар үшін лицензия қажет (remotion.dev/license).
