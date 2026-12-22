#!/usr/bin/env python3
"""usage: retry_voice.py SCRIPT.json VOICEDIR id [id...]  -> regenerates each line up to 5 times, keeps the take whose Scribe transcription is closest to the script text."""
import json,os,sys,re,difflib,subprocess,shutil,tempfile
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0,"/tmp/vt")
sc=sys.argv[1];vd=sys.argv[2];ids=sys.argv[3:]
def norm(s):return re.sub(r"[^\u0621-\u064Aa-z0-9 ]","",s.lower().replace("أ","ا").replace("إ","ا").replace("آ","ا").replace("ة","ه").replace("ى","ي")).split()
def stt(f):
    r=subprocess.run(["curl","-s","-m","120","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+os.environ["ELEVENLABS_API_KEY"],"-F","model_id=scribe_v1","-F","language_code=ara","-F","file=@"+f],capture_output=True,text=True);return json.loads(r.stdout).get("text","")
S=json.load(open(sc))
for i in ids:
    L=[l for l in S["lines"] if l["id"]==i][0];want=" ".join(p[1] for p in L["parts"]);best=(-1,None)
    for k in range(5):
        tmp=tempfile.mkdtemp();subprocess.run([sys.executable,root+"/tools/series/gen_voices.py",sc,tmp,i],check=True,capture_output=True)
        got=stt(f"{tmp}/{i}.mp3");r=difflib.SequenceMatcher(None,norm(want),norm(got)).ratio()
        print(i,k,round(r,2),got)
        if r>best[0]:best=(r,tmp)
        if r>=0.97:break
    for ext in("mp3","align.json"):shutil.copy(f"{best[1]}/{i}.{ext}",f"{vd}/{i}.{ext}")
    print("KEEP",i,round(best[0],2))
