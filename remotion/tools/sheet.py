import sys,glob; from PIL import Image,ImageDraw
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); fs=sorted(glob.glob(d+"/*.jpg")); w=380;h=676
S=Image.new("RGB",(cols*w,-(-len(fs)//cols)*h))
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h)); ImageDraw.Draw(im).text((8,8),f[-7:-4],fill="red"); S.paste(im,(i%cols*w,i//cols*h))
S.save(out,quality=88)
