# 2027 Life Strategy — Instagram Reels (Remotion)

1080×1920, 30 fps, 36 секунд. Тақырыбы: «Жаңа жылды ChatGPT-мен жоспарлаңыз».

## Іске қосу

```bash
npm install
pip install numpy scipy
scripts/prepare-video.sh IMG_1042.mp4        # түс, 1080×1920, айнаны түзету
python3 scripts/build-audio.py IMG_1042.mp4  # дауыс, музыка, SFX, SRT
npm run studio                               # алдын ала қарау
npm run export                               # out/2027-life-strategy-reels.mp4
```

Ашық репозиторийде автордың бейнесі, дауысы және скриншоты сақталмайды (`.gitignore`).
`public/images/chatgpt-prompt.png` қолмен қойылады: ChatGPT скриншотының промпт бөлігі, пропорциясы 706:785.

## Outfit Qazaq шрифті

`Regular`, `Medium`, `SemiBold`, `Bold` файлдарын `public/fonts/outfit-qazaq/` ішіне салып, `npm run export` іске қосыңыз.
Кодты өзгерту қажет емес. Файлдар болмаса, уақытша Montserrat (OFL) қолданылады және консольге ескерту шығады.

## Қайда не өзгертіледі

| Файл | Мазмұны |
| --- | --- |
| `src/data/edit.json` | Кесу нүктелері (бастапқы бейненің секундтары) |
| `src/data/captions.json` | Субтитр мәтіні мен таймингі |
| `src/BrandTheme.ts` | Түстер, қауіпсіз аймақ, шрифт, easing |
| `src/components/` | VideoLayer, HookScene, PromptReveal, StrategyCards, SubtitleEngine, MotionTypography, AudioLayer, FinalCTA |

`captions.json` ішіндегі `"display": false` жолдары экранда тақырып немесе промпт ретінде көрсетіледі, сондықтан субтитр болып қайталанбайды. SRT файлында олар бар.

Музыка мен SFX `scripts/build-audio.py` ішінде синтезделген, бөгде жазба қолданылмаған.
