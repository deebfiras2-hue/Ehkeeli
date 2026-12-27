import json,subprocess,re
L=json.load(open('lines.json'));GAP=0.10;KEEP=0.10;MINSIL=0.26
chars=[];st=[];en=[];off=0
def sil(f):
    o=subprocess.run(['ffmpeg','-i',f,'-af',f'silencedetect=n=-38dB:d={MINSIL}','-f','null','-'],capture_output=True,text=True).stderr
    a=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)];b=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
    return list(zip(a,b))
for i,(w,t) in enumerate(L):
    a=json.load(open(f'voice/{i:02d}.align.json'))['alignment']
    c,s,e=a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']
    lo=max(0,s[0]-0.03);hi=e[-1]+0.08
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'voice/{i:02d}.mp3','-ss',f'{lo}','-t',f'{hi-lo}','-ar','48000','-ac','1',f'voice/t{i:02d}.wav'],check=True)
    cuts=[(x+KEEP,y-KEEP) for x,y in sil(f'voice/t{i:02d}.wav') if y-x>MINSIL+0.0 and y-KEEP>x+KEEP]
    # keep segments
    segs=[];p=0
    for x,y in cuts: segs.append((p,x));p=y
    dur=hi-lo;segs.append((p,dur))
    fc=''.join(f'[0:a]atrim={x}:{y},asetpts=PTS-STARTPTS[s{k}];' for k,(x,y) in enumerate(segs))+''.join(f'[s{k}]' for k in range(len(segs)))+f'concat=n={len(segs)}:v=0:a=1[o]'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'voice/t{i:02d}.wav','-filter_complex',fc,'-map','[o]',f'voice/u{i:02d}.wav'],check=True)
    def mp(t):
        t=t-lo;r=0
        for x,y in cuts:
            if t>=y:r+=y-x
            elif t>x:r+=t-x
        return t-r
    if i>0:
        chars.append(' ');st.append(off);en.append(off+GAP);off+=GAP
    for ch,x,y in zip(c,s,e):
        chars.append(ch);st.append(off+mp(x));en.append(off+mp(y))
    off+=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'voice/u{i:02d}.wav'],capture_output=True,text=True).stdout)
open('voice/list.txt','w').write(''.join(f"file 'u{i:02d}.wav'\n"+(f"file 'gap.wav'\n" if i<len(L)-1 else '') for i in range(len(L))))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i',f'anullsrc=r=48000:cl=mono','-t',str(GAP),'-c:a','pcm_s16le','voice/gap.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-i','voice/list.txt','-c:a','pcm_s16le','voice/all.wav'],check=True)
json.dump({'text':''.join(chars),'alignment':{'characters':chars,'character_start_times_seconds':st,'character_end_times_seconds':en}},open('align.json','w'),ensure_ascii=False)
print('dur',off)
