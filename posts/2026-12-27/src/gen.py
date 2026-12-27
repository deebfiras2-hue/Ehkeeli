import json,subprocess,sys
L=json.load(open('lines.json'))
for i,(w,t) in enumerate(L):
    open(f'voice/{i:02d}.txt','w').write(t)
    subprocess.run([sys.executable,'../../../tools/tts.py',f'voice/{i:02d}.txt',f'voice/{i:02d}','--voice','ghaida' if w=='g' else 'fadi'],check=True)
