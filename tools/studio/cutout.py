#!/usr/bin/env python3
"""Free photos -> clean cut-outs for the flow style (Pixabay Content License).
1) cutout.py find WORK engineer "man shirt portrait" "man glasses isolated"   -> WORK/cand/engineer.jpg (numbered sheet, LOOK at it) + engineer.json
2) cutout.py make WORK engineer 3 [--people]   -> WORK/cut/engineer.png (background removed, trimmed, max 1000 px), WORK/cut-check.jpg (on white and yellow, LOOK), WORK/sources.json
Needs env PIXABAY_API_KEY (never printed) and `pip install "rembg[cpu]" pillow`."""
import json,os,sys,time,io,urllib.request,urllib.parse
from PIL import Image,ImageDraw
UA={'User-Agent':'Mozilla/5.0'};cmd,D,name=sys.argv[1:4];os.makedirs(D+'/cand',exist_ok=True);os.makedirs(D+'/cut',exist_ok=True)
def get(u):
    for n in range(6):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
            if b:return b
        except Exception as e:err=type(e).__name__
        time.sleep(3*(n+1))
    raise SystemExit('download failed after 6 tries')
if cmd=='find':
    H=[];seen=set()
    for q in sys.argv[4:]:
        u='https://pixabay.com/api/?'+urllib.parse.urlencode(dict(key=os.environ['PIXABAY_API_KEY'],q=q,image_type='photo',safesearch='true',per_page=20))
        for h in json.loads(get(u))['hits']:
            if h['id'] not in seen and 'ai generated' not in h['tags'].lower():seen.add(h['id']);H.append(dict(id=h['id'],page=h['pageURL'],big=h['largeImageURL'],small=h['previewURL'],tags=h['tags']))
    H=H[:40];S=Image.new('RGB',(8*200,((len(H)+7)//8)*200),'white');d=ImageDraw.Draw(S)
    for i,h in enumerate(H):
        im=Image.open(io.BytesIO(get(h['small']))).convert('RGB');im.thumbnail((190,180));x,y=i%8*200,i//8*200;S.paste(im,(x,y+18));d.text((x+2,y+2),str(i),fill='red')
    S.save(f'{D}/cand/{name}.jpg');json.dump(H,open(f'{D}/cand/{name}.json','w'));print(len(H),'photos ->',f'{D}/cand/{name}.jpg')
else:
    from rembg import remove,new_session
    h=json.load(open(f'{D}/cand/{name}.json'))[int(sys.argv[4])];im=Image.open(io.BytesIO(get(h['big']))).convert('RGBA')
    if im.getchannel('A').getextrema()[0]>250:im=remove(im,session=new_session('u2net_human_seg' if '--people' in sys.argv else 'isnet-general-use'),post_process_mask=False)
    a=im.getchannel('A').point(lambda v:0 if v<12 else v);im.putalpha(a);im=im.crop(a.getbbox());im.thumbnail((1000,1000));im.save(f'{D}/cut/{name}.png')
    p=D+'/sources.json';s=json.load(open(p)) if os.path.exists(p) else {};s[name+'.png']=h['page'];json.dump(s,open(p,'w'),indent=1)
    F=sorted(f for f in os.listdir(D+'/cut') if f.endswith('.png'));S=Image.new('RGB',(len(F)*320,680),'white');S.paste((255,210,63),(0,340,len(F)*320,680))
    for i,f in enumerate(F):
        c=Image.open(f'{D}/cut/{f}').convert('RGBA');c.thumbnail((300,300))
        for y in(10,350):S.paste(c,(i*320+10,y),c)
        ImageDraw.Draw(S).text((i*320+8,322),f,fill='red')
    S.save(D+'/cut-check.jpg');print(name,im.size,h['page'])
