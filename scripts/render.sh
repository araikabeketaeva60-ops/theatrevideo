#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out .cache
rm -rf .cache/frames .cache/bundle
npx remotion bundle src/index.ts --out-dir .cache/bundle --log=error
export BUNDLE="$PWD/.cache/bundle"
B=(); [ -n "${CHROME:-}" ] && B=(--browser-executable="$CHROME")
node scripts/render_frames.mjs Reel 0 500 & P=$!
node scripts/render_frames.mjs Reel 500 99999; wait $P
# clean: перерисовываем только кадры, где есть субтитры
for r in $(python3 scripts/subtitle_ranges.py); do node scripts/render_frames.mjs ReelClean "${r%-*}" "${r#*-}"; done
npx remotion render src/index.ts Mix .cache/mix.wav --codec=wav --scale=0.1 "${B[@]}" --log=error
npx remotion still src/index.ts Cover out/reels_cover.png "${B[@]}" --log=error
python3 scripts/finish.py
