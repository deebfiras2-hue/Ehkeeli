#!/usr/bin/env python3
"""Investor Room #1 voices: one TTS call per line (tools/tts.py, exact config/voice.json settings), Scribe STT on each take,
best of up to 3 takes. usage: gen.py [idx ...]"""
import json,os,sys,re,difflib,subprocess,shutil
root=os.path.abspath('../../..')
V={"nar":"ghaida","nad":"ghaida","sam":"fadi","abu":"khaled","ham":"shami"}
L=json.load(open('lines.json'));only=[int(x) for x in sys.argv[1:]]
def norm(s):
    s=re.sub(r"[\u064B-\u0652\u0640]","",s.lower())
    for a,b in [("أ","ا"),("إ","ا"),("آ","ا"),("ة","ه"),("ى","ي")]:s=s.replace(a,b)
    for a,b in [("علي ال","عال"),("لـ",""),("بـ","ب"),("واحده","وحده"),("هالشيء","هالشي"),("هالشئ","هالشي"),("valuation","valuation"),("50000","خمسين الف"),("50","خمسين"),("10","عشره"),("25","خمسه وعشرين"),("60","ستين"),("ولا ","ولا "),("%"," بالميه")]:s=s.replace(a,b)
    return re.sub(r"[^\u0621-\u064Aa-z0-9 ]"," ",s).split()
def stt(f):
    r=subprocess.run(["curl","-s","-m","120","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+os.environ["ELEVENLABS_API_KEY"],"-F","model_id=scribe_v2","-F","file=@"+f],capture_output=True,text=True)
    return json.loads(r.stdout).get("text","")
for i,(w,t) in enumerate(L):
    if only and i not in only:continue
    best=(-1,None,"")
    for k in range(3):
        tf=f"voice/{i:02d}.txt";open(tf,"w").write(t);pre=f"voice/{i:02d}.take{k}"
        subprocess.run([sys.executable,root+"/tools/tts.py",tf,pre,"--voice",V[w]],check=True,capture_output=True)
        got=stt(pre+".mp3");r=difflib.SequenceMatcher(None,norm(t),norm(got)).ratio()
        print(i,k,round(r,2),got,flush=True)
        if r>best[0]:best=(r,pre,got)
        if r>=0.99:break
    for ext in("mp3","align.json"):shutil.copy(f"{best[1]}.{ext}",f"voice/{i:02d}.{ext}")
    open(f"voice/{i:02d}.stt.txt","w").write(f"{best[2]}\n{best[0]:.2f}\n");print("KEEP",i,round(best[0],2),flush=True)
