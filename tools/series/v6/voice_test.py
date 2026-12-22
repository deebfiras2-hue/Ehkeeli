#!/usr/bin/env python3
"""Voice options for the cost characters (v6). Writes preview/voice-test/v6/<character>-<option>.mp3 + results.md. No speed or pitch change."""
import base64,json,os,subprocess,urllib.request
from concurrent.futures import ThreadPoolExecutor
O="preview/voice-test/v6";os.makedirs(O,exist_ok=True);K=os.environ["ELEVENLABS_API_KEY"]
L={"landlord":"الإيجار يا حبيبي! مية وخمسين!","coffee-sack":"والبُنّ ببلاش يعني؟ مية!","cloud":"وأنا؟ خمسين! وإلا بطفّي الكهربا!"}
V={"landlord":[("Khaled","drMurExmkWVIH5nW8snR","[smug]"),("Majdi","kU20U5bOr9ND3yqlsdwV","[smug]"),("Rami","Ughw9ouHSYmmbRa0am9u","[smug]")],
"coffee-sack":[("Shami","b9Jtx0JAQKCarYaJv6rQ","[sarcastic]"),("Laloosh","zAHOVUiYXuxggpSljiCQ","[sarcastic]"),("Callum","N2lVS1w4EtoT3dr4eOWO","[mischievously]")],
"cloud":[("Khaled","drMurExmkWVIH5nW8snR","[angry]"),("Harry","SOYHLrjzK2X1ezoPC6cr","[angry]"),("Mimi","NQyF5U0t336unYhQXcuv","[angry]")]}
def one(a):
    c,i,(n,v,tag)=a;f=f"{O}/{c}-{'ABC'[i]}-{n}.mp3"
    b=json.dumps({"text":tag+" "+L[c],"model_id":"eleven_v4","voice_settings":{"stability":.4,"similarity_boost":.75,"use_speaker_boost":True,"speed":1.05}}).encode()
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v}?output_format=mp3_44100_128",data=b,headers={"xi-api-key":K,"Content-Type":"application/json"})
    open(f,"wb").write(urllib.request.urlopen(r,timeout=120).read())
    s=json.loads(subprocess.run(["curl","-s","-m","90","https://api.elevenlabs.io/v1/speech-to-text","-H","xi-api-key: "+K,"-F","model_id=scribe_v2","-F","file=@"+f],capture_output=True,text=True).stdout).get("text")
    d=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout.strip()
    return f"| {os.path.basename(f)} | {L[c]} | {s} | {float(d):.1f} s |"
with ThreadPoolExecutor(3) as p:r=list(p.map(one,[(c,i,x) for c in V for i,x in enumerate(V[c])]))
t="# v6 cost-character voice options\n\n| File | Script | Heard by speech-to-text | Length |\n|---|---|---|---|\n"+"\n".join(r)+"\n";open(O+"/results.md","w").write(t);print(t)
