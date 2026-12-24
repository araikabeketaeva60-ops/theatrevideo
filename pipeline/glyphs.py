"""3D экструзияға арналған глифтер (Montserrat Black) -> three.js typeface JSON"""
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
f=TTFont('node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();G={}
for ch in '?52!':
    p=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(p);o=[]
    for op,a in p.value:
        if op=='moveTo':o+=['m',*a[0]];st=a[0]
        elif op=='lineTo':o+=['l',*a[0]]
        elif op=='curveTo':o+=['b',*a[2],*a[0],*a[1]]
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                c=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);o+=['q',*e,*c]
        elif op=='closePath':o+=['l',*st]
    G[ch]=dict(ha=gs[cm[ord(ch)]].width,x_min=0,x_max=0,o=' '.join(map(str,o)))
json.dump(dict(glyphs=G,familyName='M',ascender=968,descender=-251,underlinePosition=0,underlineThickness=0,resolution=f['head'].unitsPerEm,boundingBox=dict(xMin=0,yMin=0,xMax=0,yMax=0)),open('src/glyphs.json','w'))
