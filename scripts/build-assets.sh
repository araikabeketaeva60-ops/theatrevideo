#!/usr/bin/env bash
# assets/ (author's recording, stock, piano samples) -> public/ (graded shots, grain, audio stems)
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${PYTHON:-python3}
mkdir -p public/shots public/grain public/audio
"$PY" scripts/audio.py &
audio=$!
"$PY" scripts/shots.py | xargs -0 -P 3 -I{} bash -c '{}'
"$PY" scripts/grain.py
wait $audio
