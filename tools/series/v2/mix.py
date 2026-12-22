#!/usr/bin/env python3
"""usage: mix.py BUILD_DIR VOICE_DIR OUT.mp4 [--track assets/music/uplifting-1.mp3]
Frames -> mp4; Ghaida chunks placed at their offsets with NO tempo/pitch change (gain only), sfx ~12 dB under, music ducked ~20 dB under, -14 LUFS."""
import json,os,subprocess,sys
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
build,vdir,out=sys.argv[1:4];track=sys.argv[sys.argv.index("--track")+1] if "--track" in sys.argv else "assets/music/uplifting-1.mp3"
tl=json.load(open(build+"/timeline.json"));end=tl["end"];off=tl["offsets"]
G=root+"/assets/sfx/";S=root+"/assets/series/marzouq/sfx/"
def T(c,ls):return off[c-1]+ls
W=json.load(open(vdir+"/words.json"))
ws=lambda c,k:T(c,W[c-1]["words"][k][1])
sfx=[(T(1,0.05),G+"pop.mp3",-12),(ws(1,4)-0.1,S+"shutter-roll.mp3",-12),(T(1,3.9),G+"whoosh-fast.mp3",-15),(T(1,5.7),G+"pop.mp3",-13),
(T(1,7.0),G+"whoosh-fast.mp3",-15),(ws(1,20),G+"pop.mp3",-12),
(T(2,0.05),S+"shutter-roll.mp3",-12),(T(2,3.0),G+"whoosh-fast.mp3",-15)]
sfx+=[(T(2,3.2+i*0.33),S+"cash-register.mp3" if i%3==0 else G+"tick.mp3",-13) for i in range(6)]
sfx+=[(T(2,5.0),G+"whoosh-fast.mp3",-15),(T(2,6.2),S+"cash-register.mp3",-13),(T(2,7.4),G+"whoosh-fast.mp3",-15),(T(2,7.5),G+"counter-roll.mp3",-14),(T(2,8.65),S+"cheer-pop.mp3",-12),
(T(2,9.1),G+"whoosh.mp3",-14),(T(3,0)-0.0,G+"whoosh-fast.mp3",-15),(T(3,1.0),G+"pop.mp3",-14),(T(3,5.4),G+"pop.mp3",-12),(T(3,5.4),G+"snap.mp3",-14),(T(3,8.1),G+"pop.mp3",-12),(T(3,8.3),G+"tick.mp3",-14),
(T(4,1.76),S+"door-bell.mp3",-9),(T(4,2.3),G+"whoosh.mp3",-15),(T(4,3.5),S+"paper-slide.mp3",-12),(T(4,5.0),S+"paper-slide.mp3",-12),(T(4,6.5),S+"paper-slide.mp3",-12),
(T(4,10.0),G+"whoosh-fast.mp3",-15),(ws(4,15)+0.1,G+"hit.mp3",-14),(T(4,15.3),G+"impact-boom.mp3",-16),(T(4,17.6),G+"whoosh.mp3",-14),(T(4,18.2),G+"pop.mp3",-13)]
run=lambda c:subprocess.run(c,check=True)
silent=build+"/silent.mp4"
if not os.path.exists(silent):
    run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i",build+"/frames/f%05d.jpg","-c:v","libx264","-profile:v","high","-pix_fmt","yuv420p","-crf","17","-preset","medium","-r","30",silent])
ins=["-i",silent];fc="";lab=[];n=1
for i,f in enumerate(tl["files"]):
    ins+=["-i",f"{vdir}/{f}"];ms=int(off[i]*1000)
    fc+=f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0dB,adelay={ms}|{ms}[v{n}];";lab.append(f"[v{n}]");n+=1
fc+="".join(lab)+f"amix=inputs={len(lab)}:normalize=0:duration=longest,loudnorm=I=-17:TP=-2:LRA=11[vb];"
sl=[]
for t,f,db in sfx:
    ins+=["-i",f];ms=int(max(t,0)*1000)
    fc+=f"[{n}:a]atrim=0:1.6,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-17:TP=-2:LRA=7,volume={db+5}dB,afade=t=out:st=1.2:d=0.4,adelay={ms}|{ms}[s{n}];";sl.append(f"[s{n}]");n+=1
fc+="[vb]"+"".join(sl)+f"amix=inputs={len(sl)+1}:normalize=0:duration=longest,apad=whole_dur={end:.3f},atrim=0:{end:.3f},alimiter=limit=0.9[a]"
open(build+"/filtergraph.txt","w").write(fc)
mid=build+"/mid.mp4"
run(["ffmpeg","-y","-loglevel","error"]+ins+["-filter_complex_script",build+"/filtergraph.txt","-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","192k","-t",f"{end:.3f}",mid])
mus=build+"/mus.mp4"
run([sys.executable,root+"/tools/add_music.py",mid,mus,"--track",track,"--seed","3"])
run(["ffmpeg","-y","-loglevel","error","-i",mus,"-map","0:v","-map","0:a","-c:v","copy","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000","-c:a","aac","-b:a","192k","-movflags","+faststart",out])
print("wrote",out)
