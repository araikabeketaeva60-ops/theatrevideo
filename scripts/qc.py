"""
Pre-render quality control. Fails (exit 1) on any problem.

  * every Kazakh text matches the approved wording EXACTLY
  * the fonts contain every character used (Ә Ғ Қ Ң Ө Ұ Ү І ...)
  * every image / audio file referenced in src/config.ts exists
  * scene timing adds up to 40 s and all events sit inside the video

  pip install fonttools brotli && python3 scripts/qc.py
"""
import glob
import json
import os
import re
import sys
import wave

from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
cfg = open("src/config.ts", encoding="utf-8").read()
timing = json.load(open("src/timing.json", encoding="utf-8"))
errors = []
ok = lambda m: print("  ✓", m)

# ── 1. exact wording (approved copy from the brief) ──
APPROVED = {
    "scene1": "Әр сахнаның өз сыры бар…",
    "scene2": "Әр кейіпкердің өз тағдыры бар…",
    "scene3": "Ал кейбір тағдырлар үнсіз қалмауы керек…",
    "title": "Тастамашы, ана",
    "theatre": "QARSAQBAEV THEATRE",
    "project": "ШЫМЫЛДЫҚ АРТЫНДА",
    "comingSoon": "ЖУЫРДА",
}
APPROVED_PHRASES = ["77 күн", "Бір команда", "Бір спектакль"]
print("Text:")
for key, want in APPROVED.items():
    m = re.search(rf'^\s*{key}: "([^"]*)",', cfg, re.M)
    got = m.group(1) if m else None
    if got != want:
        errors.append(f"text '{key}' is {got!r}, expected {want!r}")
    else:
        ok(f"{key}: {got}")
m = re.search(r"phrases: \[([^\]]*)\]", cfg)
phrases = re.findall(r'"([^"]*)"', m.group(1)) if m else []
if phrases != APPROVED_PHRASES:
    errors.append(f"phrases are {phrases}, expected {APPROVED_PHRASES}")
else:
    ok(f"phrases: {' / '.join(phrases)}")
title = APPROVED["title"]
if not title.startswith("Т") or "П" in title:
    errors.append("title must start with Cyrillic Т (U+0422)")
ok(f"title first letter is U+{ord(title[0]):04X} (Cyrillic Т)")

# ── 2. glyph coverage ──
print("Fonts:")
used = set("".join(APPROVED.values()) + "".join(APPROVED_PHRASES) + "ӘәҒғҚқҢңӨөҰұҮүІіҺһ")
RANGES = {
    "latin": [(0x0, 0xFF), (0x2000, 0x206F)],
    "cyrillic": [(0x400, 0x45F), (0x490, 0x491), (0x4B0, 0x4B1)],
    "cyrillic-ext": [(0x460, 0x52F)],
}
faces = {}
for path in glob.glob("public/fonts/*.woff2"):
    base = os.path.basename(path)[:-6]
    for sub in ("cyrillic-ext", "cyrillic", "latin"):
        if f"-{sub}-" in base:
            fam, style = base.split(f"-{sub}-")
            faces.setdefault((fam, style), {})[sub] = set(TTFont(path).getBestCmap())
            break
for (fam, style), subs in sorted(faces.items()):
    missing = []
    for ch in used:
        cp = ord(ch)
        if ch == " ":
            continue
        sub = next((s for s, r in RANGES.items() if any(a <= cp <= b for a, b in r)), None)
        if sub is None or cp not in subs.get(sub, set()):
            missing.append(ch)
    if missing:
        errors.append(f"font {fam} {style} lacks: {''.join(sorted(missing))}")
    else:
        ok(f"{fam} {style}: all {len(used) - 1} characters present")

# ── 3. assets ──
print("Assets:")
for path in sorted(set(re.findall(r'"(assets/[^"]+)"', cfg))):
    if not os.path.exists(os.path.join("public", path)):
        errors.append(f"missing file public/{path}")
    else:
        ok(path)
for name in re.findall(r'A\("([^"]+)"\)', cfg):
    p = f"public/assets/audio/{name}.wav"
    if not os.path.exists(p):
        errors.append(f"missing audio {p} (run: python3 scripts/generate-audio.py)")
        continue
    with wave.open(p) as w:
        ok(f"{p}  {w.getnframes() / w.getframerate():.2f}s {w.getframerate()} Hz")

# ── 4. timing ──
print("Timing:")
sc = timing["scenes"]
order = ["s1", "s2", "s3", "s4", "s5", "s6"]
for a, b in zip(order, order[1:]):
    if sc[a]["to"] != sc[b]["from"]:
        errors.append(f"gap between {a} and {b}")
if sc["s1"]["from"] != 0 or sc["s6"]["to"] != timing["duration"] or timing["duration"] != 40:
    errors.append("scenes must cover exactly 0–40 s")
ev = timing["events"]
flat = [v for k, v in ev.items() if isinstance(v, (int, float)) and k != "beat"]
flat += ev["pageTurns"] + ev["phrases"]
if any(not 0 <= v <= timing["duration"] for v in flat):
    errors.append("an event lies outside 0–40 s")
ok(f"6 scenes, {timing['duration']} s @ {timing['fps']} fps = {timing['duration'] * timing['fps']} frames")

print()
if errors:
    print("QC FAILED:")
    for e in errors:
        print("  ✗", e)
    sys.exit(1)
print("QC PASSED")
