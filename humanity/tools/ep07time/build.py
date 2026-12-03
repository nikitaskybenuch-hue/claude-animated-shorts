"""Episode 7 (WHY IS A MINUTE 60 SECONDS?, ~2 min vertical Short): timeline from the real Kokoro word times + score + SFX + mix.
Run the voice first:  /opt/kokoro-venv/bin/python3 tools/ep07time/voice.py 0.8
Then:  python3 tools/ep07time/build.py   -> src/ep07time/timing.json, public/ep07time/audio.wav (+ audio.m4a for the repo)
"""
import json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT); sys.path.insert(0, os.path.join(ROOT, "tools"))
from score import make_score

SR = 44100
LEAD = 0.25
GAP = 0.45
END = 3.2
EXTRA = {"b1": .25, "b2": .55, "b3": .35, "b6": .35, "b8": .2, "b11": .3, "b12": .25, "b13": .55}

beats = json.load(open("src/ep07time/beats.json"))
vw = json.load(open("src/ep07time/voice_words.json"))
VSR = vw["sr"]; vb = {b["id"]: b for b in vw["beats"]}
assert [b["id"] for b in beats] == [b["id"] for b in vw["beats"]], "voice_words.json is out of date: rerun tools/ep07time/voice.py"
cat_path = "public/ep07time/voice_concat.wav"
if all(os.path.exists(f"/tmp/ep07_beats/{b['id']}_clip.npy") for b in beats):
    clips = [np.load(f"/tmp/ep07_beats/{b['id']}_clip.npy").astype(np.float32) for b in beats]
    with wave.open(cat_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(VSR); w.writeframes((np.clip(np.concatenate(clips), -1, 1) * 32767).astype(np.int16).tobytes())
with wave.open(cat_path) as w: cat = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
offs = np.cumsum([0] + [int(round(vb[b["id"]]["dur"] * VSR)) for b in beats])

norm = lambda w: re.sub(r"[^a-z0-9.\-']", "", w.lower()).strip(".")
t = LEAD; place = {}
for b in beats:
    place[b["id"]] = t; t += vb[b["id"]]["dur"] + GAP + EXTRA.get(b["id"], 0)
voice_end = t - GAP
TOTAL = float(int(np.ceil((voice_end + END) * 30)) / 30)
words = []; bt = {}
for b in beats:
    kw = {norm(k) for k in b["kw"]}; a0 = place[b["id"]]
    for w in vb[b["id"]]["words"]: words.append({"w": w["w"], "s": round(a0 + w["s"], 3), "e": round(a0 + w["e"], 3), "beat": b["id"], "key": norm(w["w"]) in kw})
ids = [b["id"] for b in beats]
for i, b in enumerate(beats): bt[b["id"]] = {"a": 0.0 if i == 0 else round(place[b["id"]] - 0.12, 3), "tr": b["tr"]}
for i, bid in enumerate(ids): bt[bid]["b"] = bt[ids[i + 1]]["a"] if i + 1 < len(ids) else TOTAL
json.dump({"total": TOTAL, "voiceEnd": round(voice_end, 3), "beats": bt, "words": words}, open("src/ep07time/timing.json", "w"), indent=1, ensure_ascii=False)
print("TOTAL %.1f s | voice ends %.1f | %d words" % (TOTAL, voice_end, len(words)))

# ============================ AUDIO ============================
N = int(TOTAL * SR); rng = np.random.default_rng(6)
def lp(x, fc, order=2):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n)
def hp(x, fc): return x - lp(x, fc)
def env_of(x, win=.18): k = max(1, int(win * SR)); return np.convolve(np.abs(x), np.ones(k) / k, "same")
def reverb(x, secs, decay, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
fx = np.zeros(N)
def put(sig, at, g=1.0):
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); sig = sig[a:]; i = max(0, i); sig = sig[:N - i]; fx[i:i + len(sig)] += sig * g
def noise(n): return rng.normal(0, 1, n)
def whoosh(d=.8, g=1.0):
    n = int(d * SR); x = noise(n); e = np.sin(np.linspace(0, np.pi, n)) ** 2; m = np.linspace(0, 1, n); return (lp(x, 900) * (1 - m) + hp(lp(x, 5000), 1500) * m) * e * g * .5
def chime(f, d=2.5, g=1.0):
    n = int(d * SR); x = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * dd) for k, a, dd in ((1, 1, 1.2), (2, .45, 1.8), (3.01, .25, 2.6))) * np.minimum(1, x / .004) * g
def click(g=1.0):
    n = int(.05 * SR); x = np.arange(n) / SR; return (hp(noise(n), 2000) * np.exp(-x * 160) + np.sin(2 * np.pi * 1800 * x) * np.exp(-x * 90) * .4) * g
def waves(d, g=1.0):
    n = int(d * SR); x = np.arange(n) / SR; return lp(noise(n), 700) * (0.45 + 0.55 * np.sin(2 * np.pi * x / 4.2) ** 2) * np.minimum(1, np.minimum(x, d - x) / 1.2) * g * 2.2
def crackle(d, g=1.0):
    n = int(d * SR); x = np.arange(n) / SR; c = (rng.random(n) > .9993) * rng.uniform(.3, 1, n); return (hp(c, 900) * 3 + lp(noise(n), 400) * .25) * np.minimum(1, np.minimum(x, d - x) / .8) * g
def ticks(d, rate=4.0, g=1.0):
    out = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        c = click(.5 if k % 4 else .9); i = int(k / rate * SR); out[i:i + len(c)] += c[:len(out) - i]
    return out * g
def howl(g=1.0):
    d = 2.6; n = int(d * SR); x = np.arange(n) / SR; f = 420 + 160 * np.sin(np.pi * x / d) - 40 * x; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .3 * np.sin(2 * ph)) * np.sin(np.pi * x / d) ** 1.5 * g * .35
def shutter(g=1.0): return np.concatenate([click(1), np.zeros(int(.06 * SR)), click(.7)]) * g
def glitch(d=.6, g=1.0):
    n = int(d * SR); x = np.arange(n) / SR; sq = np.sign(np.sin(2 * np.pi * (220 + 600 * (rng.random() )) * x)) * (np.sin(2 * np.pi * 13 * x) > 0)
    return (lp(sq, 3000) * .3 + hp(noise(n), 2500) * .25) * np.exp(-x * 3) * g
def W(text, beat, nth=0):
    m = [w for w in words if w["beat"] == beat and norm(w["w"]) == norm(text)]; return m[nth]["s"]
A = lambda bid: bt[bid]["a"]; B = lambda bid: bt[bid]["b"]

for b in beats[1:]: put(whoosh(.6, .45 if b["tr"] in ("sweep", "zoom") else .3), A(b["id"]) - .4)
# a real clock under the hook: one tick per second, then silence on "Why?"
for k in range(int(A("b2") / 1.0) + 1): put(click(.9 if k % 2 else .6), 0.05 + k * 1.0)
put(chime(523.25, 3.0, .45), W("four", "b3")); put(chime(659.25, 3.0, .35), W("four", "b3") + .25)
for k, wd in enumerate(["two,", "three,", "four,", "five,", "six,", "ten,", "twelve,", "fifteen,", "twenty", "thirty."]):
    put(chime(440 * 2 ** ((62 + k * 2 - 69) / 12), 1.2, .22), W(wd, "b5"))
put(ticks(B("b6") - A("b6") - 1, 2.2, .25), A("b6") + .6)
put(glitch(.8, .8), W("1793.", "b12")); put(glitch(.5, .5), W("1793,", "b3"))
put(chime(880, 3.5, .45), W("won.", "b13")); put(chime(1108.7, 3.5, .35), W("won.", "b13") + .18)
for k in range(5): put(click(.8), W("again.", "b14") + .4 + k * 1.0)
fx = lp(fx, 7000, 2); fx /= (np.abs(fx).max() + 1e-9)

music = np.zeros(N)
segs = [(0.0, A("b4"), "mystery", 78, 701), (A("b4") - .2, A("b12"), "wonder", 76, 702), (A("b12") - .2, A("b13"), "mystery", 84, 703), (A("b13") - .2, TOTAL, "bright", 74, 704)]
for s0, s1, mood, bpm, seed in segs:
    L = s1 - s0 + 1.5; sc = make_score(L, SR, seed, mood, bpm=bpm, hook=True, end_t=(voice_end - s0 + .3) if mood == "bright" else None)
    i0 = int(s0 * SR); seg = sc[:max(0, N - i0)]; fade = np.ones(len(seg)); nf = int(.8 * SR); fade[:nf] = np.linspace(0, 1, nf); fade[-nf:] *= np.linspace(1, 0, nf)
    music[i0:i0 + len(seg)] += seg * fade
music /= (np.abs(music).max() + 1e-9)

vtmp = "/tmp/ep07_voice24.wav"; v24 = np.zeros(int(TOTAL * VSR) + VSR, np.float32)
for i, b in enumerate(beats):
    clip = cat[offs[i]:offs[i + 1]]; j = int(round(place[b["id"]] * VSR)); v24[j:j + len(clip)] += clip
with wave.open(vtmp, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(VSR); w.writeframes((np.clip(v24, -1, 1) * 32767).astype(np.int16).tobytes())
CH = "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vtmp, "-ar", str(SR), "-ac", "1", "-af", CH, "/tmp/ep07_voice44.wav"], check=True)
with wave.open("/tmp/ep07_voice44.wav") as w: voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; voice = voice / (np.abs(voice).max() + 1e-9) * .9
env = env_of(voice); duck = 1 - .6 * np.clip(env / .05, 0, 1); duckfx = 1 - .4 * np.clip(env / .05, 0, 1)
mL = music * .55 + reverb(music, 3.4, 1.6, 1) * .5; mR = music * .55 + reverb(music, 3.4, 1.6, 2) * .5
vL = voice + reverb(voice, .9, 6.0, 3) * .05; vR = voice + reverb(voice, .9, 6.0, 4) * .05
mix = np.stack([vL + mL * .30 * duck + fx * .2 * duckfx, vR + mR * .30 * duck + fx * .2 * duckfx], 1)
tax = np.arange(N) / SR; mix *= (np.clip(tax / .03, 0, 1) * np.clip((TOTAL - tax) / 1.2, 0, 1))[:, None]
mix /= max(1.0, np.abs(mix).max() / .7)
with wave.open("public/ep07time/audio.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "public/ep07time/audio.wav", "-c:a", "aac", "-b:a", "256k", "public/ep07time/audio.m4a"], check=True)
sp = env > .03; br = np.sqrt(np.mean((mL[sp] * .30 * duck[sp] + fx[sp] * .2 * duckfx[sp]) ** 2)); vr = np.sqrt(np.mean(voice[sp] ** 2))
print("voice/bed during speech: %.1f dB | peak %.2f | audio ok" % (20 * np.log10(vr / br), np.abs(mix).max()))
