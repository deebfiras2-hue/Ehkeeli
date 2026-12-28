#!/usr/bin/env python3
"""Investor Room mix: voice -14 LUFS, music bed ~20 dB under (cut by the record scratch at the freeze, curious bed under the
explanation), sfx ~12 dB under the voice, synthesized record scratch + soft heartbeat (series signature). -> out/mix.wav + stems"""
import json,subprocess,numpy as np,re
R=48000;root='../../..'
def load(f):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','s16le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
def save(f,x):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','pcm_f32le',f],input=np.clip(x,-1,1).astype(np.float32).tobytes(),check=True)
def lufs(f):
    o=subprocess.run(['ffmpeg','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1])
def db(x):return 10**(x/20)
C=json.load(open('cues.json'));END=C['END'];N=int((END+0.05)*R)
v=load('voice/all.wav');save('out/v.wav',v);g=db(-14-lufs('out/v.wav'));voice=np.zeros(N);voice[:len(v)]=v[:N]*g
vr=np.sqrt(np.mean(voice[np.abs(voice)>0.01]**2))  # active voice rms
rng=np.random.default_rng(7)
def scratch():
    n=int(0.42*R);t=np.arange(n)/R;env=np.minimum(1,t/0.01)*np.exp(-t*4)
    sp=np.interp(t,[0,0.1,0.2,0.32,0.42],[0.2,1.6,-1.2,1.4,0.1])          # platter speed back and forth
    ph=np.cumsum(sp)/R;noise=rng.standard_normal(n)
    tone=np.sign(np.sin(2*np.pi*ph*420))*0.4+np.sin(2*np.pi*ph*840)*0.4
    k=np.abs(sp);s=(tone*k+noise*0.5*k)*env
    a=np.exp(-2*np.pi*2500/R);y=np.zeros(n);p=0
    for i in range(n):p=a*p+(1-a)*s[i];y[i]=p
    return y
def heart(dur):
    n=int(dur*R);y=np.zeros(n);T=0.86
    for b0 in np.arange(0,dur,T):
        for off,amp in((0,1),(0.2,0.65)):
            st=int((b0+off)*R);m=int(0.16*R);t=np.arange(m)/R
            th=np.sin(2*np.pi*(48+30*np.exp(-t*30))*t)*np.exp(-t*22)*amp
            e=min(n,st+m);y[st:e]+=th[:e-st]
    return y
sfx=np.zeros(N)
def put(x,t,rel=-12,base=None):
    r=np.sqrt(np.mean(x[np.abs(x)>0.02*np.max(np.abs(x))]**2))+1e-9;x=x/r*vr*db(rel);st=int(t*R);e=min(N,st+len(x))
    if st<N:sfx[st:e]+=x[:e-st]
S=lambda n:load(f'{root}/assets/sfx/{n}.mp3')
for t in C['whips']:put(S('whoosh-fast'),max(0,t-0.05),-14)
for t in C['pops']:put(S('pop'),t,-15)
for t in C['cuts']:put(S('tick'),t,-17)
put(scratch(),C['tF'],-10)
put(S('snap'),C['gold'],-14)
for a,b in C['heart']:put(heart(b-a),a,-13)
# music: tense bed on the stage, curious bed under the explanation, nothing for 0.45 s after the scratch
def bed(f,a,b,start,fi=0.05,fo=0.35):
    m=load(f'{root}/assets/music/{f}.mp3')[int(start*R):];n=int((b-a)*R);m=np.resize(m,n) if len(m)<n else m[:n]
    t=np.arange(n)/R;env=np.minimum(1,t/fi)*np.minimum(1,(b-a-t)/fo);out=np.zeros(N);st=int(a*R);out[st:st+n]=(m*env)[:N-st];return out
mus=bed('tense-1',0,C['tF']+0.02,4.0,0.01,0.03)+bed('curious-1',C['tF']+0.45,C['tU']+0.1,2.0,0.4,0.15)+bed('tense-1',C['tU'],END,4.0+C['tF'],0.1,1.2)
save('out/m.wav',mus);mg=db(-14-18.5-lufs('out/m.wav'));mus*=mg
# gentle duck while speaking (about 3 dB more)
env=np.convolve((np.abs(voice)>0.02).astype(float),np.ones(int(0.25*R))/int(0.25*R),'same');mus*=1-0.3*np.clip(env*3,0,1)
for nm,x in(('stem_voice',voice),('stem_music',mus),('stem_sfx',sfx)):save(f'out/{nm}.wav',x)
mix=(voice+mus+sfx)*db(-8);save('out/mix0.wav',mix)
def master(G):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/mix0.wav','-af',f'acompressor=threshold=-26dB:ratio=2.5:attack=8:release=150:knee=6,volume={G:.2f}dB,alimiter=limit=0.76:attack=3:release=60:level=disabled','-ar','48000','-c:a','pcm_s16le','out/mix.wav'],check=True)
    return lufs('out/mix.wav')
G=6.0
for _ in range(4):
    l=master(G);
    if abs(l+14)<0.15:break
    G+=-14-l
print('voice',lufs('out/stem_voice.wav'),'music',lufs('out/stem_music.wav'),'sfx',lufs('out/stem_sfx.wav'),'mix',l,'gain',G)
