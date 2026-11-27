import sys,glob
from PIL import Image
files=sorted(glob.glob(sys.argv[1]+'/s_*.jpg'),key=lambda f:float(f.split('s_')[-1][:-4]))
cols=int(sys.argv[3]) if len(sys.argv)>3 else 5
w,h=270,480
rows=(len(files)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h))
for i,f in enumerate(files):
    S.paste(Image.open(f).resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(sys.argv[2]); print(len(files))
