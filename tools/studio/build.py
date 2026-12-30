#!/usr/bin/env python3
"""One spec -> one finished reel. usage: build.py SPEC.json OUTDIR [--voice-only] [--stills t1,t2,...] [--mix-only] [--footage DIR]
OUTDIR gets reel.mp4, reel-cover.jpg, contact.jpg, qa.json; OUTDIR/voice keeps the takes. See README.md for the spec."""
import json,os,re,sys,subprocess,wave,shutil,difflib,unicodedata,glob
from concurrent.futures import ThreadPoolExecutor as TP
import numpy as np
K=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(K));SR=48000;FPS=30
arg=lambda f,d=None:sys.argv[sys.argv.index(f)+1] if f in sys.argv else d
SPEC=sys.argv[1];OUT=os.path.abspath(sys.argv[2]);V=OUT+'/voice';os.makedirs(V,exist_ok=True);W=OUT+'/work';os.makedirs(W,exist_ok=True)
spec=json.load(open(SPEC,encoding='utf-8'));FD=arg('--footage',os.path.join(os.path.dirname(os.path.abspath(SPEC)),'footage'))
SND=[p for p in (arg('--sounds'),ROOT+'/assets/sfx',ROOT+'/assets/series/marzouq/sfx',ROOT+'/assets/music') if p]
def snd(n):
    for d in SND:
        if os.path.exists(f'{d}/{n}.mp3'):return f'{d}/{n}.mp3'
    raise SystemExit('missing sound '+n)
run=lambda c,**k:subprocess.run(c,check=True,**k)
pcm=lambda p,*f:np.frombuffer(run(['ffmpeg','-nostdin','-v','error','-i',p,*f,'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
clean=lambda s:re.sub(r'\[.*?\]','',s).strip()
norm=lambda s:re.sub(r'[^\w ]',' ',''.join(c for c in unicodedata.normalize('NFD',re.sub(r'\[.*?\]','',s.lower())) if not unicodedata.combining(c)).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي')).split()
X=spec['sentences'];say=' '.join(s['say'] for s in X);SHOW=[s.get('show') or clean(s['say']) for s in X]
for s,z in zip(X,SHOW):
    if len(clean(s['say']).split())!=len(z.split()):raise SystemExit(f'say and show need the same number of words: {z}')
# ---------- voice: the whole script as ONE read, three takes, best match wins ----------
def stt(f):
    r=subprocess.run(['curl','-s','-m','120','https://api.elevenlabs.io/v1/speech-to-text','-H','xi-api-key: '+os.environ['ELEVENLABS_API_KEY'],'-F','model_id=scribe_v2','-F','file=@'+f],capture_output=True,text=True);return json.loads(r.stdout).get('text','')
NUM=re.compile(r'\d+|'+'|'.join(sorted('واحد اثنين اتنين تلات تلاته ثلاث ثلاثه اربع اربعه خمس خمسه ست سته سبع سبعه تمن تمان تمانيه تسع تسعه عشر عشره اتناعش عشرين تلاتين اربعين خمسين ستين سبعين تمانين تسعين ميه ميتين بميتين الميتين الف الاف مليون مليار'.split(),key=len,reverse=True)))
words=lambda t:''.join(w for w in norm(t) if not NUM.fullmatch(w) and w not in('ال','ب'))
def score(got):return round(difflib.SequenceMatcher(a=words(' '.join(SHOW)),b=words(got),autojunk=False).ratio(),3)
def take(n):
    p=f'{V}/{n}'
    if not os.path.exists(p+'.mp3'):
        open(V+'/text.txt','w',encoding='utf-8').write(say);run([sys.executable,ROOT+'/tools/tts.py',V+'/text.txt',p,'--voice',spec.get('voice','fadi'),'--set','stability=0.45','--set',f"speed={spec.get('speed',1.12)}"],capture_output=True)
    if not os.path.exists(p+'.stt.txt'):open(p+'.stt.txt','w',encoding='utf-8').write(stt(p+'.mp3'))
    return score(open(p+'.stt.txt',encoding='utf-8').read()),n
with TP(3) as ex:R=sorted(ex.map(take,['b1','b2','b3']),reverse=True)
best=spec.get('take') or R[0][1];print('takes',R,'using',best,flush=True)
if '--voice-only' in sys.argv:sys.exit()
# ---------- timeline: cut at pauses really heard; the service's time stamps drift by up to 0.3 s ----------
y=pcm(f'{V}/{best}.mp3','-ac','1').copy();A=json.load(open(f'{V}/{best}.align.json',encoding='utf-8'));A=A.get('alignment',A);ws=[];tag=False;cur=None
for c,a,b in zip(A['characters'],A['character_start_times_seconds'],A['character_end_times_seconds']):
    if c=='[':tag=True
    if not tag and not c.isspace():
        if cur is None:cur=[c,a,b];ws.append(cur)
        else:cur[0]+=c;cur[2]=b
    else:cur=None
    if c==']':tag=False
G=[];n=0
for z in SHOW:m=len(z.split());G.append((z.split(),ws[n:n+m]));n+=m
assert n==len(ws),('words',n,len(ws))
H=480;peak=20*np.log10(np.sqrt(np.mean([(y[k:k+H]**2).mean() for k in range(0,len(y)-H,H)]))+1e-9);Lv=np.array([20*np.log10(np.sqrt((y[k:k+H]**2).mean())+1e-9) for k in range(0,len(y)-H,H)]);q=Lv<peak-20;SI=[];k=0
while k<len(q):
    j=k
    while j<len(q) and q[j]:j+=1
    if j-k>=6:SI.append((k*.01,j*.01))
    k=max(j,k+1)
def sil(a,b,long=True):
    c=[z for z in SI if z[0]>a-.5 and z[0]<b+.12 and z[1]>a-.12]
    return (max(c,key=lambda z:z[1]-z[0]) if long else min(c,key=lambda z:abs(z[0]-a))) if c else None
first=int(np.argmax(~q))*.01;B=[]
for p0,q0 in zip(G,G[1:]):
    z=sil(p0[1][-1][2],q0[1][0][1]);
    if not z:  # no pause: cut at the quietest instant
        m=(p0[1][-1][2]+q0[1][0][1])/2;r=range(int((m-.15)*100),int((m+.15)*100));e=min(r,key=lambda v:Lv[v])*.01;z=(e,e+.01);print('no pause before:',' '.join(q0[0][:4]))
    B.append(z)
last=len(q)-1-int(np.argmax(~q[::-1]));endv=(last+1)*.01
an=[(G[0][1][0][1],first)]
for k,(w,s) in enumerate(G):
    if k:
        z=B[k-1];late=[v for v in SI if v[0]>z[1] and v[1]<s[0][1]+.05 and s[0][1]-z[1]>.4];an.append((s[0][1],late[-1][1] if late else z[1]))
    for a,b in zip(s,s[1:]):
        if a[0][-1] in '،:؟.!':
            v=sil(a[2],b[1],False)
            if v and v[0]>an[-1][1]+.1 and (k>=len(B) or v[1]<B[k][0]):an+=[(a[2],v[0]),(max(b[1],a[2]+.01),v[1])]
    an.append((s[-1][2],B[k][0] if k<len(B) else endv))
ax,ay=map(list,zip(*an))
for k in range(1,len(ax)):ax[k]=max(ax[k],ax[k-1]+.001);ay[k]=max(ay[k],ay[k-1])
for w in ws:w[1],w[2]=float(np.interp(w[1],ax,ay)),float(np.interp(w[2],ax,ay))
cut=[(max(0,first-.03),(B[0][0]+.05) if B else endv+.05)]+[(max(B[k][0],B[k][1]-.035),min((B[k+1][0] if k+1<len(B) else endv)+.05,len(y)/SR)) for k in range(len(B))]
T=dict(s=[],caps=[]);P=[];t=.05;tail=0
for k,((w,s),(a,b)) in enumerate(zip(G,cut)):
    x=y[int(a*SR):int(b*SR)].copy();f=240;x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    if k:t+=max(0,X[k].get('gap',.55 if k==len(G)-1 else .28)-(s[0][1]-a)-tail)
    P.append((t,x));o=t-a;st=[round(v[1]+o,3) for v in s];T['s'].append(dict(t=w,w=st,end=round(s[-1][2]+o,3)));grp=[];cs=[]
    for i,(z,b0) in enumerate(zip(w,st)):
        grp.append(dict(t=z,s=b0));L=sum(len(v['t']) for v in grp);rem=0
        for v in w[i+1:]:
            rem+=1
            if v[-1] in '.!؟،:':break
        if i==len(w)-1 or (z[-1] in '.!؟،:' and len(grp)>1) or (rem>=2 and (len(grp)>=3 or L>=17)):cs.append(dict(w=grp,a=grp[0]['s']-.04));grp=[]
    for i,c in enumerate(cs):c['b']=cs[i+1]['a'] if i+1<len(cs) else T['s'][-1]['end']+.12
    T['caps']+=cs;tail=len(x)/SR-(s[-1][2]-a);t+=len(x)/SR
FLOW=spec.get('style')=='flow';lo=T['s'][-1]['w'][0]-.55;end=T['end']=round(max(t+.7,lo+3.3)*FPS)/FPS
def cue(c):
    if isinstance(c,(int,float)):return c
    m=re.match(r'^s(\d+)(?:\.(\d+|end))?([+-][\d.]+)?$',c)
    if not m:return float(c)
    s=T['s'][int(m[1])-1];return (s['end'] if m[2]=='end' else s['w'][int(m[2] or 0)])+float(m[3] or 0)
# ---------- scenes ----------
S=spec['scenes'];STOP=spec.get('stop')
if STOP:end=T['end']=round(cue(STOP)*FPS)/FPS                      # a short sample: stops there, no logo
else:S.append(dict(type='logo',a=round(lo,3),legal=spec.get('legal',['معلومة، مش نصيحة مالية'])))
for i,s in enumerate(S if STOP else S[:-1]):s['a']=0 if i==0 else round(cue(s['from'])-(.05 if FLOW else .08 if s.get('type')=='reveal' or s.get('cut') else .22),3)
for a,b in zip(S,S[1:]):
    a['b']=b['a']
    if b['a']-a['a']<.5:raise SystemExit(f"scene too short or out of order: {a.get('from')} -> {b.get('from')}")
S[-1]['b']=end
def check(o):  # a bad cue otherwise fails only at render time, buried under a code frame
    if isinstance(o,list):[check(v) for v in o]
    elif isinstance(o,dict):
        for k,v in o.items():
            if k in('at','until','valueAt','labelAt','revealAt','out','strikeAt') and isinstance(v,str):
                try:cue(v)
                except (IndexError,ValueError):raise SystemExit(f'bad cue "{v}" ({k}): no such sentence or word')
            else:check(v)
check(S)
KW=W+'/pub';shutil.rmtree(KW,ignore_errors=True);shutil.copytree(K+'/public',KW)
CUT=os.path.join(os.path.dirname(os.path.abspath(SPEC)),'cut')
if os.path.isdir(CUT):shutil.copytree(CUT,KW+'/cut')
def clip(j):
    s,name=j;s['key']=name;d=f'{KW}/work/{name}';os.makedirs(d);f=os.path.join(FD,s['clip']);w,h=map(int,run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0:s=x',f],capture_output=True,text=True).stdout.split()[0].split('x')[:2])
    vf=(f"crop={int(h*9/16)//2*2}:{h}:(iw-ow)*{s.get('focus',.5)}:0" if w/h>.5625 else f"crop={w}:{int(w*16/9)//2*2}:0:(ih-oh)*{s.get('focus',.5)}")+f',scale=1080:1920:flags=lanczos,setpts=PTS-STARTPTS,fps={FPS}'
    run(['ffmpeg','-nostdin','-v','error','-ss',str(s.get('start',0)),'-i',f,'-t',str(round(s['b']-s['a']+.2,2)) if 'b' in s else '1','-an','-vf',vf,'-q:v','3','-start_number','0',d+'/%04d.jpg']);s['frames']=len(glob.glob(d+'/*.jpg'))
    if s['type']=='footage' and 'b' in s and s['frames']<(s['b']-s['a'])*FPS-4:print(f"WARNING clip {s['clip']} is shorter than its scene; its last frame will freeze")
for s in S:s.setdefault('type','flow')
cv=spec.get('cover') or {'type':'none'};jobs=[(s,f'c{i}') for i,s in enumerate(S) if s['type']=='footage']+([(cv,'cover')] if cv['type']=='footage' else [])
cards=[e for s in S for e in s.get('els',[]) if e['k']=='card']
for i,e in enumerate(cards):e.update(a=0,b=e.get('len',3),type='card',key_=f'k{i}');jobs.append((e,f'k{i}'))
with TP(3) as ex:list(ex.map(clip,jobs))
json.dump(dict(spec=spec,T=T),open(W+'/props.json','w',encoding='utf-8'),ensure_ascii=False)
print('timeline',[(s['type'],s['a']) for s in S],'end',end,flush=True)
npx=K+'/node_modules/.bin/remotion'+('.cmd' if os.name=='nt' else '');GL=arg('--gl','angle' if os.name=='nt' else 'swangle');ex=[f'--gl={GL}','--log=error'];br=os.environ.get('REMOTION_BROWSER')
if br:ex.append('--browser-executable='+br)
MIX='--mix-only' in sys.argv and os.path.exists(W+'/v.mp4')   # new sound on the picture already rendered in OUTDIR/work
if not MIX:run([npx,'bundle','src/index.jsx','--out-dir',W+'/bundle','--public-dir',KW,'--log=error'],cwd=K)
def still(t,o,comp='reel'):run([npx,'still',W+'/bundle',comp,o,f'--props={W}/props.json',f'--frame={int(t*FPS)}','--image-format=jpeg','--jpeg-quality=93']+ex,cwd=K)
cover=lambda:still(spec.get('coverAt',1),OUT+'/reel-cover.jpg') if FLOW else still(0,OUT+'/reel-cover.jpg','cover')
if '--stills' in sys.argv:
    L=[float(v) for v in arg('--stills').split(',')];cover()
    with TP(2) as e:list(e.map(lambda j:still(j[1],f'{W}/st{j[0]:02d}.jpg'),enumerate(L)))
    run(['ffmpeg','-nostdin','-v','error','-y','-framerate','1','-i',W+'/st%02d.jpg','-vf',f'scale=300:-1,tile={min(8,len(L))}x{-(-len(L)//8)}','-frames:v','1',OUT+'/stills.jpg']);sys.exit()
if not MIX:cover()
N=round(end*FPS);J=max(1,min(3,(os.cpu_count() or 4)//4));E=[N*i//J for i in range(J+1)]
def part(i):
    for k in range(4):
        r=subprocess.run([npx,'render',W+'/bundle','reel',f'{W}/p{i}.mp4',f'--props={W}/props.json',f'--frames={E[i]}-{E[i+1]-1}','--muted','--codec=h264','--crf=21','--image-format=jpeg','--jpeg-quality=94','--color-space=bt709','--concurrency=3']+ex,cwd=K,capture_output=True,text=True,encoding='utf-8',errors='replace')
        if r.returncode==0:return
        print('retry part',i,r.stderr[-600:],flush=True)
    raise SystemExit('render failed')
if not MIX:
    with TP(J) as e:list(e.map(part,range(J)))
open(W+'/l.txt','w').write(''.join(f"file 'p{i}.mp4'\n" for i in range(J)));run(['ffmpeg','-nostdin','-v','error','-y','-f','concat','-i',W+'/l.txt','-c','copy',W+'/v.mp4'])
# ---------- sound design (owner, 30 Dec 2026): good, fitting sounds; never a boom, a ringing note or the same sound on every scene change ----------
# spec "sounds": [{"at":"s1.5","f":"shutter","db":0}] places each sound by hand (best). Without it, sounds follow the elements on screen.
AUTO={'pill':'card-place','ring':'counter','chomp':'bite','swap':'page-slide','fly':'coins-soft','shop':'card-place','grid':'film-rolls','card':'card-place'}
BAN={'hit','whoosh','whoosh-fast','pop','twinkle','cheer-pop','boing','zap','drawer','drawer-close','stamp'};G2=[]
if 'sounds' in spec:G2=[(max(0,cue(x['at'])),x['f'],x.get('db',0)) for x in spec['sounds']]
else:
    for s in S:
        for e in s.get('els',[]):
            k=e['k'];at=cue(e['at']) if 'at' in e else s['a'];f=e.get('sfx') or ('cross' if k=='big' and e.get('t') in('✕','✗','×') else AUTO.get(k))
            if f:G2+=[(at+e.get('dur',1.6)*(q+.75)/e.get('n',4)*.9,f,0) for q in range(e.get('n',4))] if k=='chomp' else [(at,f,0)]
    G2.sort();keep=[]
    for x in G2:
        if not keep or x[0]-keep[-1][0]>(.3 if x[1]=='bite' else 1.1):keep.append(x)
    G2=keep
# motion layer: the sound follows the camera and the marker. Light air made here (no bass at all), moving left/right/down/in with the picture; straight cuts stay silent.
G2=[(a,f,d) for a,f,d in G2];MO=[]
if spec.get('motion',True):
    for i,s in enumerate(S):
        mv='down' if s['type']=='logo' else s.get('move','down')
        if i and s['type'] in('flow','logo') and mv!='cut':MO.append((s['a']-(.2 if mv=='zoom' else .3),'air-'+mv+('-2' if i%2 else ''),-7))
        for e in s.get('els',[]):
            if e['k']=='words':MO+=[(T['s'][e['s']-1]['w'][n]-.03,'marker',-7) for n in (([e['key']] if isinstance(e.get('key'),int) else e.get('key') or [])[:1])]
    MO=[m for m in MO if m[1][:3]=='air' or not any(abs(m[0]-g[0])<.35 for g in G2)]
G2+=MO
G2.sort()
for x in G2:
    if x[1] in BAN:raise SystemExit(f'{x[1]} is a sound the owner rejected')
def src(p,I,d=None,loop=False,af=''):return pcm(p,*(['-af',af+f'loudnorm=I={I}:TP=-2:LRA=9','-ac','2']+(['-t',str(d)] if d else [])),) if not loop else np.frombuffer(run(['ffmpeg','-nostdin','-v','error','-stream_loop','-1','-t',str(d),'-i',p,'-af',af+f'loudnorm=I={I}:TP=-2:LRA=9','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
fade=lambda x,a,b:(lambda e:x*np.minimum(1,np.minimum(e/(a*SR),e[::-1]/(b*SR)))[:,None])(np.arange(len(x)))
def wav(p,b):
    w=wave.open(p,'wb');w.setnchannels(b.shape[1]);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(b,-1,1)*32767).astype('<i2').tobytes());w.close()
NS=round(end*SR);v=np.zeros((NS,1),np.float32)
for s,x in P:k=int(s*SR);x=x[:NS-k];v[k:k+len(x),0]+=x
wav(W+'/voice.wav',v);b=src(W+'/voice.wav',-15).reshape(-1,2)[:NS].copy();b=np.vstack([b,np.zeros((NS-len(b),2),np.float32)]);vo=b[:,0].copy();only_voice=b.copy()
vr=np.array([np.sqrt((vo[k:k+2400]**2).mean()) for k in range(0,NS,2400)]);VR=np.sqrt((vr[vr>.02]**2).mean());used={}
def air(name):  # a soft swish: bands of noise light up one after another, so it moves; 700 Hz and up only
    mv=name.split('-')[1];two=name.endswith('-2');d=.42 if mv!='zoom' else .5;n=int(d*SR);e=np.arange(n)/SR/d;z=np.random.default_rng(11 if two else 4).normal(size=n);Z=np.fft.rfft(z);f=np.fft.rfftfreq(n,1/SR)
    c=np.geomspace(1100,5200,7)*(1.18 if two else 1);c=c if mv in('zoom','right','left') else c[::-1];o=np.zeros(n)
    for q,h in enumerate(c):o+=np.fft.irfft(Z*np.exp(-(np.log2(np.maximum(f,1)/h)/.33)**2),n)/np.sqrt(h)*np.exp(-((e-(.24+.52*q/6))/.13)**2)
    o*=np.sin(np.pi*e)**.7;p={'right':.25+.5*e,'left':.75-.5*e}.get(mv,np.full(n,.5));return np.stack([o*np.cos(p*np.pi/2),o*np.sin(p*np.pi/2)],1).astype(np.float32)
def one(f):  # alternate takes (name.mp3, name.b.mp3), no lows, same loudness for every sound, soft edges
    n=used[f]=used.get(f,-1)+1
    if f[:4]=='air-':x=air(f)
    else:
        try:q=snd(f+'.b') if n%2 else snd(f)
        except SystemExit:q=snd(f)
        x=pcm(q,'-af','highpass=f=170,highpass=f=170,lowpass=f=9500','-ac','2').reshape(-1,2).copy();m=np.abs(x).max(1);h=np.nonzero(m>m.max()*.06)[0];x=x[max(0,h[0]-240):h[-1]+1]
    r=np.sqrt(np.convolve((x**2).mean(1),np.ones(2400)/2400,'same').max());x=x*(VR*10**(-9/20)/r);x=x*min(1,.35/np.abs(x).max());return fade(x,.003,.06)
for t0,f,d in G2:x=one(f);k=round(t0*SR);x=x[:NS-k];b[k:k+len(x)]+=x*10**(d/20)
# no music: the owner wants sound effects that fit the editing, not music (30 Dec 2026). A "music" key in a spec is ignored.
wav(W+'/background.wav',b-only_voice)               # effects + music without the narrator, to check them alone
wav(W+'/m.wav',b*min(1,.95/np.abs(b).max()))
def L(p):e=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,errors='replace').stderr;return float(re.findall(r'I:\s+(-?[\d.]+)',e)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',e)[-1])
g=-14-L(W+'/m.wav')[0]
for _ in range(2):run(['ffmpeg','-nostdin','-v','error','-y','-i',W+'/m.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=2:release=60:level=false,aresample=48000',W+'/f.wav']);g+=-14-L(W+'/f.wav')[0]
o=OUT+'/reel.mp4';run(['ffmpeg','-nostdin','-v','error','-y','-i',W+'/v.mp4','-i',W+'/f.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',o])
# ---------- checks ----------
pr=json.loads(run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_type,duration,nb_read_packets,width,height','-of','json',o],capture_output=True,text=True).stdout)['streams'];vs=next(s for s in pr if s['codec_type']=='video');au=next(s for s in pr if s['codec_type']=='audio')
bd=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',o,'-vf','blackdetect=d=0.1:pix_th=0.04','-an','-f','null','-'],capture_output=True,text=True,errors='replace').stderr
I,TPk=L(o);h=None
if os.environ.get('ELEVENLABS_API_KEY'):
    h=stt(o);open(OUT+'/final.stt.txt','w',encoding='utf-8').write(h)
qa=dict(frames=int(vs['nb_read_packets']),frames_expected=N,video_s=float(vs['duration']),audio_s=float(au['duration']),lufs=I,true_peak=TPk,black='black_start' in bd,take=best,take_score=dict((n,s) for s,n in R)[best] if not spec.get('take') or best in [n for _,n in R] else None,final_speech_score=score(h) if h else None,mb=round(os.path.getsize(o)/1e6,1),seconds=end,sound='effects-only',effects=len(G2))
qa['pass']=qa['frames']==N and abs(qa['video_s']-qa['audio_s'])<.06 and abs(I+14)<.6 and TPk<=-1 and not qa['black'] and qa['mb']<100 and (h is None or qa['final_speech_score']>=.85) and bool(STOP or 15<=end<=62)
json.dump(qa,open(OUT+'/qa.json','w'),indent=1);print(json.dumps(qa))
c=24;run(['ffmpeg','-nostdin','-v','error','-y','-i',o,'-vf',f'fps={c}/{end},scale=300:-1,tile=8x3','-frames:v','1',OUT+'/contact.jpg'])
