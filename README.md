# AI_QATE_02 — «ЖИ-ге қате жазып келіппін. 2-бөлім»

Instagram Reels, Remotion + React. 1080×1920, 60 fps, ≈32 с.

```bash
npm install
bash scripts/prepare.sh path/to/IMG_0817.mp4   # видео (CFR 60, цвет) + очистка голоса
python3 scripts/audio.py                       # нужен numpy, scipy, soundfile: монтаж голоса, музыка, SFX
npm run render                                 # -> out/AI_QATE_02_PREMIUM_REELS.mp4
npm run studio                                 # предпросмотр
```

- `src/cuts.json` — склейки исходника (секунды). От них считается весь тайминг.
- `src/lib.ts` — `T`: ключевые моменты, привязанные к словам; цвета и шрифты.
- `src/components/DynamicSubtitles.tsx` — слова субтитров с таймкодами исходника.
- Музыка и все звуки синтезированы кодом в `scripts/audio.py`, сторонних сэмплов нет.
- Шрифты Montserrat и Inter — лицензия OFL.
- Готовый ролик: `release/AI_QATE_02_PREMIUM_REELS.mp4`. Исходное видео и отдельная дорожка голоса в репозиторий не входят (`.gitignore`).
