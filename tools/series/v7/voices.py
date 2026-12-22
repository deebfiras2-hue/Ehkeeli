#!/usr/bin/env python3
"""usage: voices.py LINES.json VOICEDIR [id ...]
One TTS call per line (tools/tts.py, voice per role from config/voice.json series_roles), then Scribe STT on each take.
Keeps up to 3 takes, picks the one closest to the script. Writes VOICEDIR/<id>.mp3/.align.json/.stt.txt. No speed/pitch change ever."""
import json,os,sys,re,difflib,subprocess,shutil
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
lines=json.load(open(sys.argv[1]));vd=sys.argv[2];only=sys.argv[3:]
VOICE={"landlord":["--voice","khaled"],"cloud":["--voice","khaled"],"sack":["--voice","shami"],"marzouq":["--voice","fadi"],"hassouba":["--voice","ghaida"],"narrator":["--voice","ghaida"],"mother":["--voice","ghaida","--set","stability=0.68"]}
def norm(s):
    s=re.sub(r"[\u064B-\u0652\u0640]","",s.lower())
    L=[("أ","ا"),("إ","ا"),("آ","ا"),("ة","ه"),("ى","ي")]
    nl=lambda x:__import__("functools").reduce(lambda y,p:y.replace(*p),L,x)
    s=nl(s)
    for a,b in EQ:s=s.replace(nl(a),nl(b))  # equivalences are normalised the same way as the text
    return re.sub(r"[^\u0621-\u064Aa-z0-9 ]"," ",s).split()
# spelling-only equivalences (same spoken words, different ways Scribe writes dialect/English/digits)
EQ=[("على ال","عال"),("business","بزنس"),("double","دبل"),("revenue","revenue"),("احكي لي","احكيلي"),("لسه","لسا"),("برجع لك","برجعلك"),("اياه","ياه"),("300","تلاتمية"),("الـ ",""),("اغنياء","اغنيا"),("الكهرباء","الكهربا"),("بضل","بيضل"),("ولا شيء","ولا شي"),("شيء","شي"),("150","مية وخمسين"),("100","مية"),("50","خمسين"),("30","تلاتين"),("ثلاثين","تلاتين"),("بكره","بكرا"),("الجاي ","الجايه "),("ـ","")]
def stt(f):
    r=subprocess.run(["curl","-s","-m","120","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+os.environ["ELEVENLABS_API_KEY"],"-F","model_id=scribe_v2","-F","file=@"+f],capture_output=True,text=True)
    return json.loads(r.stdout).get("text","")
for L in lines:
    if only and L["id"] not in only:continue
    best=(-1,None,"")
    for k in range(3):
        tf=f"{vd}/{L['id']}.txt";open(tf,"w").write(L["text"])
        pre=f"{vd}/{L['id']}.take{k}"
        subprocess.run([sys.executable,root+"/tools/tts.py",tf,pre]+VOICE[L["who"]],check=True,capture_output=True)
        got=stt(pre+".mp3");r=difflib.SequenceMatcher(None,norm(re.sub(r"\[.*?\]","",L["text"])),norm(re.sub(r"\[.*?\]","",got))).ratio()
        print(L["id"],k,round(r,2),got,flush=True)
        if r>best[0]:best=(r,pre,got)
        if r>=0.99:break
    for ext in("mp3","align.json"):shutil.copy(f"{best[1]}.{ext}",f"{vd}/{L['id']}.{ext}")
    open(f"{vd}/{L['id']}.stt.txt","w").write(f"{best[2]}\n{best[0]:.2f}\n")
    print("KEEP",L["id"],round(best[0],2),flush=True)
