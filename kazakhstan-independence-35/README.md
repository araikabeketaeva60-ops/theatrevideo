# БІЗДІ БІРІКТІРЕТІН БІР ТУ БАР!
### Қазақстан Тәуелсіздігіне 35 жыл — национальный кинематографический ролик (Instagram Reels)

Проект Remotion + React + TypeScript + FFmpeg. 1080×1920, 30 fps, 38 с, H.264 / yuv420p / AAC 48 kHz,
−14 LUFS integrated, true peak ≤ −1 dBTP, faststart.

## Готовые файлы (`output/`)

| Файл | Что это |
|---|---|
| `KAZAKHSTAN_35_FINAL.mp4` | Основная версия: голос, музыка, звуковой дизайн, титры |
| `KAZAKHSTAN_35_NO_VOICE.mp4` | Музыка + SFX + титры, без диктора (музыка без дакинга) |
| `KAZAKHSTAN_35_CLEAN.mp4` | Голос + музыка + SFX, без текстовых надписей |
| `KAZAKHSTAN_35_COVER.png` | Обложка Reels 1080×1920 (кадр IMG_0314) |
| `subtitles_kz.srt` | Субтитры по фактической озвучке |
| `../analysis/edit_decision_list.json` | Монтажная карта (EDL) |

## Структура

```
analysis/            source_metadata.json, contact_sheets/, edit_decision_list.json
public/footage/      градуированные прокси 1080×1920 60 fps (создаются скриптом)
public/audio/        очищенный голос, музыка, SFX, звук площадки (создаются скриптом)
public/fonts/        Noto Sans 700/800 + Cormorant Garamond 500–700 (OFL), полный казахский алфавит
scripts/             prepare_media.sh, grade_filters.sh, make_sfx.py, render.mjs, export_edl.ts
src/config/          timeline.ts (ВСЕ склейки, титры, музыка, SFX), voiceover.ts, colors.ts
src/scenes/          Hook … GrandFinale — 8 сцен
src/components/      VideoLayer, CinematicText, GoldTitle, Titles, FilmGrain, AudioDesign, fonts
```

## Запуск с нуля

Требуется Node 18+, FFmpeg/FFprobe, Python 3 + numpy.

```bash
npm install
# положить оригиналы (не изменяются):
#   analysis/src_IMG_0310.mp4 … src_IMG_0315.mp4|mov
#   analysis/voiceover_kz_original.m4a   (голос диктора, mp3/wav/m4a)
#   analysis/music_original.mp3          (музыка)
npm run prepare-media     # прокси + цветокоррекция + обработка голоса + SFX
npm run studio            # интерактивный предпросмотр / редактирование
npm run render:all        # FINAL, NO_VOICE, CLEAN, COVER + EDL/SRT
```

Отдельно: `npm run render:final`, `render:novoice`, `render:clean`, `cover`, `npm run edl`.
`node scripts/render.mjs stills Final 120 600` — контрольные кадры в `output/qc/`.
Браузер: скрипт ищет `chrome-headless-shell` в `/opt/pw-browsers`; иначе Remotion скачает свой
(или задайте `REMOTION_BROWSER=/path/to/chrome`).

## Как редактировать

* **Склейки / кадры** — `SHOTS` в `src/config/timeline.ts`: `srcIn` (секунда исходника), `rate`
  (0.5 = настоящее 60 fps slow motion), `start/end` на таймлайне, `fadeIn` (растворение), `motion`
  (push-in / pull-out / сдвиг, точка трансформации).
* **Титры** — `TITLES` и `FINALE` там же: текст, время, вертикаль `y` (0–1), размер, цвет (white/gold).
* **Голос** — `src/config/voiceover.ts`. Голос не ускоряется и не меняется: он лишь разложен на 4 фрагмента,
  разрезанных в естественных паузах, чтобы дать «воздух» перед «Бірақ…» (+0,7 с) и «Бір халық» (+0,6 с) и
  перед «Менің елім» (+0,4 с). Фразы измерены через silencedetect (13 сегментов = 11 фраз сценария).
* **Музыка** — `MUSIC` и `MUSIC_LEVELS` (уровни «open» / «duck» по секциям). Монтаж трека:
  интро 0 с → 0,3 с фильма (мелодия вступает ровно на раскрытии флага, low-pass → полный спектр);
  бридж 166,9 с → 14,0 с (кроссфейд в долю); сильная доля финальной части 175,52 с → «Бір халық» (22,62 с);
  естественный финальный удар трека → появление «35» (34,07 с).
* **Звуковой дизайн** — `SFX_CUES`: ветер, rumble, impacts, whoosh, riser, boom, shimmer
  (синтезированы `scripts/make_sfx.py`, без сторонних сэмплов) + тихий оригинальный звук площадки.
* **Цветокоррекция** — `scripts/grade_filters.sh` (отдельная цепочка FFmpeg на каждый файл:
  денойз hqdn3d, экспозиция/гамма, баланс белого, тёмно-синие тени, тёплые света, мягкая S-кривая),
  затем `npm run prepare-media`.
* **Палитра / анимация** — `src/config/colors.ts` (#00AFCA, #101C30, #D6B57A, #F5F5F5).

## Мастеринг

`scripts/render.mjs` рендерит Remotion (PNG-кадры → x264 CRF 18, preset slow, yuv420p, BT.709),
затем двухпроходный FFmpeg `loudnorm` (I −14, TP −1.5, linear) → AAC 320k 48 kHz, `+faststart`, видео копируется без перекодирования.

## Принципы, соблюдённые в проекте

* Только реальные кадры шести исходников; оригиналы не изменяются (работа идёт с копиями/прокси).
* Только оригинальный голос пользователя: без TTS, без изменения тембра/темпа, без удаления пауз.
* Музыка — только файл пользователя. Никаких скачанных записей.
* Титры не перекрывают лица детей, солнце, орла и орнамент флага; учтены безопасные зоны Reels.
* Шрифты проверены на Ә Ғ Қ Ң Ө Ұ Ү Һ І (Manrope отклонён — нет Ә, Ғ, Қ, Ң, Ұ).
