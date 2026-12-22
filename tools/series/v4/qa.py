#!/usr/bin/env python3
"""usage: qa.py FRAMES_DIR OUT_CONTACT.jpg -> 16-frame contact sheet + pose-pop scan (isolated one-frame jumps) + frozen-frame scan (>1 s)."""
import glob,sys
from PIL import Image,ImageChops,ImageStat,ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/f*.jpg'));n=len(fs);w,h=270,480;S=Image.new('RGB',(8*w,2*h),'white')
for j in range(16):
    f=int(j*(n-1)/15);im=Image.open(fs[f]).resize((w,h));d=ImageDraw.Draw(im);d.rectangle((0,0,64,22),fill='black');d.text((4,4),f'{f/30:.1f}s',fill='white');S.paste(im,((j%8)*w,(j//8)*h))
S.save(sys.argv[2],quality=88)
prev=None;d=[]
for f in fs:
    im=Image.open(f).convert('L').resize((108,192))
    if prev is not None:d.append(sum(ImageStat.Stat(ImageChops.difference(im,prev)).mean))
    prev=im
print('isolated one-frame jumps (s):',[round((i+1)/30,2) for i,v in enumerate(d) if v>12 and (i==0 or d[i-1]<8) and (i+1>=len(d) or d[i+1]<8)])
print('frozen >1 s at (s):',sorted(set(round(i/30,1) for i in range(len(d)-30) if max(d[i:i+30])<0.15))[:10])
