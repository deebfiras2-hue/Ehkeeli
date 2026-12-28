#!/usr/bin/env python3
"""usage: carousel.py SPEC.json OUTDIR -> 1.jpg..N.jpg (1080x1350, q95) + sheet.jpg. Spec: {"tag": "...", "slides": [...]}"""
import json,os,sys,subprocess,glob,shutil
K=os.path.dirname(os.path.abspath(__file__));S=os.path.abspath(sys.argv[1]);O=os.path.abspath(sys.argv[2]);os.makedirs(O,exist_ok=True);W=O+'/_w';shutil.rmtree(W,ignore_errors=True);os.makedirs(W)
n=len(json.load(open(S,encoding='utf-8'))['slides']);assert 5<=n<=10,'5 to 10 slides';npx=K+'/node_modules/.bin/remotion'+('.cmd' if os.name=='nt' else '');br=os.environ.get('REMOTION_BROWSER');x=['--browser-executable='+br] if br else []
subprocess.run([npx,'bundle','src/index.jsx','--out-dir',W+'/bundle','--log=error'],cwd=K,check=True)
subprocess.run([npx,'render',W+'/bundle','slide',W+'/f','--sequence','--image-format=png',f'--props={S}','--log=error','--concurrency=2','--gl='+('angle' if os.name=='nt' else 'swangle')]+x,cwd=K,check=True)
F=sorted(glob.glob(W+'/f/*.png'));assert len(F)==n,(len(F),n)
for i,f in enumerate(F,1):subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f,'-q:v','2','-pix_fmt','yuvj444p',f'{O}/{i}.jpg'],check=True)
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-framerate','1','-i',O+'/%d.jpg','-vf','scale=432:-1,tile=5x2','-frames:v','1',O+'/sheet.jpg'],check=True);shutil.rmtree(W);print('ok',n)
