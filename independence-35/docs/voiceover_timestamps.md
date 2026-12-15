# Voice-over — timestamped narration script

Narrator: Kazakh (kk). Current track: Meta MMS-TTS `facebook/mms-tts-kaz`, processed for a deeper, warmer read (tools/make_voiceover.py). For a human recording, use the speech-in times below: record each line as its own file (48 kHz WAV), name it `public/audio/vo/<id>.wav` (keep about 0.4 s of silence before the speech), then run `python3 tools/make_voiceover.py --durations-only` and re-render. The timeline lines up each file automatically.

Direction: deep, dignified and controlled. Leave the pauses. Never speak over the anthem (00:07–00:12) or the original speech (00:50.0–00:53.2).

| ID | Scene | Speech in | Speech out | Text | Whisper back-check (similarity) |
|---|---|---|---|---|---|
| vo01 | 01 | 00:01.20 (f36) | 00:02.05 (f61) | Тәуелсіздік… | 0.727 |
| vo02 | 01 | 00:03.60 (f108) | 00:05.92 (f178) | Бұл – тарихтың бір парағы ғана емес. | 0.831 |
| vo03 | 03 | 00:15.80 (f474) | 00:19.45 (f583) | Бұл – бабалар аңсаған азаттықтың ақиқаты. | 0.923 |
| vo04 | 03 | 00:20.30 (f609) | 00:24.60 (f738) | Бұл – көк байрақ астында қанат жайған ұрпақтың асқақ арманы. | 0.842 |
| vo05 | 04 | 00:30.40 (f912) | 00:31.47 (f944) | Отыз бес жыл… | 0.818 |
| vo06 | 04 | 00:43.80 (f1314) | 00:47.93 (f1438) | Отыз бес жылдық тағылым. Отыз бес жылдық жасампаздық. | 0.971 |
| vo07 | 05 | 00:53.60 (f1608) | 01:00.04 (f1801) | Бүгін біз тарихты еске алып қана қоймаймыз. Біз оның жалғасын жазып келеміз. | 0.903 |
| vo08 | 05 | 01:00.50 (f1815) | 01:05.49 (f1965) | Өйткені Тәуелсіздіктің ертеңі – бүгінгі ұрпақтың қолында. | 0.936 |
| vo09 | 06 | 01:14.90 (f2247) | 01:19.11 (f2373) | Бір ел. Бір рух. Бір мәңгілік мұрат. | 0.848 |
| vo10 | 07 | 01:20.60 (f2418) | 01:23.20 (f2496) | Тәуелсіздігіміз тұғырлы болсын! | 0.806 |

Edit the start times in `src/config/timeline.ts` → `VO_SPEECH_AT`.
