"""Episode 4 (Voyager 1, Part 2: The First Sound): real word timing from the transcript + original score + SFX + mix.
Outputs: src/ep04voyager2/timing.json, public/ep04voyager2/audio.wav.   Run: python3 tools/ep04voyager2/build.py
"""
import json, os, re, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT)
SR = 44100
LEAD = 0.35
SPEED = 1.0           # no extra tempo-stretch: the TTS take is already at the intended pace
END_CARD = 4.2        # seconds after the last word for the "Part 2" end card
beats = json.load(open("src/ep04voyager2/beats.json"))
raw = json.load(open("tools/ep04voyager2/words_raw.json"))

# ---- spoken numbers -> on-screen digits ----
MERGE = [(["fifty-five"], "55"), (["fourteen"], "14"), (["three."], "3.")]
merged = []; i = 0
while i < len(raw):
    for pat, disp in MERGE:
        if [t["w"].lower() for t in raw[i:i + len(pat)]] == pat:
            merged.append({"w": disp, "s": raw[i]["s"], "e": raw[i + len(pat) - 1]["e"]}); i += len(pat); break
    else:
        merged.append(dict(raw[i])); i += 1
assert len(merged) == sum(len(b["vo"].split()) for b in beats), (len(merged), sum(len(b["vo"].split()) for b in beats))
# attach beat ids in order
k = 0
for b in beats:
    for _ in b["vo"].split(): merged[k]["beat"] = b["id"]; k += 1

# ---- real silences in the voice take (centres), used as splice points for the dramatic pauses ----
out = subprocess.run(["ffmpeg", "-hide_banner", "-i", "public/ep04voyager2/voice.mp3", "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]; ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
sil = list(zip(starts, ends[:len(starts)]))
def silence_after(idx):
    a, b = merged[idx]["e"] - 0.5, merged[idx + 1]["s"] + 0.1
    best = max(sil, key=lambda s: min(s[1], b) - max(s[0], a), default=None)
    if best and min(best[1], b) - max(best[0], a) > 0.05: return (best[0] + best[1]) / 2
    return (merged[idx]["e"] + merged[idx + 1]["s"]) / 2
def find(text, start=0):
    for j in range(start, len(merged)):
        if merged[j]["w"].lower() == text.lower(): return j
    raise KeyError(text)
# (word after which a dramatic pause is added, extra seconds)
PAUSES = [("drifting.", .4), ("it.", .25), ("seen?", .35), ("language.", .3), ("cover.", .2), ("shares.", .35), ("universe.", .2), ("clock.", .35), ("Sun.", .4), ("drops.", .6), ("voice.", .5), ("listening.", .35), ("today.", .3), ("Earth.", .3), ("baby.", .3), ("roll.", .35), ("thought.", .3), ("stars.", .4), ("Whose?", .5)]
cuts = []
for w, g in PAUSES:
    j = find(w, cuts[-1][2] if cuts else 0) if False else find(w, max([c[2] for c in cuts], default=0))
    cuts.append((silence_after(j) / SPEED, g, j))
cuts.sort()
def tf(t_orig):
    t = t_orig / SPEED
    return LEAD + t + sum(g for c, g, _ in cuts if c <= t)

# ---- final word times ----
words = []
for j, r in enumerate(merged):
    s = tf(r["s"]); e = tf(r["e"]); nxt = tf(merged[j + 1]["s"]) if j + 1 < len(merged) else e
    words.append({"w": r["w"], "s": round(s, 3), "e": round(min(e, max(nxt, s + .15)), 3), "beat": r["beat"]})
voice_end = words[-1]["e"]; TOTAL = float(int(np.ceil((voice_end + END_CARD) * 30)) / 30)
bt = {}
for b in beats:
    ws = [w for w in words if w["beat"] == b["id"]]; bt[b["id"]] = {"a": 0.0 if b["id"] == "hook" else round(ws[0]["s"] - 0.12, 3)}
ids = [b["id"] for b in beats]
for n, bid in enumerate(ids): bt[bid]["b"] = bt[ids[n + 1]]["a"] if n + 1 < len(ids) else round(voice_end + 0.5, 3)
json.dump({"total": TOTAL, "voiceEnd": voice_end, "endCard": round(voice_end + 0.35, 3), "beats": bt, "words": words}, open("src/ep04voyager2/timing.json", "w"), indent=1)
print("TOTAL %.2f s | voice ends %.2f | end card from %.2f" % (TOTAL, voice_end, voice_end + 0.35))
print({k: (round(v["a"], 2), round(v["b"], 2)) for k, v in bt.items()})

def W(text, beat=None, nth=0):
    c = [w for w in words if w["w"].lower() == text.lower() and (beat is None or w["beat"] == beat)]
    return c[nth]["s"]
def WE(text, beat=None, nth=0):
    c = [w for w in words if w["w"].lower() == text.lower() and (beat is None or w["beat"] == beat)]
    return c[nth]["e"]
A = lambda bid: bt[bid]["a"]

# ============================ AUDIO ============================
rng = np.random.default_rng(33)
N = int(TOTAL * SR); t_ax = np.arange(N) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def noise(n): return rng.normal(0, 1, n)
def lp(x, fc, order=2):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n)
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return lp(hp(x, lo), hi)
def smooth_env(x, win):
    k = max(1, int(win * SR)); return np.convolve(np.abs(x), np.ones(k) / k, "same")
bus = {"music": np.zeros(N), "fx": np.zeros(N), "sub": np.zeros(N)}
def put(b, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); sig = sig[a:]; i = max(0, i); sig = sig[:max(0, N - i)]; bus[b][i:i + len(sig)] += sig * gain
def adsr(n, a, r, p=1.5):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na) ** p; e[-nr:] *= np.linspace(1, 0, nr) ** p; return e
def pad(freqs, dur, amp=1.0, a=1.5, r=2.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for d in (-0.08, 0.0, 0.08):
            ff = f * 2 ** (d / 12); ph = rng.uniform(0, 6.28); vib = 1 + 0.002 * np.sin(2 * np.pi * 4.6 * tt + ph)
            for kk, ak in ((1, 1.0), (2, .5 * bright), (3, .28 * bright), (4, .14 * bright), (5, .08 * bright)): s += ak * np.sin(2 * np.pi * ff * kk * tt * vib + ph * kk)
    s /= len(freqs) * 3 * 1.6; return s * adsr(n, a, r) * amp
def pluck(f, dur=2.2, amp=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * kk * tt) * (1 / kk ** 1.3) * np.exp(-tt * (1.4 + kk * 1.2 / bright)) for kk in range(1, 8)); return s * np.minimum(1, tt * 500) * amp
def bell(f, dur=3.5, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * d) for m, a, d in [(1, 1, 1.6), (2.01, .5, 2.2), (2.76, .35, 3.0), (5.4, .2, 4.2), (8.93, .1, 5.5)]); return s * np.minimum(1, tt * 800) * amp * .6
def musicbox(f, dur=1.6, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.2) + .45 * np.sin(2 * np.pi * f * 3 * tt) * np.exp(-tt * 6) + .2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 9)) * np.minimum(1, tt * 900) * amp
def brass(f, dur, amp=1.0, a=0.18, r=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR; vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.4 * tt) * np.minimum(1, tt / 0.5)
    s = sum((1 / kk ** 0.8) * np.sin(2 * np.pi * f * kk * tt * vib) for kk in range(1, 12)); s = lp(s, 3200, 2); return s * adsr(n, a, r) * amp * 0.28
def choir(freqs, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for d in (-.05, .05):
            ff = f * 2 ** (d / 12); ph = rng.uniform(0, 6.28); s += np.sin(2 * np.pi * ff * tt + ph) * 1.6 + .4 * np.sin(2 * np.pi * 2 * ff * tt) + .2 * np.sin(2 * np.pi * 3 * ff * tt)
    return bp(s, 180, 3200) / (len(freqs) * 4) * adsr(n, 1.2, 1.6) * amp
def boom(dur=3.2, amp=1.0, f0=62):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 1.5) + .4 * lp(noise(n), 200) * np.exp(-tt * 2.5) * 6) * amp
def thump(f=90, dur=.35, amp=1.0, click=.4):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f * .6 + f * .8 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 11) + click * lp(noise(n), 2500) * np.exp(-tt * 70)) * amp
def timp(f=73, dur=1.6, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 25 * np.exp(-tt * 14)) * tt) * np.exp(-tt * 2.6) + .5 * np.sin(2 * np.pi * f * 1.5 * tt) * np.exp(-tt * 5) + .3 * lp(noise(n), 1800) * np.exp(-tt * 60)) * amp
def crash(dur=3.0, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return hp(hp(noise(n), 3000), 3000) * np.exp(-tt * 1.6) * amp * 0.5
def whoosh(dur=.9, amp=1.0, up=True):
    n = int(dur * SR); x = noise(n); e = np.sin(np.linspace(0, np.pi, n)) ** 2; lo = lp(x, 900); hi = bp(x, 1800, 6500); m = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    return (lo * (1 - m) + hi * m) * e * amp
def riser(dur, amp=1.0, f0=200, f1=1800):
    n = int(dur * SR); x = np.linspace(0, 1, n); ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * x ** 2) / SR
    return (np.sin(ph) * .5 + hp(noise(n), 2000) * .5 * x) * x ** 2.2 * amp * 0.5
def sweep_down(dur, amp=1.0, f0=900, f1=45):
    n = int(dur * SR); x = np.linspace(0, 1, n); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * (1 - x) ** 2.2) / SR
    return np.sin(ph) * (1 - x) ** .6 * amp * .6 * np.minimum(1, x * 30)
def heartbeat(at, n_beats, gap=.714, amp=.8):
    for kk in range(n_beats): put("sub", thump(48, .5, amp, click=.1), at + kk * gap); put("sub", thump(44, .45, amp * .6, click=.1), at + kk * gap + .24)
def ping(f=1760, dur=1.8, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.6) * np.minimum(1, tt * 2000) * amp
def click(amp=1.0):
    n = int(.03 * SR); return (noise(n) * np.exp(-np.linspace(0, 9, n)) + .6 * np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * np.exp(-np.linspace(0, 12, n))) * amp
def static(dur, amp=1.0):
    n = int(dur * SR); return bp(noise(n), 400, 7000) * amp * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 23)) * (np.random.default_rng(5).random(n) > 0.15)
def buzz(dur=.25, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * 70 * tt)) * .5 + np.sin(2 * np.pi * 140 * tt)) * np.exp(-tt * 9) * amp * .5
def whistle(dur=1.4, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 523 * tt) + np.sin(2 * np.pi * 659 * tt) * .8) * adsr(n, .06, .5) * amp * .4 * (1 + .03 * np.sin(2 * np.pi * 7 * tt))
def kiss(amp=1.0):
    n = int(.18 * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * (900 - 2200 * tt) * tt) * np.exp(-tt * 18) + .3 * bp(noise(n), 1500, 6000) * np.exp(-tt * 40)) * amp
def rain(dur, amp=1.0):
    n = int(dur * SR); r = hp(noise(n), 3500) * (np.random.default_rng(8).random(n) > 0.45); return lp(r, 9000) * amp * adsr(n, .3, .6) * .6
def gasp(amp=1.0):
    n = int(.5 * SR); tt = np.arange(n) / SR; return bp(noise(n), 700, 3200) * np.sin(np.pi * tt / .5) ** 2 * amp * .5


def whale(dur=2.4, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = 220 + 160 * np.sin(np.pi * tt / dur) ** 2 + 18 * np.sin(2 * np.pi * 5 * tt)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(n, .5, .9) * amp * .5
def coo(amp=1.0):
    n = int(.45 * SR); tt = np.arange(n) / SR; f = 520 + 140 * np.sin(np.pi * tt / .45)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .45) ** 1.5 * amp * .4
def waves(dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return lp(noise(n), 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * tt / 3.2 - 1)) * amp * adsr(n, .3, .4)
def thunder(dur=2.4, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return lp(noise(n), 260) * np.exp(-tt * 1.3) * (1 + .6 * np.sin(2 * np.pi * 7 * tt)) * amp * 3
def eeg(dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 10 * tt) * .5 + lp(noise(n), 40) * 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * tt)) * amp * adsr(n, .5, .5)
# ---------- 1 HOOK ----------
a = A("hook"); wd = WE("drifting.", "hook"); wf = W("find", "hook")
put("sub", boom(4.0, 1.0, 50), 0.0, .9)
put("music", pad([midi(m) for m in (38, 45, 50)], A("play") - a + 1.2, .6, a=.8, r=1.6), 0.0)
put("fx", static(2.5, .25) * np.hanning(int(2.5 * SR)), 0.4)
put("fx", ping(1760, 2.0, .5), wf)
# ---------- 2 PLAY ----------
a = A("play"); put("fx", whoosh(.9, .5), a - .5)
for kk, m in enumerate((81, 84, 88, 86, 83, 81)): put("music", musicbox(midi(m), 1.6, .5), a + .3 + kk * .62)
put("music", pad([midi(m) for m in (38, 45, 50, 53)], A("cover") - a + 1.3, .6, a=.8, r=1.2), a)
put("fx", ping(1318, 1.8, .4), W("seen?", "play"))
# ---------- 3 COVER ----------
a = A("cover"); put("fx", whoosh(.9, .55), a - .5)
for t0 in (W("engraved", "cover"), W("instructions", "cover")): put("fx", bp(noise(int(.5 * SR)), 2000, 7000) * np.hanning(int(.5 * SR)), t0, .3)
put("fx", ping(1568, 1.6, .5), W("pictures,", "cover")); put("fx", ping(2093, 1.6, .5), W("science", "cover"))
put("music", pad([midi(m) for m in (38, 45, 50, 57)], A("hydrogen") - a + 1.3, .75, a=.8, r=1.2, bright=1.2), a)
for kk in range(int((A("hydrogen") - a) / .5)): put("music", pluck(midi([62, 66, 69, 74][kk % 4]), 1.0, .2, bright=1.3), a + kk * .5)
# ---------- 4 HYDROGEN ----------
a = A("hydrogen"); put("fx", whoosh(.9, .5), a - .5); t0 = W("hydrogen,", "hydrogen")
tk = t0
while tk < WE("clock.", "hydrogen"): put("fx", click(.45), tk); tk += .5
put("fx", bell(midi(93), 3.0, .3), W("clock.", "hydrogen"))
put("music", pad([midi(m) for m in (38, 45, 50, 57)], A("pulsar") - a + 1.2, .7, a=.8, r=1.2, bright=1.1), a)
# ---------- 5 PULSAR ----------
a = A("pulsar"); put("fx", whoosh(.9, .5), a - .5); p0 = W("14", "pulsar"); p1 = WE("Sun.", "pulsar")
for kk in range(14): put("fx", ping(midi(84 + (kk % 7) * 2), 1.0, .3), p0 + kk * (p1 - p0 - .6) / 13)
put("music", riser(p1 - a, .5, 200, 1900), a)
put("music", pad([midi(m) for m in (38, 45, 50, 57, 62)], A("needle") - a + .3, .8, a=.6, r=.3, bright=1.3), a)
for kk in range(int((A("needle") - a) / .25)): put("music", pluck(midi([62, 66, 69, 74, 69, 66][kk % 6]), .8, .18, bright=1.4), a + kk * .25)
# ---------- 6 NEEDLE (music drops, silence, then the first sound) ----------
a = A("needle"); wn = W("drops.", "needle") - .35; wv = W("voice.", "needle")
put("sub", thump(70, .4, .9, click=.9), wn); put("fx", crash(.3, .3) * 0.2, wn - .03)
vin = lp(noise(int((TOTAL - wn) * SR)), 5000) * (np.random.default_rng(3).random(int((TOTAL - wn) * SR)) > 0.985) * 3; put("fx", vin * np.clip(np.linspace(0, 1, len(vin)) * 6, 0, 1), wn, .4)
put("music", pad([midi(m) for m in (33, 40)], A("greeting") - a + .5, .4, a=.8, r=.6), a + 1.0)
put("fx", ping(1046, 2.6, .45), wv + .2)
# ---------- 7 GREETING ----------
a = A("greeting"); put("fx", whoosh(.7, .3), a - .4)
mel = [(a + .2, 74), (a + 1.4, 77), (a + 2.6, 81), (a + 3.8, 79), (a + 5.0, 77)]
for t0, m in mel: put("music", pluck(midi(m), 3.4, .55, bright=.8), t0)
put("music", pad([midi(m) for m in (38, 45, 53, 57)], A("languages") - a + 1.3, .6, a=1.0, r=1.2), a)
# ---------- 8 LANGUAGES ----------
a = A("languages"); put("fx", whoosh(.9, .5), a - .5); l0 = W("hello", "languages"); l1 = WE("today.", "languages")
rg = np.random.default_rng(12); sc = (74, 77, 79, 81, 84, 86)
for kk in range(18): put("fx", bell(midi(sc[int(rg.integers(0, 6))] + 12), 2.0, .16), l0 + kk * (l1 - l0) / 17)
put("music", pad([midi(m) for m in (38, 45, 50, 57)], A("earth") - a + 1.3, .7, a=.8, r=1.2, bright=1.2), a)
for kk in range(int((A("earth") - a) / .5)): put("music", pluck(midi([62, 69, 66, 74][kk % 4]), 1.0, .2, bright=1.2), a + kk * .5)
# ---------- 9 EARTH ----------
a = A("earth"); put("fx", whoosh(.9, .5), a - .5)
put("fx", waves(2.2, .5), W("Waves.", "earth") - .2); put("fx", thunder(2.4, .6), W("Thunder.", "earth")); put("fx", whale(2.6, .6), W("Whales", "earth")); put("fx", coo(.7), W("baby.", "earth") - .1)
put("music", pad([midi(m) for m in (38, 45, 50, 57, 62)], A("music") - a + 1.3, .85, a=.6, r=1.2, bright=1.2), a)
for t0, m in [(a + .5, 74), (a + 2.2, 77), (a + 3.9, 81), (a + 5.4, 79)]: put("music", pluck(midi(m), 3.0, .5, bright=.8), t0)
# ---------- 10 MUSIC ----------
a = A("music"); put("fx", whoosh(.8, .5), a - .5)
for wname, m in (("Bach.", 86), ("Beethoven.", 90), ("roll.", 93)): put("fx", bell(midi(m), 3.0, .3), W(wname, "music"))
wr = W("roll.", "music"); put("sub", thump(70, .4, .9, click=.4), wr); put("fx", timp(65, 1.6, .7), wr)
for kk, m in enumerate((50, 54, 57, 62)): put("music", brass(midi(m), 3.0 if kk else 3.2, .55), a + .2 if kk == 0 else wr - .1)
put("music", pad([midi(m) for m in (38, 50, 57, 62, 66)], A("cliff") - a + 1.2, .95, a=.4, r=1.2, bright=1.5), a)
put("music", choir([midi(m) for m in (50, 57, 62, 66)], 4.0, .6), wr - .1)
# ---------- 11 CLIFFHANGER + END CARD ----------
a = A("cliff"); ws_ = W("strangest", "cliff"); wt = W("thought.", "cliff"); wst = W("stars.", "cliff"); wwh = W("Whose?", "cliff"); wp = W("Part", "cliff"); EC = voice_end + .35
put("music", pad([midi(m) for m in (38, 43, 45, 50)], TOTAL - a, .8, a=1.4, r=2.8, bright=1.1), a - .2)   # Dsus: never resolves
put("fx", whoosh(1.0, .5), a - .5); put("fx", ping(1568, 2.4, .35), ws_)
put("fx", eeg(wst - wt + .6, .8), wt - .1); heartbeat(wt, int((wwh - wt) / .8), .8, .5)
put("fx", bell(midi(93), 4.0, .3), wst); put("fx", ping(2093, 2.4, .4), wwh)
put("sub", boom(3.0, .8, 44), wwh); put("fx", riser(wp - wwh + .2, .5, 300, 3000), wwh)
for kk, m in enumerate((86, 89, 93, 89)): put("music", musicbox(midi(m), 1.8, .55), EC + .15 + kk * .42)
put("fx", click(.9), voice_end + .6 + 1.7); put("fx", static(.35, .5) * np.linspace(1, 0, int(.35 * SR)), voice_end + .6 + 1.7)

# ---------- voice ----------
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "public/ep04voyager2/voice.mp3", "-ac", "1", "-ar", str(SR), "-af", "atempo=%.3f,%s" % (SPEED, "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"), "/tmp/ep04_voice.wav"], check=True)
with wave.open("/tmp/ep04_voice.wav") as wv: v = np.frombuffer(wv.readframes(wv.getnframes()), dtype=np.int16).astype(np.float32) / 32768
voice = np.zeros(N, np.float32); bounds = [0.0] + [c for c, _, _ in cuts] + [len(v) / SR]
for i in range(len(bounds) - 1):
    a0, b0 = bounds[i], bounds[i + 1]; seg = v[int(a0 * SR):int(b0 * SR)]; st = int(tf((a0 + 1e-6) * SPEED) * SR); voice[st:st + len(seg)] += seg[:max(0, N - st)]
voice = voice / (np.abs(voice).max() + 1e-9) * 0.9
np.save("/tmp/ep04_voice_final.npy", voice)

def reverb(x, secs, decay, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
import sys; sys.path.insert(0, os.path.join(ROOT, "tools")); from score import make_score
bus["music"] = make_score(TOTAL, SR, 4, "gentle", hook=True, end_t=voice_end + .35); bus["sub"] = np.zeros(N)
music = bus["music"] / (np.abs(bus["music"]).max() + 1e-9)
mL = music * .55 + reverb(music, 3.4, 1.6, seed=1) * .5; mR = music * .55 + reverb(music, 3.4, 1.6, seed=2) * .5
fx = lp(bus["fx"], 6500, 2); fx = fx / (np.abs(fx).max() + 1e-9); sub = bus["sub"]; sub = sub / (np.abs(sub).max() + 1e-9)
env = smooth_env(voice, .18); duck = 1 - .55 * np.clip(env / .05, 0, 1); duck_fx = 1 - .5 * np.clip(env / .05, 0, 1)
vL = voice + reverb(voice, .9, 6.0, seed=3) * .06; vR = voice + reverb(voice, .9, 6.0, seed=4) * .06
mixL = vL + mL * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck; mixR = vR + mR * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck
st = np.stack([mixL, mixR], 1); fade = np.clip(t_ax / .05, 0, 1) * np.clip((TOTAL - t_ax) / 1.4, 0, 1); st *= fade[:, None]; st /= max(1.0, np.abs(st).max() / 0.7)
os.makedirs("public/ep04voyager2", exist_ok=True)
with wave.open("public/ep04voyager2/audio.wav", "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((st * 32767).astype(np.int16).tobytes())
sp_ = env > .03
vr = np.sqrt(np.mean(vL[sp_] ** 2)); br = np.sqrt(np.mean((mL[sp_] * .5 * duck[sp_] + fx[sp_] * .32 * duck_fx[sp_] + sub[sp_] * .36 * duck[sp_]) ** 2))
print("voice/bed RMS ratio during speech: %.1f dB | peak %.2f | audio ok" % (20 * np.log10(vr / br), np.abs(st).max()))
