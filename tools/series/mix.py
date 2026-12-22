#!/usr/bin/env python3
"""usage: mix.py BUILD_DIR VOICE_DIR OUT.mp4 [--track assets/music/upbeat-1.mp3]
frames -> silent.mp4; voices (loudnorm, narrator atempo 1.1) + sfx (~12 dB under) -> add_music.py (voice-keyed ducking, ~20 dB under) -> final loudnorm -14 LUFS."""
import json,os,subprocess,sys
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
build,vdir,out=sys.argv[1:4];track=sys.argv[sys.argv.index("--track")+1] if "--track" in sys.argv else "assets/music/upbeat-1.mp3"
tl=json.load(open(build+"/timeline.json"));end=tl["end"]
run=lambda c:subprocess.run(c,check=True)
silent=build+"/silent.mp4"
if not os.path.exists(silent) or "--reencode" in sys.argv:
    run(["ffmpeg","-y","-loglevel","error","-framerate","30","-i",build+"/frames/f%05d.jpg","-c:v","libx264","-profile:v","high","-pix_fmt","yuv420p","-crf","17","-preset","medium","-r","30",silent])
ins=["-i",silent];fc="";lab=[];n=1
for l in tl["lines"]:
    ins+=["-i",f"{vdir}/{l['file']}"];ms=int(l["t0"]*1000)
    tempo=f",atempo={l['tempo']}" if l["tempo"]!=1 else ""
    fc+=f"[{n}:a]loudnorm=I=-17:TP=-2:LRA=7{tempo},aformat=sample_rates=48000:channel_layouts=stereo,adelay={ms}|{ms}[v{n}];";lab.append(f"[v{n}]");n+=1
fc+="".join(lab)+f"amix=inputs={len(lab)}:normalize=0:duration=longest[vb];"
sl=[]
for s in tl["sfx"]:
    ins+=["-i",s["f"]];ms=int(s["t"]*1000)
    fc+=f"[{n}:a]atrim=0:1.6,aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-17:TP=-2:LRA=7,volume={s['db']+5}dB,afade=t=out:st=1.2:d=0.4,adelay={ms}|{ms}[s{n}];";sl.append(f"[s{n}]");n+=1
fc+="[vb]"+"".join(sl)+f"amix=inputs={len(sl)+1}:normalize=0:duration=longest,apad=whole_dur={end:.3f},atrim=0:{end:.3f},alimiter=limit=0.9[a]"
mid=build+"/mid.mp4"
run(["ffmpeg","-y","-loglevel","error"]+ins+["-filter_complex",fc,"-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","192k","-t",f"{end:.3f}",mid])
mus=build+"/mus.mp4"
run([sys.executable,root+"/tools/add_music.py",mid,mus,"--track",track,"--seed","3"])
run(["ffmpeg","-y","-loglevel","error","-i",mus,"-map","0:v","-map","0:a","-c:v","copy","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000","-c:a","aac","-b:a","192k","-movflags","+faststart",out])
print("wrote",out)
