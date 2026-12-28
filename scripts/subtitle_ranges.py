import json, os
d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".cache/timeline.json")))
out = []
for s in d["subs"]:
    if s.get("key"): continue
    a, b = s["a"], s["b"]
    if out and a <= out[-1][1]: out[-1][1] = b
    else: out.append([a, b])
print(*(f"{a}-{b}" for a, b in out))
