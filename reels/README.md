# «Биыл мен бір нәрсені өзгертемін» — Instagram Reels (Remotion)

1080×1920, 30 fps, ~37 с.

```
npm install
pip install numpy scipy mido opencv-python-headless
apt-get install fluidsynth fluid-soundfont-gm
./prepare.sh SOURCE.mp4          # public/ ішіндегі ассеттер
node render.mjs out/reel.mp4     # CHROME_PATH – қосымша
```

- `src/edl.json` — монтаж кестесі (бастапқы видеоның секундтары)
- `src/Reel.tsx` — кадр, типографика, карточкалар, финал
- `audio/mix.py` — дауыс өңдеу, музыка, foley, −14 LUFS
- `prepare_author.py` — логотипті тазалау, жеңіл denoise, түс

## Материалдар
| Ассет | Дереккөз | Лицензия |
|---|---|---|
| Ноутбукты ашу / жабу | Mixkit 42653 (ашу — сол клиптің кері ойнатылуы) | Mixkit Stock Video Free License |
| Теру | Mixkit 4938 | Mixkit Stock Video Free License |
| Outfit Qazaq | Tim2190/KZ_Cyrillic_free_fonts | SIL OFL 1.1 |
| Музыка, foley | осы жобада жазылған (`audio/mix.py`), FluidR3 GM | өз туындымыз |

Бастапқы видео, аудио және рендер git-ке салынбайды.
