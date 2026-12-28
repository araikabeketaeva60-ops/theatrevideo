# theatrevideo — «Сол үш оқушы қол көтерді. Қалғаны ше?» (2-бөлім)

Instagram Reels, 1080×1920, 30 fps, 32,8 с. Remotion + FFmpeg + Python.

## Сборка

```bash
npm install
pip install numpy scipy
./scripts/prepare_media.sh /path/to/IMG_0878.mp4   # видео, голос, музыка, SFX, SRT
./scripts/render.sh                                # reels_final / reels_clean / reels_cover → out/
npx remotion studio                                # правка в браузере
```

Готовые файлы лежат в `out/`. Исходная съёмка в git не хранится (репозиторий публичный).
Если Chrome установлен отдельно, укажите путь: `CHROME=/path/to/chrome ./scripts/render.sh`.

## Где что менять

| Файл | Что внутри |
| --- | --- |
| `src/edit.json` | монтажный лист: фразы исходника в кадрах |
| `src/timeline.ts` | границы планов (привязаны к словам), субтитры, моменты переворота чашек |
| `src/theme.ts` | цвета, шрифт Manrope, кривые анимации |
| `src/components/Cups3D.tsx` | сцена с семью чашками (3D-графика, не съёмка) |
| `src/components/SoundDesignLayer.tsx` | расстановка звуков по кадрам |
| `scripts/build_audio.py` | музыка 96 BPM и SFX, синтезированы с нуля; ducking |
| `scripts/finish.py` | мастеринг −14 LUFS и кодирование |
