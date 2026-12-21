#!/usr/bin/env python3
"""timeline.ts ішіндегі CHUNKS-тан SRT субтитр жасайды (хук пен үш уәде бөлімі қосылады)."""
import re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src', 'timeline.ts'), encoding='utf-8').read()
cues = [
    (0.0, 0.84, 'Мен бұрын'),
    (0.84, 2.46, 'әр дүйсенбі өзіме уәде беретінмін.'),
    (2.5, 3.54, 'Ерте тұрамын,'),
    (3.54, 4.52, 'кітап оқимын,'),
    (4.52, 5.84, 'жобамды бітіремін.'),
]
for m in re.finditer(r"\{words: \[(.*?)\], end: ([\d.]+)\}", src):
    words = re.findall(r"W\('([^']*)', ([\d.]+)", m.group(1))
    cues.append((float(words[0][1]), float(m.group(2)), ' '.join(w for w, _ in words)))
def ts(x):
    ms = round(x * 1000); h, ms = divmod(ms, 3600000); mi, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{mi:02d}:{s:02d},{ms:03d}"
out = sys.argv[1]
with open(out, 'w', encoding='utf-8') as f:
    for i, (a, b, t) in enumerate(cues, 1):
        f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n")
print(len(cues), 'cues')
