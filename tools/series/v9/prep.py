#!/usr/bin/env python3
"""usage: prep.py LINES.json VOICEDIR OUTDIR
Tight assembly WITHOUT any speed/pitch change: each line is cut (sample-exact) to its speech, internal pauses > 0.2 s are
pauses > 0.14 s shortened to 0.12 s, lines butted with a GAP (0.1-0.26 s; one 0.45 s (beat) before the punchline l10).
Writes OUTDIR/voice.wav (48 kHz mono) and OUTDIR/timeline.json (lines, words with global times, 30 fps mouth envelope)."""
import json,sys,subprocess,re
import numpy as np
lines=json.load(open(sys.argv[1]));vd=sys.argv[2];out=sys.argv[3];SR=48000
GAP={"m1":0.14,"h1":0.12,"j2":0.16,"h2":0.14,"p1":0.15,"n1":0.16,"p2":0.34,"p3":0.26,"l08":0.2,"j3":0.45,"m2":0.3,"j4":0.55,"j5":0.4,"j6":0.25,"m3":0.3,"j7":0.2}  # l10: the (beat) before the punchline
CAP={"بتلاتمية":"بـ300","تلاتمية":"300","مية":"100","خمسين":"50","تلاتين":"30"}
def fix150(W):
    out=[]
    for w in W:
        if out and out[-1]["line"]==w["line"] and out[-1]["w"]=="100" and w["w"]=="وخمسين":
            out[-1]["w"]="150";out[-1]["e"]=w["e"];out[-1]["punct"]=w["punct"];continue
        out.append(w)
    for i,w in enumerate(out):w["k"]=sum(1 for x in out[:i] if x["line"]==w["line"])
    return out
def load(f):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def rms(x,hop):
    n=len(x)//hop;return np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)+1e-12)
TL={"lines":[],"words":[]};pieces=[];t=0.0
for L in lines:
    x=load(f"{vd}/{L['id']}.mp3");hop=SR//100;e=20*np.log10(rms(x,hop));on=e>(e.max()-34)
    idx=np.where(on)[0];s0=max(0,idx[0]-3);s1=min(len(on),idx[-1]+8)
    # segments of speech; silences inside > 0.3 s become 0.25 s
    keep=[];i=s0;cur=s0
    while i<s1:
        if not on[i]:
            j=i
            while j<s1 and not on[j]:j+=1
            if (j-i)>14:keep.append((cur,i+6));cur=j-6
            i=j
        else:i+=1
    keep.append((cur,s1))
    # time map: original sec -> trimmed sec
    segs=[];acc=0.0
    for a,b in keep:segs.append((a/100,b/100,acc));acc+=(b-a)/100
    def mp(ts):
        for a,b,o in segs:
            if ts<a:return o
            if ts<=b:return o+ts-a
        return acc
    y=np.concatenate([x[a*hop:b*hop] for a,b in keep])
    fade=int(.008*SR);y[:fade]*=np.linspace(0,1,fade);y[-fade:]*=np.linspace(1,0,fade)
    if TL["lines"]:t+=GAP.get(L["id"],0.1)
    al=json.load(open(f"{vd}/{L['id']}.align.json"))["alignment"];ch=al["characters"];cs=al["character_start_times_seconds"];ce=al["character_end_times_seconds"]
    text="".join(ch);k=0
    for m in re.finditer(r"(?<!\S)[^\s\[\]]+(?!\S)",text):
        w=m.group();a=mp(cs[m.start()]);b=mp(ce[m.end()-1])
        clean=re.sub(r"[\u064B-\u0652]","",w);core=re.sub(r"[،.!؟?,:]","",clean)
        cap=CAP.get(core,core);TL["words"].append({"line":L["id"],"who":L["who"],"w":cap,"punct":clean[len(core):] if clean.startswith(core) else "","s":round(t+a,3),"e":round(t+b,3),"k":k});k+=1
    TL["lines"].append({"id":L["id"],"who":L["who"],"text":L["text"],"s":round(t,3),"e":round(t+len(y)/SR,3),"cut_from":round(len(x)/SR,2)})
    pieces.append((t,y));t+=len(y)/SR
TL["words"]=fix150(TL["words"]);total=t;buf=np.zeros(int((total+0.05)*SR),np.float32)
for st,y in pieces:i=int(st*SR);buf[i:i+len(y)]+=y
# mouth envelope at 30 fps, normalised per speaker line
env=np.zeros(int(total*30)+2)
for L in TL["lines"]:
    a=int(L["s"]*SR);b=int(L["e"]*SR);seg=buf[a:b];hop=SR//30;r=rms(seg,hop);r=np.clip(r/np.percentile(r,92),0,1.2)
    f0=int(round(L["s"]*30));env[f0:f0+len(r)]=np.maximum(env[f0:f0+len(r)],r[:len(env)-f0])
TL["env"]=[round(float(v),3) for v in env];TL["voice_end"]=round(total,3)
import wave
w=wave.open(out+"/voice.wav","wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(buf,-1,1)*32767).astype(np.int16).tobytes());w.close()
json.dump(TL,open(out+"/timeline.json","w"),ensure_ascii=False)
for L in TL["lines"]:print(L["id"],L["who"],L["s"],L["e"],"(raw",L["cut_from"],")")
print("voice total",round(total,2))
