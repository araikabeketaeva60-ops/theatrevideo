# -*- coding: utf-8 -*-
"""Forced alignment of the spoken words (torchaudio MMS_FA) -> tools/words_aligned.json

Usage: python3 tools/align.py <source.mp4>
Needs: torch, torchaudio (CPU). The result is cached in words_aligned.json, so the
rest of the pipeline does not need torch.
"""
import json, os, subprocess, sys
import numpy as np
import torch, torchaudio

sys.path.insert(0, os.path.dirname(__file__))
from edl import SEGMENTS, romanize

src = sys.argv[1]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000",
                      "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=False)
labels = bundle.get_labels(star=None)
dictionary = {c: i for i, c in enumerate(labels)}
aligner = bundle.get_aligner()

result = []
for seg_id, s_in, s_out, text in SEGMENTS:
    words = []
    for w in text.split():  # punctuation-only tokens (e.g. "—") stick to the previous word
        if romanize(w) == "" and words:
            words[-1] += " " + w
        else:
            words.append(w)
    roman = [romanize(w) for w in words]
    chunk = torch.from_numpy(audio[int(s_in * 16000):int(s_out * 16000)]).unsqueeze(0)
    with torch.inference_mode():
        emission, _ = model(chunk)
    tokens = [[dictionary[c] for c in r if c in dictionary] for r in roman]
    spans = aligner(emission[0], tokens)
    ratio = chunk.shape[1] / emission.shape[1] / 16000
    for w, sp in zip(words, spans):
        st = s_in + sp[0].start * ratio
        en = s_in + sp[-1].end * ratio
        result.append({"seg": seg_id, "w": w, "s": round(st, 3), "e": round(en, 3)})
        print(f"{seg_id:8s} {st:6.2f} {en:6.2f} {w}")

json.dump(result, open(os.path.join(os.path.dirname(__file__), "words_aligned.json"), "w"),
          ensure_ascii=False, indent=1)
