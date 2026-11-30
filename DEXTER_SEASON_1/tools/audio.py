"""Original soundtrack + mix. Everything is synthesized here: no third-party audio, no licences needed.
Run with the venv python (numpy+scipy)."""
import json, subprocess, wave, numpy as np
from scipy import signal
R = '/home/user/claude-animated-shorts/DEXTER_SEASON_1'
SR = 48000
rng = np.random.default_rng(7)
W = json.load(open(f'{R}/voice/words.json', encoding='utf8'))
LEAD, GAP, OUTRO = 0.10, 0.06, 3.0
scenes, t = [], 0.0
for n in range(1, 15):
    d = W[str(n)]['dur']
    dur = d + LEAD + GAP + (OUTRO if n == 14 else 0)
    scenes.append({'n': n, 'start': round(t, 3), 'voiceAt': round(t + LEAD, 3), 'dur': round(dur, 3)})
    t += dur
T = t
json.dump({'total': round(T, 3), 'scenes': scenes}, open(f'{R}/app/public/timeline.json', 'w'), indent=1)
N = int(T * SR) + SR
def tt(a): return np.arange(a) / SR
def pm(x): return np.clip(x, -1, 1)
def load48(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def put(dst, src, at):
    i = int(at * SR); e = min(len(dst), i + len(src))
    if i < len(dst): dst[i:e] += src[:e - i]
# ---------- voice
voice = np.zeros(N)
for s in scenes:
    v = load48(f"{R}/voice/scenes/s{s['n']:02d}.wav")
    put(voice, v, s['voiceAt'])
open(f'{R}/voice/voice_raw.f32', 'wb').write(voice.astype(np.float32).tobytes())
# ---------- music
inten = np.zeros(N)
keys = [(0, .55), (1.2, .35), (scenes[4]['start'], .5), (scenes[7]['start'], .62), (scenes[8]['start'], .3), (scenes[9]['start'], .85),
        (scenes[10]['start'], .4), (scenes[11]['start'], .85), (scenes[12]['start'], 1.0), (scenes[13]['start'] - .2, .15),
        (scenes[13]['start'] + 1, .25), (T - 3.4, .35), (T - .2, 0)]
inten = np.interp(tt(N), [k[0] for k in keys], [k[1] for k in keys])
tm = tt(N)
def tone(f, det=0.0): return np.sin(2 * np.pi * f * (1 + det) * tm)
drone = (tone(55) + 0.6 * tone(55, .004) + 0.5 * tone(82.41) + 0.25 * tone(110, -.003)) * (0.6 + 0.4 * np.sin(2 * np.pi * tm / 7.3))
saw = signal.sawtooth(2 * np.pi * 55 * tm) + signal.sawtooth(2 * np.pi * 55.3 * tm)
saw = lp(saw, 220, 2) * 0.35 * inten
pad = sum(np.sin(2 * np.pi * f * tm + k) for k, f in enumerate([110, 130.8, 164.8, 233.1])) * 0.12
pad = lp(pad * (0.3 + 0.7 * inten) * (0.5 + 0.5 * np.sin(2 * np.pi * tm / 11)), 1200)
music = drone * 0.5 + saw + pad * inten
def kick(): 
    k = tt(int(.45 * SR)); f = 38 + 70 * np.exp(-k * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 7) 
K = kick()
bpm_t = [(scenes[4]['start'], 62), (scenes[9]['start'], 78), (scenes[12]['start'], 96)]
pulse = np.zeros(N); tcur = scenes[4]['start']
while tcur < scenes[13]['start'] - .3:
    bpm = np.interp(tcur, [b[0] for b in bpm_t], [b[1] for b in bpm_t]); g = np.interp(tcur, tm, inten)
    if g > .4: put(pulse, K * (0.5 + 0.5 * g), tcur); put(pulse, K * 0.35, tcur + 0.22)
    tcur += 60 / bpm
tick = np.zeros(N); tcur = scenes[6]['start']
while tcur < scenes[13]['start'] - .4:
    b = hp(rng.standard_normal(int(.05 * SR)), 6000) * np.exp(-tt(int(.05 * SR)) * 70) * 0.18
    put(tick, b, tcur); tcur += 0.25 if tcur > scenes[9]['start'] else 0.5
def impact(power=1.0):
    k = tt(int(2.6 * SR)); f = 30 + 110 * np.exp(-k * 9)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 2.2)
    n = lp(rng.standard_normal(len(k)), 1800) * np.exp(-k * 5) * .6
    return (body + n) * power
def whoosh(dur=.55, up=True):
    n = int(dur * SR); k = tt(n); x = rng.standard_normal(n)
    f0 = 300 if up else 4000; f1 = 4000 if up else 300
    out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        f = f0 * (f1 / f0) ** (i / n)
        out[i:i + seg] = bp(x[i:i + seg], max(80, f * .6), min(20000, f * 1.4))
    env = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return out * env * 0.5
def riser(dur):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        f = 200 * (12000 / 200) ** (i / n); out[i:i + seg] = bp(x[i:i + seg], f * .7, min(20000, f * 1.3))
    return out * np.linspace(0, 1, n) ** 2 * .35
hits = np.zeros(N); sfx = np.zeros(N)
I = impact()
put(hits, I, 0.0); put(hits, impact(.8), scenes[9]['start'] + 0.3); put(hits, impact(.9), scenes[12]['start'] + .1)
put(hits, impact(.7), scenes[10]['start']); put(hits, impact(1.0), scenes[13]['start'] + 5.8 + 0.0) if False else None
def wtime(sc, idx): return scenes[sc - 1]['voiceAt'] + W[str(sc)]['words'][idx]['s']
for s in scenes[1:]:
    put(sfx, whoosh(), s['start'] - .18)
put(sfx, riser(2.4), scenes[9]['start'] - 2.3)
put(sfx, riser(2.8), scenes[12]['start'] - 2.7)
put(sfx, riser(1.6), scenes[13]['start'] - 1.5)
# question card pops: A / B / card
pops = [wtime(14, 8), wtime(14, 15), T - OUTRO + .2]
def pop():
    k = tt(int(.4 * SR)); return (np.sin(2 * np.pi * 180 * k * np.exp(-k * 3)) * np.exp(-k * 9) * .8 + hp(rng.standard_normal(len(k)), 3000) * np.exp(-k * 40) * .3)
for p in pops: put(sfx, pop(), p)
put(hits, impact(1.1), T - OUTRO + .2)
# glass shimmer / heartbeats flavour on key scene moments
def reverb(x, sec=1.8, wet=.35):
    ir = rng.standard_normal(int(sec * SR)) * np.exp(-tt(int(sec * SR)) * 2.6); ir = lp(ir, 5000)
    ir /= np.abs(ir).sum() ** .5 * 4
    return x + wet * signal.fftconvolve(x, ir)[:len(x)]
bed = reverb(music * 0.9 + pulse * 0.8 + tick, 2.2, .3)
bed = bed + reverb(hits, 2.5, .25)
bed_st = np.stack([bed, np.roll(bed, 37) * .98], 1)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
# voice processing
v = hp(voice, 75)
v = v + 0.35 * bp(v, 90, 220) + 0.3 * bp(v, 2500, 4500)  # warmth + presence
v = np.tanh(v * 1.6) / 1.6                                  # gentle saturation / levelling
v = reverb(v, 0.5, .06)
vrms = rms(v[v != 0]) 
v = v / (np.max(np.abs(v)) + 1e-9) * .9
# ducking
env = np.abs(v); env = signal.fftconvolve(env, np.ones(int(.12 * SR)) / int(.12 * SR))[:N]
env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .62 * lp(env, 6, 1)
bed_g = bed_st * duck[:, None]
bed_g *= (rms(v[v != 0]) * 10 ** (-17 / 20)) / rms(bed_g[np.abs(bed_g[:, 0]) > 1e-4, 0])
sfx_st = np.stack([sfx, np.roll(sfx, 53)], 1) * (rms(v[v != 0]) * 10 ** (-12 / 20) / rms(sfx[np.abs(sfx) > 1e-4]))
mix = np.stack([v, v], 1) + bed_g + sfx_st
mix = mix[:int(T * SR)]
pk = np.max(np.abs(mix)); mix = mix / pk * .9 if pk > .9 else mix
pcm = (pm(mix) * 32767).astype('<i2')
with wave.open(f'{R}/voice/mix_pre.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{R}/voice/mix_pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', f'{R}/app/public/mix.wav'])
print('total', round(T, 2), 'scenes', len(scenes))
