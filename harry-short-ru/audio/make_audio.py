import json, numpy as np, subprocess, soundfile as sf
import json as _j
TM=_j.load(open('timing.json')); DS=TM['DS']; NS=TM['NS']; DUR=TM['NEND']+0.0
SR=48000; N=int(SR*DUR)
rs=np.random.default_rng(5)
def W(T):
    i=max(k for k in range(len(DS)) if T>=DS[k]-1e-9)
    d1=DS[i+1] if i+1<len(DS) else TM['DEND']; n1=NS[i+1] if i+1<len(NS) else TM['NEND']
    return NS[i]+(T-DS[i])*(n1-NS[i])/(d1-DS[i])
def env(n,a=.003,d=.2,pw=2):
    t=np.arange(n)/SR; e=np.minimum(t/a,1)*np.exp(-t/d*pw); return e
def sine(f,n,ph=0): return np.sin(2*np.pi*f*np.arange(n)/SR+ph)
def lp(x,fc):  # one-pole lowpass
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def hp(x,fc): return x-lp(x,fc)
def put(buf,t,x,g=1.0):
    i=int(t*SR); 
    if i<0 or i>=len(buf): return
    j=min(len(buf),i+len(x)); buf[i:j]+=x[:j-i]*g
def noise(n): return rs.standard_normal(n)
# ---- SFX ----
def s_stamp(k=0):
    n=int(.35*SR); t=np.arange(n)/SR; f=95*2**(k/24)
    thump=np.sin(2*np.pi*(f*np.exp(-t*14)+40)*t)*np.exp(-t*16)
    slap=hp(noise(n),900)*np.exp(-t*50)*.5
    return (thump*1.0+slap)*0.9
def s_thud():
    n=int(.3*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*(70*np.exp(-t*10)+45)*t)*np.exp(-t*18)*.7+lp(noise(n),2500)*np.exp(-t*40)*.35)
def s_whoosh(d=.5,f0=300,f1=3000):
    n=int(d*SR); x=noise(n); out=np.zeros(n); 
    # moving band via varying lowpass blocks
    blk=512; y=0.0
    for i in range(0,n,blk):
        fc=f0*(f1/f0)**(np.sin(np.pi*i/n)**1.0); a=np.exp(-2*np.pi*fc/SR)
        seg=x[i:i+blk]
        for j in range(len(seg)): y=(1-a)*seg[j]+a*y; out[i+j]=y
    e=np.sin(np.pi*np.arange(n)/n)**1.5
    return hp(out,150)*e*3.0
def s_ding():
    n=int(1.3*SR); t=np.arange(n)/SR
    return (sine(1568,n)*np.exp(-t*3.5)*.5+sine(2349,n)*np.exp(-t*5)*.3+sine(3136,n)*np.exp(-t*8)*.15)*.8
def s_pop():
    n=int(.18*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(500+2200*t*3)*t)*np.exp(-t*25)*.6
def s_page():
    n=int(.28*SR); t=np.arange(n)/SR; return hp(noise(n),2500)*np.sin(np.pi*np.clip(t/.28,0,1))**2*.5
def s_slam():
    n=int(.5*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(80*np.exp(-t*8)+35)*t)*np.exp(-t*9)*1.0+hp(noise(n),600)*np.exp(-t*30)*.6
def s_tada():
    n=int(1.6*SR); out=np.zeros(n)
    for k,f in enumerate([523,659,784,1047,1319]): put(out,k*.07,sine(f,int(1.2*SR))*np.exp(-np.arange(int(1.2*SR))/SR*3.0)*.35)
    return out
def s_cricket():
    n=int(1.2*SR); t=np.arange(n)/SR; g=((t*4)%1<.25)*1.0; return sine(4300,n)*g*np.exp(-t*1.5)*.18
def s_sparkle():
    n=int(.9*SR); out=np.zeros(n)
    for k in range(9): f=1800+rs.random()*3000; put(out,k*.06,sine(f,int(.25*SR))*np.exp(-np.arange(int(.25*SR))/SR*14)*.2)
    return out
def s_riser(d=1.2):
    n=int(d*SR); t=np.arange(n)/SR; f=200+1800*(t/d)**2; ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)*.25+hp(noise(n),2000)*.12)*(t/d)**1.5
sf_=np.zeros(N)
ev=json.load(open('events.json'))
last={}; mingap={'stamp':.15,'thud':.1,'page':.5,'cricket':99,'pop':.3,'whoosh':.5,'ding':.5,'slam':.5,'tada':.5}
evs=[]
for e in sorted(ev['ev'],key=lambda e:e['t']):
    k=e['type']; 
    if k in last and e['t']-last[k]<mingap.get(k,.3): continue
    last[k]=e['t']; evs.append(e)
cnt={}
for e in evs:
    k=e['type']; t=e['t']
    if k=='stamp': put(sf_,t,s_stamp(e['v']),1.0)
    elif k=='thud': put(sf_,t,s_thud(),.9)
    elif k=='whoosh': put(sf_,t-.1,s_whoosh(.6),.5)
    elif k=='ding': put(sf_,t,s_ding(),.8)
    elif k=='pop': put(sf_,t,s_pop(),.8)
    elif k=='page': put(sf_,t,s_page(),.9)
    elif k=='slam': put(sf_,t,s_slam(),1.0)
    elif k=='tada': put(sf_,t,s_tada(),.8)
    elif k=='cricket': put(sf_,t,s_cricket(),1.0)
def putw(buf,T,x,g=1.0): put(buf,W(T),x,g)
# manual extras
putw(sf_,2.6,s_whoosh(.6,200,2500),.5)         # envelopes fall
putw(sf_,2.95,s_whoosh(.5,300,3500),.6); putw(sf_,3.0,s_riser(.9),.5)
putw(sf_,3.95,s_tada(),.9); putw(sf_,4.0,s_sparkle(),.7)   # 13th = yes
putw(sf_,4.15,s_pop(),1.0); putw(sf_,4.3,s_sparkle(),.5)    # Alice
putw(sf_,5.55,s_riser(.5),.5); putw(sf_,6.0,s_whoosh(.5,400,5000),.7)
putw(sf_,14.0,s_whoosh(.4),.4); putw(sf_,16.2,s_pop(),.8)    # mail
for k in range(12): putw(sf_,17.0+k*.17,s_whoosh(.35,300,2500),.28)
putw(sf_,19.7,s_whoosh(.4),.4); putw(sf_,22.5,s_sparkle(),.4); putw(sf_,26.2,s_riser(.7),.5)
putw(sf_,26.85,s_whoosh(.4,300,4000),.7)
for k in range(8): putw(sf_,26.9+k*.11,s_thud(),.35)    # running steps
putw(sf_,30.5,s_whoosh(.4),.4)
for i,t in enumerate([30.9,31.45,32.0,32.55,33.1]): putw(sf_,t,s_pop(),.5)
putw(sf_,33.6,s_whoosh(.4,200,1500),.6)
putw(sf_,35.9,s_whoosh(.4),.4); putw(sf_,37.8,s_pop(),.9); putw(sf_,37.85,s_sparkle(),.6); putw(sf_,38.6,s_thud(),.4);putw(sf_,38.9,s_thud(),.4);putw(sf_,39.2,s_thud(),.4)
putw(sf_,38.7,s_whoosh(.3,400,2000),.3); putw(sf_,40.0,s_sparkle(),.6)
putw(sf_,41.0,s_whoosh(.4),.4); putw(sf_,42.4,s_pop(),.8); putw(sf_,45.75,s_whoosh(.4),.4)
putw(sf_,53.8,s_riser(.6),.4); putw(sf_,54.15,s_slam(),.7); putw(sf_,54.2,s_whoosh(.8,300,4000),.5)
for k in range(10): putw(sf_,55.3+k*.12,s_thud(),.22)
putw(sf_,56.6,s_sparkle(),.8); putw(sf_,58.4,s_whoosh(.5,300,5000),.7)
# ---- music ----
mus=np.zeros(N); BPM=116; beat=60/BPM
def pluck(f,d=.5,h=(1,.5,.25,.12)):
    n=int(d*SR); t=np.arange(n)/SR; x=sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h)); return x*np.exp(-t*7)
def marimba(f,d=.6):
    n=int(d*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*30))*np.exp(-t*6)
def kick(): 
    n=int(.25*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(120*np.exp(-t*25)+42)*t)*np.exp(-t*12)
def hat(): n=int(.06*SR); return hp(noise(n),6000)*np.exp(-np.arange(n)/SR*70)*.5
def midi(m): return 440*2**((m-69)/12)
prog=[(48,[60,64,67]),(55,[59,62,67]),(57,[60,64,69]),(53,[60,65,69])]  # C G Am F
def section(t0,t1,style):
    t=t0; bar=0
    while t<t1-1e-6:
        root,ch=prog[bar%4]
        for b in range(4):
            tb=t+b*beat
            if tb>=t1: break
            if style=='tense':
                if b%2==0: put(mus,tb,kick(),.9)
                put(mus,tb,pluck(midi(root-12 if b<2 else root-7),.4),.5)
                put(mus,tb+beat/2,hat(),.4)
            elif style=='bounce':
                put(mus,tb,pluck(midi(root-12 if b%2==0 else root-5),.35),.55)
                if b%2==0: put(mus,tb,kick(),.5)
                put(mus,tb+beat/2,hat(),.35)
                for j,m in enumerate(ch): put(mus,tb+beat/2+j*.012,pluck(midi(m+12),.3),.18)
                if b==0 and bar%2==1: 
                    for q,m in enumerate([ch[2]+12,ch[1]+12,ch[0]+12,ch[1]+12]): put(mus,tb+q*beat/4*1.0,marimba(midi(m+12),.3),.2)
            elif style=='night':
                for q,m in enumerate([ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12]): put(mus,tb+q*beat/4*2,marimba(midi(m+12),.9),.28)
                if b==0: put(mus,tb,pluck(midi(root-12),1.5,(1,.3)),.35)
            elif style=='epic':
                put(mus,tb,pluck(midi(root-12 if b%2==0 else root),.35),.6)
                put(mus,tb,kick(),.7); put(mus,tb+beat/2,hat(),.5)
                for j,m in enumerate(ch): put(mus,tb+j*.01,pluck(midi(m+12),.4),.3)
                for q,m in enumerate([ch[2]+24,ch[1]+24,ch[0]+24,ch[2]+24]): put(mus,tb+q*beat/4,marimba(midi(m),.3),.22)
        t+=4*beat; bar+=1
section(0,NS[1],'tense'); section(NS[1],NS[8],'bounce'); section(NS[8],NS[9],'night'); section(NS[9],DUR,'epic')
# ---- voice ----
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','../voice/voice.wav','-ar','48000','voice48.wav'])
v,_=sf.read('voice48.wav'); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
# ducking
w=int(.05*SR); e=np.convolve(np.abs(voice),np.ones(w)/w,mode='same'); e=np.clip(e*14,0,1)
a=np.exp(-1/(.12*SR)); sm_=np.zeros(N); s=0.0
for i in range(0,N,16):
    s=max(e[i],s*a**16) if e[i]>s else s*a**16; sm_[i:i+16]=s
duck=1-.62*sm_
sf_*= (1-.35*sm_)
fade=np.clip((N-np.arange(N))/(.5*SR),0,1)
voice_g=1.0; mus_g=.22; sfx_g=.34
mix=voice*voice_g+mus*duck*mus_g+sf_*sfx_g
mix*=fade; mix=np.tanh(mix*1.1)/1.1
sf.write('mix_raw.wav',mix.astype(np.float32),SR)
json.dump(evs,open('events_dedup.json','w'))
print('events',len(evs))
