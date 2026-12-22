#!/usr/bin/env python3
"""usage: mix.py BUILD_DIR OUT.mp4
frames -> H.264 1080x1920 30 fps; voice.wav (already tight, NO tempo/pitch change, gain only) at -16 LUFS;
sfx from cues.json (~12 dB under the voice); mood-following music beds from cues.json MUSIC (~20 dB under the voice,
hard stop before the bill); final loudness -14 LUFS / -1.5 dBTP."""
import json,os,subprocess,sys,re
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
B,out=sys.argv[1:3];C=json.load(open(B+"/cues.json"));END=C["END"]
run=lambda c:subprocess.run(c,check=True,capture_output=True,text=True)
silent=B+"/silent.mp4"
run(["ffmpeg","-y","-framerate","30","-i",B+"/frames/f%05d.jpg","-c:v","libx264","-profile:v","high","-pix_fmt","yuv420p","-crf","18","-preset","medium","-r","30",silent])
VOICE_I,MUS_I,SFX_I=-16,-36,-16
ins=["-i",B+"/voice.wav"];fc=f"[0:a]aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I={VOICE_I}:TP=-2:LRA=11,apad=whole_dur={END}[vo];";n=1;lab=["[vo]"]
for t,f,db in [(c["t"],c["f"],c["db"]) for c in C["CUES"]]+[(s[0],s[1],s[2]) for s in C["MUSIC"]["stings"]]:
    ins+=["-i",root+"/"+f];ms=int(max(t,0)*1000)
    fc+=f"[{n}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:3,loudnorm=I={SFX_I}:TP=-2:LRA=7,volume={db}dB,afade=t=out:st=2.4:d=0.6,adelay={ms}|{ms}[s{n}];";lab.append(f"[s{n}]");n+=1
for (a,b,f,off) in C["MUSIC"]["beds"]:
    d=b-a;ins+=["-ss",str(off),"-i",root+"/"+f];ms=int(a*1000);fo=0.12 if "curious" in f else 0.5
    fc+=f"[{n}:a]atrim=0:{d:.3f},aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=11,volume={MUS_I+16}dB,afade=t=in:d=0.35,afade=t=out:st={max(0,d-fo):.3f}:d={fo},adelay={ms}|{ms}[m{n}];";lab.append(f"[m{n}]");n+=1
fc+="".join(lab)+f"amix=inputs={len(lab)}:normalize=0:duration=longest,atrim=0:{END},alimiter=limit=0.9[a]"
open(B+"/filtergraph.txt","w").write(fc)
mid=B+"/mid.wav";run(["ffmpeg","-y"]+ins+["-filter_complex_script",B+"/filtergraph.txt","-map","[a]","-ar","48000",mid])
def lufs(f):
    e=run(["ffmpeg","-hide_banner","-nostats","-i",f,"-af","ebur128=peak=true","-f","null","-"]).stderr
    return float(re.findall(r"I:\s+(-?\d+\.?\d*) LUFS",e)[-1]),float(re.findall(r"Peak:\s+(-?\d+\.?\d*) dBFS",e)[-1])
I,P=lufs(mid);g=-14-I
run(["ffmpeg","-y","-i",silent,"-i",mid,"-map","0:v","-map","1:a","-c:v","copy","-af",f"volume={g:.2f}dB,alimiter=limit={10**(-1.5/20):.3f}:level=false","-ar","48000","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",f"{END}",out])
print("mixed",out,"pre",I,"gain",round(g,2),"final",lufs(out))
