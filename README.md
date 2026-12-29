# theatrevideo

Reels: «Мұғалімге айтуға болмайтын бір сөйлем бар» (Remotion + FFmpeg).

```bash
npm i && pip install numpy scipy soundfile pyloudnorm opencv-python-headless
python tools/edl.py                                  # кесу тізімі -> src/edl.json
python tools/picture.py SOURCE.mp4 public/video.mp4  # кесу, жарықты теңестіру, түс
python tools/sound.py   SOURCE.mp4 public/mix.wav    # дауыс, музыка, эффектілер
tools/render.sh                                      # out/reel_A.mp4, out/reel_B.mp4
```

Дайын видеолар: `video/reel_A.mp4`, `video/reel_B.mp4`.

Кесу нүктелері — `tools/edl.py`, экрандағы мәтіндер — `src/Reel.tsx`. Бастапқы бейне git-ке салынбайды.
Музыка мен дыбыстар `tools/sound.py` ішінде синтезделеді. Қаріптер: Onest, Lora (SIL OFL).
