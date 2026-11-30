import subprocess,wave,contextlib,json,re,difflib,numpy as np
from faster_whisper import WhisperModel
def tts_text(t):
    for a,b in (('Дебру','Дэ́бру'),('Дебре','Дэ́бре'),('Деброй','Дэ́брой'),('Дебра','Дэ́бра')): t=t.replace(a,b)
    return t
V='/home/user/claude-animated-shorts/DEXTER_SEASON_1/voice'
LS='0.70'
m=WhisperModel("small",device="cpu",compute_type="int8")
def load(p):
    b=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    return np.frombuffer(b,dtype=np.float32)
def norm(w): return re.sub(r'[^\wё]','',w.lower().replace('ё','е'))
def sim(a,b): return difflib.SequenceMatcher(None,a,b).ratio()
out_words={}; tot=0
for l in open(V+'/vo_script.txt',encoding='utf8').read().splitlines():
    n,t=l.split('|',1); n=int(n)
    wav=f'{V}/scenes/s{n:02d}.wav'
    subprocess.run(['python','-m','piper','-m','voices/ru_RU-denis-medium.onnx','-f',wav,'--length-scale',LS,'--sentence-silence','0.10'],input=tts_text(t).encode(),capture_output=True)
    with contextlib.closing(wave.open(wav)) as w: d=w.getnframes()/w.getframerate()
    segs,_=m.transcribe(load(wav),language="ru",word_timestamps=True)
    asr=[(norm(w.word),w.start,w.end) for sg in segs for w in sg.words]
    sw=t.split(); sn=[norm(x) for x in sw]
    # greedy ordered alignment
    anchors={}; j=0
    for i,x in enumerate(sn):
        best=None
        for k in range(j,min(j+3,len(asr))):
            s=sim(x,asr[k][0])
            if s>=0.6 and (best is None or s>best[0]): best=(s,k)
        if best: anchors[i]=best[1]; j=best[1]+1
    st=[None]*len(sw); en=[None]*len(sw)
    for i,k in anchors.items(): st[i]=asr[k][1]; en[i]=asr[k][2]
    first=asr[0][1] if asr else 0.0; last=asr[-1][2] if asr else d
    # interpolate gaps by char weight
    i=0
    while i<len(sw):
        if st[i] is None:
            a=i
            while i<len(sw) and st[i] is None: i+=1
            t0=en[a-1] if a>0 else first; t1=st[i] if i<len(sw) else last
            wts=[len(sn[x])+2 for x in range(a,i)]; sm=sum(wts); c=t0
            for x,wt in zip(range(a,i),wts):
                st[x]=c; c+=(t1-t0)*wt/sm; en[x]=c
        else: i+=1
    out_words[n]={'dur':round(d,3),'words':[{'w':sw[i],'s':round(st[i],3),'e':round(en[i],3)} for i in range(len(sw))]}
    tot+=d; print(n,round(d,2),'anchored',len(anchors),'/',len(sw))
json.dump(out_words,open(V+'/words.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print('total',round(tot,1))
