"""Fails if the caption font misses any character used on screen (incl. every Kazakh letter)."""
import sys,re,glob
from fontTools.ttLib import TTFont
cm=set()
for s in("latin","latin-ext","cyrillic","cyrillic-ext"): cm|=set(TTFont(f"node_modules/@fontsource-variable/inter/files/inter-{s}-wght-normal.woff2").getBestCmap())
need=set("ӘҒҚҢӨҰҮІҺәғқңөұүіһ")|set(re.sub(r"\s","",open("src/Reel.tsx").read()+open("src/Caption.tsx").read()))
miss=[c for c in need if ord(c) not in cm]; print("missing:",miss); sys.exit(bool(miss))
