import sys,glob
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
out=sys.argv[1]; files=sys.argv[2:]
tmp=[]
for i,f in enumerate(files):
    t=TTFont(f); t.flavor=None; p=f"/tmp/claude-0/s/638305802825/scratchpad/fonts/_t{i}.ttf"; t.save(p); tmp.append(p)
m=Merger(); f=m.merge(tmp); f.save(out)
t=TTFont(out); cm=t.getBestCmap()
s="ӘІҢҒҮҰҚӨҺәіңғүұқөһ«»—…АаZz"
print(out, "missing:", [c for c in s if ord(c) not in cm])
