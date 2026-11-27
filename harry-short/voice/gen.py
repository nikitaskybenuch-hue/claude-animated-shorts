import json, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('/tmp/hp/models/kokoro.onnx','/tmp/hp/models/voices.bin')
lines=[l.strip() for l in open('SCRIPT.md').read().split('## Voice-over (one line per beat)')[1].strip().splitlines() if l.strip()]
SR=24000; out=[]; cues=[]; t=0.0
for i,l in enumerate(lines):
    s,sr=k.create(l, voice='am_michael', speed=1.08, lang='en-us')
    d=len(s)/sr
    out.append(s); 
    gap=0.28 if i not in (0,) else 0.35
    out.append(np.zeros(int(gap*sr),dtype=np.float32))
    # word timings by char weight
    words=l.split(); w=np.array([len(x)+2 for x in words],float); w/=w.sum()
    ts=t+np.concatenate([[0],np.cumsum(w)[:-1]])*d
    cues.append({'i':i,'text':l,'start':round(t,3),'end':round(t+d,3),'words':[{'w':a,'t':round(float(b),3)} for a,b in zip(words,ts)]})
    t+=d+gap
a=np.concatenate(out); sf.write('voice/voice.wav',a,SR)
json.dump(cues,open('voice/cues.json','w'),indent=1)
print('total',t, [ (c['start'],c['end']) for c in cues])
