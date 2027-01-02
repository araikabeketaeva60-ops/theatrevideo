# Reels: ChatGPT-ден сапалы жауап алудың 3 қадамы

Дайын видео: `ARAI_Reels_ChatGPT_3_qadam.mp4`. Түпнұсқа жазба репозиторийге салынбаған.

```
npm i && mkdir fr
ffmpeg -i SRC.mp4 -vf "fps=30,$(cat grade.txt)" -q:v 2 fr/%05d.jpg
python3 timeline.py
node broll.js K 33; node broll.js P 39; node broll.js G 33
node render.js events events.json
python3 audio.py SRC.mp4          # numpy, scipy -> mix.wav
ffmpeg -i mix.wav -af "volume=4.6dB,alimiter=limit=0.82:attack=4:release=80:level=0" final.wav
node render.js all video.mp4 0 9999
ffmpeg -i video.mp4 -i final.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart out.mp4
```
Мәтін мен уақыт: `comp.html` (`SUB`, `E`), кесу: `timeline.py`. Playwright қажет.
