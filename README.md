# Абай — «Қыс» × Veo · Instagram Reels (Remotion)

32 секундтық, 1080×1920, 30 fps, H.264 Reels. Барлық визуал мен дыбыс бағдарламалық түрде жасалған:
жалғыз сыртқы материал — Veo арқылы жасалған 8 секундтық видео (`public/veo.mp4`, бастапқы 720×1280 видео lanczos арқылы үлкейтілген).

## Іске қосу
```bash
npm install
python3 scripts/make_textures.py   # ағаш, қағаз, былғары, кино түйіршігі (numpy/PIL)
python3 scripts/synth_audio.py     # музыка + 27 дыбыс эффектісі (numpy/scipy синтезі)
npm run render                     # Remotion → out/ABAI_QYS_VEO_REELS_FINAL.mp4 (--gl=swangle, Three.js үшін)
scripts/finalize.sh out/ABAI_QYS_VEO_REELS_FINAL.mp4 out/ABAI_QYS_VEO_REELS_FINAL.mp4  # (қаласаңыз) −14 LUFS мастеринг
```
Студия: `npm run studio`.

## Құрылымы
| Уақыт | Көрініс | Компонент |
|---|---|---|
| 0–2 с | Хук: Veo жақын планы, speed ramp, қар жарылысы, 3D типография | `ViralHook.tsx` |
| 2–6 с | 3D кітап, мұқабаның ашылуы, иілген парақтар, «Қыс» беті | `AbaiBook3D.tsx`, `PageFlipAnimation.tsx` |
| 6–12 с | 3D ноутбук, демо AI-интерфейс, промпттың жазылуы, Generate, портал | `Laptop3D.tsx`, `FlowInterface.tsx`, `TypewriterPrompt.tsx`, `AIGenerationEffect.tsx` |
| 12–20 с | Veo видеосы толық 8 с (мәтінсіз), тек кіру кезіндегі портал | `VeoReveal.tsx`, `SnowPortal.tsx` |
| 20–27 с | 3D сынып, интерактивті тақта, Three.js алтын «?» | `Classroom3D.tsx`, `InteractiveBoard.tsx`, `GoldenQuestionMark.tsx` |
| 27–32 с | Three.js 3D бетбелгі CTA, хукқа тұйықталатын соңы | `BookmarkCTA.tsx` |

Ортақ: `SnowParticles.tsx`, `CinematicTransitions.tsx`, `Typography.tsx`, `SoundDesign.tsx` (кадрға дәл дыбыс кестесі), `timeline.ts`.

Интерфейс — көрнекі демонстрация («ДЕМО ИНТЕРФЕЙС» белгісімен), нақты экран жазбасы емес. Кітап — көркем реконструкция, нақты басылым емес.
