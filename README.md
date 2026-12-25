# Қарша қыз және жеті ергежейлі — жаңа жылдық ертегі-фильм

Remotion + Blender (bpy) + FFmpeg. Барлық кейіпкер, музыка және дыбыс эффектілері осы жоба үшін нөлден жасалған.
Балалардың видеолары мен рендер файлдары жеке деректер болғандықтан репозиторийге салынбайды (`.gitignore`).

1. `python blender/tex.py`, `blender/render_chars.py public/ch <кейіпкер-қимыл>…`, `blender/scenes.py public/sc <сахна>`
2. `scripts/prep.sh <видеолар> public/v` — тұрақтандыру, шу азайту, түс
3. `scripts/track.py`, `scripts/assets.py`, `scripts/audio.py <видеолар> public/mix.wav`
4. `npx remotion render src/index.ts Film out/film.mp4`
