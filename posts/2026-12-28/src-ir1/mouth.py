import json,subprocess,numpy as np
L=json.load(open('lines.json'));S=json.load(open('starts.json'))['starts']
raw=subprocess.run(['ffmpeg','-loglevel','error','-i','voice/all.wav','-f','s16le','-ac','1','-ar','48000','-'],capture_output=True).stdout
x=np.frombuffer(raw,np.int16).astype(np.float32)/32768;hop=1600;n=len(x)//hop+30
rms=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) if i*hop<len(x) else 0 for i in range(n)])
ends=S[1:]+[len(x)/48000]
M={k:[0.0]*n for k in set(w for w,_ in L)}
for i,(w,_) in enumerate(L):
    a,b=int(S[i]*30),int(ends[i]*30)+1;seg=rms[a:b];p=np.percentile(seg,90)+1e-6
    for f in range(a,min(b,n)):M[w][f]=round(float(min(1,max(0,(rms[f]/p-0.12)/0.88))),3)
json.dump(M,open('mouth.json','w'))
print(n,{k:sum(1 for v in M[k] if v>0.2) for k in M})
