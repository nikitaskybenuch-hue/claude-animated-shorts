"""Builds voice_final.wav (voice spliced with dramatic gaps), timings.json (word timings), music + final mix audio.wav."""
import json, subprocess, wave, numpy as np, os
SR = 44100
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","public/voice.mp3","-ac","1","-ar",str(SR),"/tmp/voice_raw.wav"],check=True)
with wave.open("/tmp/voice_raw.wav") as w:
    v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)/32768

START = 2.6   # voice starts after title intro
TOTAL = 60.0
# (cut_time_in_original, extra_gap_after_cut)
CUTS = [(5.97,.8),(12.63,.5),(19.17,.5),(25.17,.4),(29.13,.5),(34.42,.7),(40.72,.8)]
def to_final(t):
    extra = sum(g for c,g in CUTS if t >= c)
    return START + t + extra
out = np.zeros(int(TOTAL*SR), np.float32)
bounds = [0]+[c for c,_ in CUTS]+[len(v)/SR]
for i in range(len(bounds)-1):
    a,b = bounds[i],bounds[i+1]
    seg = v[int(a*SR):int(b*SR)]
    st = int(to_final(a+1e-6)*SR)
    out[st:st+len(seg)] += seg
np.save("/tmp/voice_final.npy", out)

PH = [  # text, start, end (original time)
("Three hundred thousand years ago,",0,1.87),("we were small...",2.22,2.97),("and the night was enormous.",3.67,5.65),
("Then we learned to share stories around a fire.",6.30,8.85),("And stories turned strangers into tribes.",9.39,12.31),
("Ten thousand years ago,",12.95,14.25),("we planted seeds,",14.49,15.71),("and stayed.",16.01,16.58),
("Villages became cities.",17.25,18.96),("We built walls,",19.37,20.37),("wrote laws, and learned to count the stars.",20.56,23.28),
("We crossed oceans.",23.77,25.05),("We printed ideas,",25.30,26.57),("and ideas changed the world.",26.83,28.82),
("Then came steam,",29.43,30.58),("and electricity...",30.86,31.77),("and the darkness began to glow.",32.36,34.06),
("Today, billions of us live inside glowing cities,",34.79,38.27),("and every window is a story.",38.56,40.38),
("But the story is not finished.",41.06,42.77),("And we are still the ones writing it.",43.17,45.40)]
phr=[]
for text,a,b in PH:
    words=text.split(); lens=np.array([len(w)+1.5 for w in words]); cum=np.concatenate([[0],np.cumsum(lens)])/lens.sum()
    fa,fb=to_final(a+1e-6),to_final(b-1e-6)
    ws=[{"w":w,"s":round(fa+(fb-fa)*cum[i],3),"e":round(fa+(fb-fa)*cum[i+1],3)} for i,w in enumerate(words)]
    phr.append({"text":text,"s":round(fa,3),"e":round(fb,3),"words":ws})
json.dump(phr, open("src/phrases.json","w"), indent=1)

# ---------------- music ----------------
rng = np.random.default_rng(7)
N = int(TOTAL*SR); t = np.arange(N)/SR
def midi(m): return 440*2**((m-69)/12)
def env_adsr(n, a, r):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    e[:na]=np.linspace(0,1,na)**1.5
    e[-nr:]*=np.linspace(1,0,nr)**1.5
    return e
def pad(freqs, dur, amp=1.0):
    n=int(dur*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for f in freqs:
        for d in (-0.07,0,0.07):
            ff=f*2**(d/12)
            s+=np.sin(2*np.pi*ff*tt+rng.uniform(0,6))*1+0.35*np.sin(2*np.pi*2*ff*tt)+0.12*np.sin(2*np.pi*3*ff*tt)
    s*=1/(len(freqs)*3)
    return s*env_adsr(n,2.2,2.5)*amp
def pluck(f, dur=2.4, amp=1.0):
    n=int(dur*SR); tt=np.arange(n)/SR
    s=sum(np.sin(2*np.pi*f*k*tt)*(1/k**1.4)*np.exp(-tt*(1.6+k*1.1)) for k in range(1,7))
    s*=np.minimum(1,tt*400)
    return s*amp
music=np.zeros(N)
def add(sig, at):
    i=int(at*SR); sig=sig[:max(0,N-i)]; music[i:i+len(sig)]+=sig
CH=[ [38,50,53,57,62],[34,46,50,53,58],[41,53,57,60,65],[36,48,52,55,60] ] # Dm Bb F C
CHT=[ [62,65,69],[58,62,65],[60,65,69],[60,64,67] ]
bar=8.0
for i in range(8):
    at=i*bar-0.5
    if at<0: at=0
    ch=CH[i%4]; lvl=0.55 if i<2 else 0.8 if i<4 else 1.0
    add(pad([midi(m) for m in ch],bar+3,0.5*lvl),at)
    if i>=1: add(pad([midi(m+12) for m in CHT[i%4]],bar+3,0.22*lvl),at)
# arpeggios: enter at 16s, denser from 40s
step=0.5
tt=16.0
while tt<57:
    ci=int(tt//bar)%4
    dens = 1 if tt<34 else 2 if tt<40 else 2.0
    notes=CHT[ci]+[CHT[ci][0]+12]
    k=int(round(tt/step))
    n=midi(notes[k%4]+(12 if tt>=40 else 0))
    amp=0.16*(0.7 if tt<24 else 1.0)*(1.2 if tt>=40 else 1)
    if tt<34 and k%2: pass
    else: add(pluck(n,2.4,amp),tt)
    tt+=step if tt>=34 else step*2
# slow melody motif (D F A ...), on key moments
mel=[(2.6,74),(5.0,72),(9.4,74),(12.0,77),(16.5,76),(23.6,77),(30.0,79),(34.4,81),(40.4,81),(47.5,74),(50,77),(52.5,81)]
for a,m in mel: add(pluck(midi(m),3.5,0.2),a)
# riser 33.5-40.4 (electric shimmer)
rs=np.zeros(N); a0,a1=33.5,40.4
i0,i1=int(a0*SR),int(a1*SR); x=np.linspace(0,1,i1-i0)
rs[i0:i1]=np.sin(2*np.pi*(220+880*x**2)*t[i0:i1])*x**2*0.06+rng.normal(0,1,i1-i0)*x**3*0.02
music+=rs
# final swell + chord 52-60
fin=pad([midi(m) for m in [38,50,57,62,65,69,74]],9,1.3); add(fin,51.5)
# fade in/out
music*=np.clip(t/1.5,0,1)*np.clip((TOTAL-t)/2.5,0,1)
# reverb
ir=rng.normal(0,1,int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR*2.2); ir[:50]=0
L=1<<int(np.ceil(np.log2(N+len(ir))))
wet=np.fft.irfft(np.fft.rfft(music,L)*np.fft.rfft(ir,L),L)[:N]; wet*=np.abs(music).max()/(np.abs(wet).max()+1e-9)
music=music*0.6+wet*0.55
# ---------------- fx ----------------
fx=np.zeros(N)
def crackle(a,b,lvl):
    for _ in range(int((b-a)*14)):
        at=rng.uniform(a,b); n=int(rng.uniform(.004,.02)*SR); i=int(at*SR)
        burst=rng.normal(0,1,n)*np.exp(-np.linspace(0,7,n))*rng.uniform(.3,1)*lvl
        fx[i:i+n]+=burst
crackle(0,17,0.05)
# wind
w=rng.normal(0,1,N); k=np.ones(400)/400; w=np.convolve(w,k,'same'); w=np.convolve(w,np.ones(60)/60,'same')
fx+=w*(0.9+0.5*np.sin(t*0.4))*0.18*np.clip((12-t)/12,0,1)
# whoosh at scene changes
def whoosh(at,dur=0.9,lvl=0.07):
    i=int(at*SR); n=int(dur*SR); nn=rng.normal(0,1,n); nn=np.convolve(nn,np.ones(12)/12,'same')
    e=np.sin(np.linspace(0,np.pi,n))**2; fx[i:i+n]+=nn*e*lvl
for at in [9.1,16.2,23.3,27.3,29.7,34.1,40.1,47.2]: whoosh(at)
# city hum/traffic 40-48, rocket rumble 53-58
h=np.convolve(rng.normal(0,1,N),np.ones(150)/150,'same')
fx+=h*0.35*np.clip((t-39)/3,0,1)*np.clip((49-t)/3,0,1)
fx+=h*1.2*np.clip((t-52.5)/2,0,1)*np.clip((58-t)/3,0,1)*0.35
# ---------------- mix ----------------
voice=np.load("/tmp/voice_final.npy")
env=np.abs(voice); k=int(0.25*SR); env=np.convolve(env,np.ones(k)/k,'same'); duck=1-0.45*np.clip(env/0.04,0,1)
mus=music/np.abs(music).max()*0.42*duck
fxm=fx/ (np.abs(fx).max()+1e-9)*0.25
mix=voice*1.0+mus+fxm
mix/=max(1,np.abs(mix).max()/0.95)
st=np.stack([mix, mix],1)
# slight stereo width on music
st[:,0]+=np.roll(mus,40)*0.15; st[:,1]-=np.roll(mus,40)*0.15
st=np.clip(st,-1,1)
with wave.open("public/audio.wav","wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
print("ok", len(st)/SR, "voice ends", to_final(45.40))
