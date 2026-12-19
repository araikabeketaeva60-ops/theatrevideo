"""Shared edit decision list (source seconds) and timeline helpers."""
FPS=30
# (src_in, src_out) — silences trimmed, emotional pauses kept
SEGMENTS=[(1.05,3.15),(3.55,5.68),(5.84,12.80),(13.12,16.62),(16.90,25.30),(25.72,31.60)]
STARTS=[]; _t=0.0
for a,b in SEGMENTS: STARTS.append(_t); _t+=b-a
TOTAL=_t
def src2out(s):
    for (a,b),o in zip(SEGMENTS,STARTS):
        if a-1e-6<=s<=b+1e-6: return o+(s-a)
    raise ValueError(s)
def out2src(t):
    for (a,b),o in zip(SEGMENTS,STARTS):
        if t<o+(b-a)+1e-9: return a+(t-o)
    a,b=SEGMENTS[-1]; return b
