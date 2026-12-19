# REELS — «Мұғалімнің сенбісі — демалыс емес»

Дайын видео: `output/Mugalimnin_senbisi_reels.mp4`
1080×1920 (9:16) · 30 fps · H.264 High · AAC 320 kbps · 28.97 с · −14 LUFS · watermark жоқ

## Жоба құрылымы
| Файл | Міндеті |
|---|---|
| `scripts/edit.py` | Монтаж кесінділері (EDL): ұзақ кідірістер қысқартылған, эмоциялық кідірістер сақталған |
| `scripts/landmarks.py` | MediaPipe FaceLandmarker: әр кадрдағы 478 бет нүктесі + уақыт бойынша тегістеу (ретушь жыпылықтамауы үшін) |
| `scripts/look.py` | Табиғи beauty retouch (frequency separation, қызаруды азайту, көз асты, жұмсақ жарық, ерін реңкі, көз айқындығы) + warm cinematic grade |
| `scripts/captions.py` | ARAI брендтік типографикасы: Montserrat + Cormorant Garamond Italic; Deep Navy / Premium Gold / Warm Ivory |
| `scripts/audio.py` | Дауысты тазалау (шу, EQ, de-ess, компрессия), монтаж, авторлық фортепиано музыкасы (процедуралық синтез, авторлық құқық мәселесі жоқ), нәзік foley, ducking, EBU R128 |
| `scripts/render.py` | Монтаж + ретушь + грейд + виртуалды камера (punch-in / slow push-in) + субтитр → MP4 |

## Іске қосу
```bash
pip install faster-whisper mediapipe opencv-python-headless scipy numpy pillow fonttools brotli
apt-get install -y libegl1 libgles2   # MediaPipe үшін (Linux)
curl -LO https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
cd scripts
python3 landmarks.py SRC.mp4 ../face_landmarker.task lm.npy
python3 audio.py SRC.mp4 final_audio.wav /tmp
python3 render.py SRC.mp4 lm.npy final_audio.wav ../output/Mugalimnin_senbisi_reels.mp4
```
`render.py` ішіндегі `FLIP=True`: бастапқы селфи айналы түсірілген, сондықтан кадр аударылады (постер мен логотип жазуы дұрыс оқылады). Айналы нұсқа керек болса `FLIP=False`.

Қаріптер SIL Open Font License бойынша таратылады (`fonts/OFL-*.txt`).
