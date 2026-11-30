"""Timeline + original score + SFX + mix, all synthesized (no third-party audio => no licences).
Reads voice/words.json and audio_plan.json (see SKILL.md). Writes app/public/{timeline.json,mix.wav}.
Run with the venv python (numpy + scipy)."""
import json, os, subprocess, wave
import numpy as np
from scipy import signal
R = os.environ.get('PROJECT_ROOT', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR = 48000; rng = np.random.default_rng(7)
W = json.load(open(f'{R}/voice/words.json', encoding='utf8')); P = json.load(open(f'{R}/audio_plan.json'))
LEAD, GAP, OUTRO = P.get('lead', 0.10), P.get('gap', 0.06), P.get('outro', 3.0)
ns = sorted(int(k) for k in W); scenes, t = [], 0.0
for n in ns:
    d = W[str(n)]['dur']; dur = d + LEAD + GAP + (OUTRO if n == ns[-1] else 0)
    scenes.append({'n': n, 'start': round(t, 3), 'voiceAt': round(t + LEAD, 3), 'dur': round(dur, 3)}); t += dur
T = t; os.makedirs(f'{R}/app/public', exist_ok=True)
json.dump({'total': round(T, 3), 'outro': OUTRO, 'scenes': scenes}, open(f'{R}/app/public/timeline.json', 'w'), indent=1)
N = int(T * SR) + SR; tm = np.arange(N) / SR
def S(n): return scenes[n - 1]
def at(spec):  # [scene, seconds | "end" | "wN"(word N)] -> absolute seconds
    sc, off = spec[0], spec[1]; s = S(sc)
    if off == 'end': return s['start'] + s['dur']
    if isinstance(off, str) and off.startswith('w'): return s['voiceAt'] + W[str(sc)]['words'][int(off[1:])]['s']
    return s['start'] + float(off)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return signal.sosfilt(signal.butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def put(dst, src, a):
    i = int(a * SR); e = min(len(dst), i + len(src))
    if 0 <= i < len(dst): dst[i:e] += src[:e - i]
def load48(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(b, dtype=np.float32).astype(float)
voice = np.zeros(N)
for s in scenes: put(voice, load48(f"{R}/voice/scenes/s{s['n']:02d}.wav"), s['voiceAt'])
keys = sorted((at(k[:2]), k[2]) for k in P['intensity']); inten = np.interp(tm, [k[0] for k in keys], [k[1] for k in keys])
def tone(f, det=0.0): return np.sin(2 * np.pi * f * (1 + det) * tm)
root = P.get('root_hz', 55.0)
drone = (tone(root) + .6 * tone(root, .004) + .5 * tone(root * 1.5) + .25 * tone(root * 2, -.003)) * (.6 + .4 * np.sin(2 * np.pi * tm / 7.3))
saw = lp(signal.sawtooth(2 * np.pi * root * tm) + signal.sawtooth(2 * np.pi * root * 1.005 * tm), root * 4) * .35 * inten
pad = lp(sum(np.sin(2 * np.pi * f * root / 55 * tm + k) for k, f in enumerate([110, 130.8, 164.8, 233.1])) * .12 * (.3 + .7 * inten) * (.5 + .5 * np.sin(2 * np.pi * tm / 11)), 1200)
music = drone * .5 + saw + pad * inten
def kick():
    k = np.arange(int(.45 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-k * 18)) / SR) * np.exp(-k * 7)
K = kick(); pulse = np.zeros(N); tick = np.zeros(N)
if P.get('pulse'):
    bp_ = sorted((at([b[0], b[1]]), b[2]) for b in P['pulse']['bpm']); t0 = bp_[0][0]; t1 = at(P['pulse']['until']); tc = t0
    while tc < t1:
        bpm = np.interp(tc, [b[0] for b in bp_], [b[1] for b in bp_]); g = float(np.interp(tc, tm, inten))
        if g > .35: put(pulse, K * (.5 + .5 * g), tc); put(pulse, K * .35, tc + .22)
        tc += 60 / bpm
    if P['pulse'].get('tick_from'):
        tc = at(P['pulse']['tick_from'])
        while tc < t1 - .4:
            put(tick, hp(rng.standard_normal(int(.05 * SR)), 6000) * np.exp(-np.arange(int(.05 * SR)) / SR * 70) * .18, tc); tc += .3
def impact(p=1.0):
    k = np.arange(int(2.6 * SR)) / SR; body = np.sin(2 * np.pi * np.cumsum(30 + 110 * np.exp(-k * 9)) / SR) * np.exp(-k * 2.2)
    return (body + lp(rng.standard_normal(len(k)), 1800) * np.exp(-k * 5) * .6) * p
def whoosh(dur=.55):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n)
    for i in range(0, n, 2048):
        f = 300 * (4000 / 300) ** (i / n); out[i:i + 2048] = bp(x[i:i + 2048], max(80, f * .6), min(20000, f * 1.4))
    return out * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * .5
def riser(dur):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n)
    for i in range(0, n, 2048):
        f = 200 * (12000 / 200) ** (i / n); out[i:i + 2048] = bp(x[i:i + 2048], f * .7, min(20000, f * 1.3))
    return out * np.linspace(0, 1, n) ** 2 * .35
def pop():
    k = np.arange(int(.4 * SR)) / SR; return np.sin(2 * np.pi * 180 * k * np.exp(-k * 3)) * np.exp(-k * 9) * .8 + hp(rng.standard_normal(len(k)), 3000) * np.exp(-k * 40) * .3
hits = np.zeros(N); sfx = np.zeros(N)
for h in P.get('hits', []): put(hits, impact(h[2]), at(h[:2]))
for s in scenes[1:]:
    if P.get('whoosh_between', True): put(sfx, whoosh(), s['start'] - .18)
for r in P.get('risers', []): put(sfx, riser(r[2]), at(r[:2]))
for p in P.get('pops', []): put(sfx, pop(), at(p))
def reverb(x, sec=1.8, wet=.35):
    ir = lp(rng.standard_normal(int(sec * SR)) * np.exp(-np.arange(int(sec * SR)) / SR * 2.6), 5000); ir /= np.abs(ir).sum() ** .5 * 4
    return x + wet * signal.fftconvolve(x, ir)[:len(x)]
bed = reverb(music * .9 + pulse * .8 + tick, 2.2, .3) + reverb(hits, 2.5, .25)
bed_st = np.stack([bed, np.roll(bed, 37) * .98], 1)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
v = hp(voice, 75); v = v + .35 * bp(v, 90, 220) + .3 * bp(v, 2500, 4500); v = np.tanh(v * 1.6) / 1.6; v = reverb(v, .5, .06)
v = v / (np.max(np.abs(v)) + 1e-9) * .9
env = np.abs(v); env = signal.fftconvolve(env, np.ones(int(.12 * SR)) / int(.12 * SR))[:N]; env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .62 * lp(env, 6, 1); bed_g = bed_st * duck[:, None]
vr = rms(v[v != 0]); bed_g *= (vr * 10 ** (-17 / 20)) / rms(bed_g[np.abs(bed_g[:, 0]) > 1e-4, 0])
sfx_st = np.stack([sfx, np.roll(sfx, 53)], 1) * (vr * 10 ** (-12 / 20) / rms(sfx[np.abs(sfx) > 1e-4]) if np.abs(sfx).max() > 1e-4 else 0)
mix = (np.stack([v, v], 1) + bed_g + sfx_st)[:int(T * SR)]; pk = np.max(np.abs(mix)); mix = mix / pk * .9 if pk > .9 else mix
os.makedirs(f'{R}/voice', exist_ok=True)
with wave.open(f'{R}/voice/mix_pre.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{R}/voice/mix_pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '48000', f'{R}/app/public/mix.wav'], check=True)
print('total', round(T, 2), 's, scenes', len(scenes))
