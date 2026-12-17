#!/usr/bin/env bash
# Derive privacy-safe assets from the original screen recording (original is never modified).
# Crop 1412x974 @ (405,105): removes browser tabs, URL bar, ChatGPT sidebar and account name.
# Trim at 143.85 s: drops the CapCut end card.
set -euo pipefail
SRC="$1"; OUT="$(dirname "$0")/../public/assets"
CROP="crop=1412:974:405:105"
ffmpeg -v error -y -i "$SRC" -t 143.85 -vf "$CROP,fps=30,format=yuv420p" -c:v libx264 -preset slow -crf 12 -g 15 -an "$OUT/screen.mp4"
still() { ffmpeg -v error -y -ss "$2" -i "$SRC" -frames:v 1 -vf "$CROP" "$OUT/$1.png"; }
still s_empty 17.30          # empty ChatGPT window, cursor in input
still s_wrong_answer 15.50   # generic answer to «Абай Күз ҚМЖ жаса»
still s_prompt_fields 62.80  # Сынып / Пән / Тақырып / Оқу мақсаты / Сынып ерекшелігі
still s_prompt_time 67.50    # Уақыт: 45 минут
still s_prompt_list 111.00   # tasks 1–6
still s_prompt_format 135.50 # Кесте түрінде… [тексеру керек]
still s_result 143.75        # real AI result (last clean frame before CapCut card)
