"""Episode 6 (12 MOMENTS THAT MADE HUMANITY, ~15 min): timeline from the real Kokoro word times + original score + SFX + mix.
Inputs: src/ep06journey/beats.json, src/ep06journey/voice_words.json, public/ep06journey/voice_concat.wav (or the /tmp clip cache).
Outputs: src/ep06journey/timing.json, public/ep06journey/audio.wav.   Run: python3 tools/ep06journey/build.py
"""
import json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT); sys.path.insert(0, os.path.join(ROOT, "tools"))
from score import make_score

SR = 44100
LEAD = 0.35          # first word at 0.35 s: frame 0 is already the hook image
GAP = 0.65           # pause between beats
CARD = 3.8           # full-screen chapter card between chapters (silence for the voice, a sting in the score)
END = 5.0            # end card after the last word
EXTRA = {"h3": .6, "h4": .2, "h5": .3, "c1i": .3, "c2i": .3, "c3e": .3, "c5d": .3, "c7i": .6, "c7c": .6, "c8d": .4, "c9b": .3, "c11b": .4, "c11c": .3, "c12b": .7, "c12i": .4, "f4": .4}
TITLES = {1: "THE LONG WALK", 2: "THE FIRST FRIEND", 3: "THE TEMPLE BEFORE CITIES", 4: "THE OCEAN WANDERERS", 5: "THE ANCIENT COMPUTER", 6: "THE POWER OF NOTHING",
          7: "THE GREAT MORTALITY", 8: "AROUND THE WORLD", 9: "THE MOLD THAT SAVED MILLIONS", 10: "BREAD FROM AIR", 11: "THE VIEW FROM ABOVE", 12: "TWO LETTERS"}
MOOD = {0: ("mystery", 72), 1: ("wonder", 74), 2: ("gentle", 72), 3: ("mystery", 70), 4: ("wonder", 76), 5: ("mystery", 72), 6: ("bright", 78),
        7: ("somber", 64), 8: ("wonder", 74), 9: ("gentle", 74), 10: ("bright", 76), 11: ("wonder", 68), 12: ("mystery", 78), 13: ("bright", 72)}

beats = json.load(open("src/ep06journey/beats.json"))
vw = json.load(open("src/ep06journey/voice_words.json"))
VSR = vw["sr"]; vb = {b["id"]: b for b in vw["beats"]}
assert [b["id"] for b in beats] == [b["id"] for b in vw["beats"]], "voice_words.json is out of date: rerun tools/ep06journey/voice.py"

# ---- the voice clips: one concatenated file in the repo (rebuilt from the /tmp cache when present) ----
cat_path = "public/ep06journey/voice_concat.wav"
if all(os.path.exists(f"/tmp/ep06_beats/{b['id']}_clip.npy") for b in beats):
    clips = [np.load(f"/tmp/ep06_beats/{b['id']}_clip.npy").astype(np.float32) for b in beats]
    os.makedirs("public/ep06journey", exist_ok=True)
    with wave.open(cat_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(VSR); w.writeframes((np.clip(np.concatenate(clips), -1, 1) * 32767).astype(np.int16).tobytes())
with wave.open(cat_path) as w: cat = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
offs = np.cumsum([0] + [int(round(vb[b["id"]]["dur"] * VSR)) for b in beats])

# ---- layout ----
norm = lambda w: re.sub(r"[^a-z0-9.\-']", "", w.lower()).strip(".")
t = LEAD; place = {}; chapters = []; prev_ch = 0
for i, b in enumerate(beats):
    if b["ch"] != prev_ch:
        if 1 <= b["ch"] <= 12:
            chapters.append({"n": b["ch"], "title": TITLES[b["ch"]], "a": round(t, 3), "b": round(t + CARD, 3)}); t += CARD
        else:
            t += 1.2
        prev_ch = b["ch"]
    place[b["id"]] = t
    t += vb[b["id"]]["dur"] + GAP + EXTRA.get(b["id"], 0)
voice_end = t - GAP
TOTAL = float(int(np.ceil((voice_end + END) * 30)) / 30)

words = []; bt = {}
for i, b in enumerate(beats):
    kw = {norm(k) for k in b["kw"]}; a0 = place[b["id"]]
    for w in vb[b["id"]]["words"]:
        words.append({"w": w["w"], "s": round(a0 + w["s"], 3), "e": round(a0 + w["e"], 3), "beat": b["id"], "key": norm(w["w"]) in kw})
for i, b in enumerate(beats):
    a = place[b["id"]] - 0.12
    if i == 0: a = 0.0
    bt[b["id"]] = {"a": round(a, 3), "ch": b["ch"], "tr": b["tr"]}
ids = [b["id"] for b in beats]
for i, bid in enumerate(ids):
    if i + 1 < len(ids):
        nxt = ids[i + 1]; card = next((c for c in chapters if abs(c["b"] - (place[nxt])) < 1e-6 or (c["a"] <= place[nxt] <= c["b"] + 0.01)), None)
        bt[bid]["b"] = bt[nxt]["a"]
    else:
        bt[bid]["b"] = TOTAL
json.dump({"total": TOTAL, "voiceEnd": round(voice_end, 3), "beats": bt, "chapters": chapters, "words": words}, open("src/ep06journey/timing.json", "w"), indent=1, ensure_ascii=False)
print("TOTAL %.1f s (%.2f min) | voice ends %.1f | %d beats | %d words" % (TOTAL, TOTAL / 60, voice_end, len(beats), len(words)))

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

# transitions and chapter cards
for b in beats[1:]:
    put(whoosh(.7, .35 if b["tr"] in ("dip", "cut") else .6), A(b["id"]) - .45)
for c in chapters:
    for k, m in enumerate((74, 78, 81, 86)): put(chime(440 * 2 ** ((m - 69) / 12), 2.6, .35), c["a"] + .25 + k * .09)
# scene SFX (quiet, under the voice)
for bid in ("c1d", "c1i", "c4b", "c4c", "c4i", "c8b", "c8i"): put(waves(B(bid) - A(bid) + .6, .5), A(bid) - .3)
for bid in ("c1i", "c2i"): put(crackle(B(bid) - A(bid), .8), A(bid))
put(howl(.8), A("c2a") + .4); put(howl(.5), A("c2a") + 2.2)
for bid in ("c5b", "c5c", "c5i", "h1"): put(ticks(min(8, B(bid) - A(bid)), 3.0, .35), A(bid) + (2.0 if bid == "h1" else .3))
for word, nth in (("L.", 0), ("O.", 0)): put(click(1.0), W(word, "c12b", nth) - .25)
put(click(1.0), W("G...", "c12b") - .2); put(glitch(.9, .9), W("crashes.", "c12b") - .05); put(glitch(.6, .6), W("crashed", "h3") - .05)
put(shutter(.9), W("photograph", "c11c"))
for bid in ("h4", "c3b", "c8d", "c12d", "f3"): put(chime(1318.5, 2.2, .25), A(bid) + .3)
fx = lp(fx, 7000, 2); fx /= (np.abs(fx).max() + 1e-9)

# score: one section per chapter (its own mood and tempo), cross-faded; the card sting opens each chapter
music = np.zeros(N)
segs = []
ch_start = {0: 0.0}
for c in chapters: ch_start[c["n"]] = c["a"]
ch_start[13] = A("f1") - 0.6
keys = sorted(ch_start)
for i, ch in enumerate(keys):
    s0 = ch_start[ch]; s1 = ch_start[keys[i + 1]] if i + 1 < len(keys) else TOTAL
    L = s1 - s0 + 2.0; mood, bpm = MOOD[ch]
    sc = make_score(L, SR, 600 + ch, mood, bpm=bpm, hook=True, end_t=(voice_end - s0 + .4) if ch == 13 else None)
    if ch == 7: sc *= .8
    i0 = int(s0 * SR); seg = sc[:max(0, N - i0)]
    fade = np.ones(len(seg)); nf = int(1.0 * SR); fade[:nf] = np.linspace(0, 1, nf); fade[-nf:] *= np.linspace(1, 0, nf)
    music[i0:i0 + len(seg)] += seg * fade
music /= (np.abs(music).max() + 1e-9)

# voice: place each clip, resample 24 kHz -> 44.1 kHz with the house voice chain
vtmp = "/tmp/ep06_voice24.wav"; v24 = np.zeros(int(TOTAL * VSR) + VSR, np.float32)
for i, b in enumerate(beats):
    clip = cat[offs[i]:offs[i + 1]]; j = int(round(place[b["id"]] * VSR)); v24[j:j + len(clip)] += clip
with wave.open(vtmp, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(VSR); w.writeframes((np.clip(v24, -1, 1) * 32767).astype(np.int16).tobytes())
CH = "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vtmp, "-ar", str(SR), "-ac", "1", "-af", CH, "/tmp/ep06_voice44.wav"], check=True)
with wave.open("/tmp/ep06_voice44.wav") as w: voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; voice = voice / (np.abs(voice).max() + 1e-9) * .9

env = env_of(voice); duck = 1 - .6 * np.clip(env / .05, 0, 1); duckfx = 1 - .45 * np.clip(env / .05, 0, 1)
mL = music * .55 + reverb(music, 3.4, 1.6, 1) * .5; mR = music * .55 + reverb(music, 3.4, 1.6, 2) * .5
vL = voice + reverb(voice, .9, 6.0, 3) * .05; vR = voice + reverb(voice, .9, 6.0, 4) * .05
mix = np.stack([vL + mL * .30 * duck + fx * .16 * duckfx, vR + mR * .30 * duck + fx * .16 * duckfx], 1)
tax = np.arange(N) / SR; mix *= (np.clip(tax / .05, 0, 1) * np.clip((TOTAL - tax) / 1.5, 0, 1))[:, None]
mix /= max(1.0, np.abs(mix).max() / .7)
with wave.open("public/ep06journey/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "public/ep06journey/audio.wav", "-c:a", "aac", "-b:a", "256k", "public/ep06journey/audio.m4a"], check=True)   # repo copy (the .wav is over GitHub's 100 MB limit)
sp = env > .03
br = np.sqrt(np.mean((mL[sp] * .30 * duck[sp] + fx[sp] * .16 * duckfx[sp]) ** 2)); vr = np.sqrt(np.mean(voice[sp] ** 2))
print("voice/bed during speech: %.1f dB | peak %.2f | audio ok" % (20 * np.log10(vr / br), np.abs(mix).max()))
