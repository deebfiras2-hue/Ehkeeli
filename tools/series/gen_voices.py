#!/usr/bin/env python3
"""usage: gen_voices.py SCRIPT.json OUTDIR [ids...] -> OUTDIR/<id>.mp3 + <id>.align.json (ElevenLabs with-timestamps, voices from config/series-voices.json)."""
import base64,json,os,sys,urllib.request
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V=json.load(open(root+"/config/series-voices.json"));MAP={"g":"narrator","m":"marzouq","l":"lulu"}
sc=json.load(open(sys.argv[1]));out=sys.argv[2];only=sys.argv[3:];os.makedirs(out,exist_ok=True);tot=0
for L in sc["lines"]:
    text=" ".join(p[1] for p in L["parts"]);tot+=len(text)
    if only and L["id"] not in only: continue
    v=V[MAP[L["who"]]]
    body=json.dumps({"text":text,"model_id":v["model_id"],"voice_settings":v["settings"]}).encode()
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128",data=body,headers={"xi-api-key":os.environ["ELEVENLABS_API_KEY"],"Content-Type":"application/json"})
    d=json.load(urllib.request.urlopen(req,timeout=180))
    open(f"{out}/{L['id']}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"text":text,"alignment":d["alignment"]},open(f"{out}/{L['id']}.align.json","w"),ensure_ascii=False)
    print(L["id"],len(text))
print("total chars",tot)
