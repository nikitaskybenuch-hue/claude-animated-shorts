"""Episode 1 remaster: timeline (word sync, scenes, events, subtitle pages) + original score + SFX + mix.
Outputs: src/ep01hq/timeline.json, public/ep01hq/audio.wav.  Run from anywhere: python3 tools/ep01hq/build.py
"""
import json, os, re, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT)
SR = 44100
TOTAL = 60.0
LEAD = 0.5
raw = json.load(open("tools/ep01hq/words_raw.json"))

# ---- dramatic pauses, anchored to the word they follow (portable across voice takes): word index -> extra seconds ----
PAUSES = [(9, .5), (19, .7), (37, .3), (47, .2), (66, .2), (77, .3), (87, .7), (93, .4), (102, .2), (110, .6), (114, .3)]
_out = subprocess.run(["ffmpeg", "-hide_banner", "-i", "public/ep01hq/voice.mp3", "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
_starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", _out)]; _ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", _out)]
_sil = list(zip(_starts, _ends[:len(_starts)]))
def _silence_center(idx):
    a, b = raw[idx]["e"] - 0.4, raw[idx + 1]["s"] + 0.1
    best = max(_sil, key=lambda s: min(s[1], b) - max(s[0], a), default=None)
    if best and min(best[1], b) - max(best[0], a) > 0.03: return (best[0] + best[1]) / 2
    return (raw[idx]["e"] + raw[idx + 1]["s"]) / 2
CUTS = sorted((_silence_center(i), g) for i, g in PAUSES)
def tf(t):
    return LEAD + t + sum(g for c, g in CUTS if c <= t)
W = lambda i: tf(raw[i]["s"])
WE = lambda i: tf(raw[i]["e"])

# ---- subtitle pages ----
KEY = {"half", "cities", "not", "fire", "dark", "farm", "writing", "ideas", "light", "billion", "constellations", "lights", "changed", "thousand", "sky"}
words = []
for i, r in enumerate(raw):
    s = tf(r["s"]); e = tf(r["e"])
    nxt = tf(raw[i + 1]["s"]) if i + 1 < len(raw) else e
    words.append({"w": r["w"], "s": round(s, 3), "e": round(min(e, max(nxt, s + .15)), 3), "key": r["w"].lower().strip(".,…") in KEY})
pages = []; cur = []
def flush():
    global cur
    if cur: pages.append(cur); cur = []
for w in words:
    txt = " ".join(x["w"] for x in cur + [w])
    if cur and (len(txt) > 26 or len(cur) >= 5): flush()
    cur.append(w)
    if w["w"].endswith((".", "...", "?", "!")) or (w["w"].endswith(",") and len(cur) >= 3): flush()
flush()
pg = []
for k, p in enumerate(pages):
    s = p[0]["s"]; e = p[-1]["e"]
    nxt = pages[k + 1][0]["s"] - 0.1 if k + 1 < len(pages) else 99  # next page's display start: pages never overlap
    pg.append({"s": round(s - 0.1, 3), "e": round(min(e + 0.25, nxt), 3), "words": p})

M = {  # scene boundaries (final timeline, seconds)
    "open": 0.0, "farm": W(38), "city": W(50), "press": W(67), "lights": W(78), "climax": W(94), "final": W(111), "end": TOTAL}
EV = {
    "lightsOut": W(15), "didEnd": WE(19), "spark": W(20) - 0.45, "bandIn": W(20) + 0.2, "fireWord": W(34), "darkWord": W(37),
    "seed": W(40), "sprout": W(44), "farmWord": W(47), "villages": W(48),
    "cityRise": W(57), "mesopotamia": W(62), "writing": W(64), "followed": W(66),
    "press": W(72), "ideas": W(75), "europe": W(77),
    "ny": W(81), "station": W(86), "stationEnd": WE(87), "switch": W(88) - 0.12, "electric": W(89), "spread": W(91),
    "today": W(94), "billion": W(97), "planet": W(102), "fromSpace": W(104), "spaceEnd": WE(105), "cities2": W(107), "constellations": W(110), "constEnd": WE(110),
    "same": W(111), "questions": W(113), "lights": W(117), "changed": W(119), "changedEnd": WE(119),
}
EV["pressHits"] = [EV["press"] + .05 + k * .92 for k in range(3)]
json.dump({"fps": 30, "total": TOTAL, "marks": M, "ev": EV, "pages": pg, "words": words}, open("src/ep01hq/timeline.json", "w"), indent=1)
print({k: round(v, 2) for k, v in M.items()})
print({k: (round(v, 2) if not isinstance(v, list) else v) for k, v in EV.items()})

# ============================ AUDIO ============================
rng = np.random.default_rng(11)
N = int(TOTAL * SR); t_ax = np.arange(N) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def noise(n): return rng.normal(0, 1, n)
def lp(x, fc, order=2):  # FFT one-shot lowpass (smooth)
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n)
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return lp(hp(x, lo), hi)
def smooth_env(x, win):
    k = max(1, int(win * SR)); return np.convolve(np.abs(x), np.ones(k) / k, "same")

bus = {"music": np.zeros(N), "fx": np.zeros(N), "sub": np.zeros(N)}
def put(b, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); sig = sig[a:]; i = max(0, i); sig = sig[:max(0, N - i)]
    bus[b][i:i + len(sig)] += sig * gain
def adsr(n, a, r, p=1.5):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na) ** p; e[-nr:] *= np.linspace(1, 0, nr) ** p; return e
def pad(freqs, dur, amp=1.0, a=1.5, r=2.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for d in (-0.08, 0.0, 0.08):
            ff = f * 2 ** (d / 12); ph = rng.uniform(0, 6.28)
            vib = 1 + 0.002 * np.sin(2 * np.pi * 4.6 * tt + ph)
            for k, ak in ((1, 1.0), (2, .5 * bright), (3, .28 * bright), (4, .14 * bright), (5, .08 * bright)):
                s += ak * np.sin(2 * np.pi * ff * k * tt * vib + ph * k)
    s /= len(freqs) * 3 * 1.6
    return s * adsr(n, a, r) * amp
def pluck(f, dur=2.2, amp=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * tt) * (1 / k ** 1.3) * np.exp(-tt * (1.4 + k * 1.2 / bright)) for k in range(1, 8))
    return s * np.minimum(1, tt * 500) * amp
def bell(f, dur=3.5, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    parts = [(1, 1, 2.0), (2.01, .5, 2.6), (2.76, .35, 3.4), (5.4, .2, 4.5), (8.93, .1, 6.0)]
    s = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * d) for m, a, d in parts)
    return s * np.minimum(1, tt * 800) * amp * .6
def flute(f, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * tt) * np.minimum(1, tt / 0.6)
    s = np.sin(2 * np.pi * f * tt * vib) + .25 * np.sin(2 * np.pi * 2 * f * tt * vib) + .06 * np.sin(2 * np.pi * 3 * f * tt)
    br = bp(noise(n), 1500, 5000) * 0.05
    return (s + br) * adsr(n, .25, .5) * amp * .5
def boom(dur=3.2, amp=1.0, f0=62):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 1.5) + .4 * lp(noise(n), 200) * np.exp(-tt * 2.5) * 6
    return s * amp
def thump(f=90, dur=.35, amp=1.0, click=.4):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (f * .6 + f * .8 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 11) + click * lp(noise(n), 2500) * np.exp(-tt * 70)
    return s * amp
def crash(dur=3.0, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = hp(hp(noise(n), 3000), 3000) * np.exp(-tt * 1.6); return s * amp * 0.5
def whoosh(dur=.9, amp=1.0, up=True):
    n = int(dur * SR); tt = np.arange(n) / SR; x = noise(n)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    fc = np.linspace(400, 5000, n) if up else np.linspace(5000, 400, n)
    # time-varying filter by crossfading two bands
    lo = lp(x, 900); hi = bp(x, 1800, 6500); m = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    return (lo * (1 - m) + hi * m) * e * amp
def riser(dur, amp=1.0, f0=200, f1=1800):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.linspace(0, 1, n)
    ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * x ** 2) / SR
    return (np.sin(ph) * .5 + hp(noise(n), 2000) * .5 * x) * x ** 2.2 * amp * 0.5
def sweep_down(dur, amp=1.0, f0=900, f1=45):
    n = int(dur * SR); x = np.linspace(0, 1, n)
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * (1 - x) ** 2.2) / SR
    return np.sin(ph) * (1 - x) ** .6 * amp * .6 * np.minimum(1, x * 30)

# ---------- 1 HOOK 0 -> lights out: glowing city, wonder + pulse ----------
lo = EV["lightsOut"]; fire = M["farm"] - 0.0
put("sub", boom(4.0, 1.0), 0.0, .9)
put("music", pad([midi(m) for m in (38, 45, 50, 57)], lo + 1.0, .85, a=.15, r=.6), 0.0)
put("music", pad([midi(m) for m in (62, 65, 69)], lo, .45, a=2.2, r=.5, bright=1.2), 0.6)
for k, a in enumerate(np.arange(0.9, lo - 0.2, 0.86)):  # heartbeat pulse
    put("sub", thump(52, .5, .8 if k % 2 == 0 else .5, click=.15), a)
for a, m in ((1.0, 86), (2.5, 81), (3.4, 84), (4.7, 88), (5.7, 81)): put("music", bell(midi(m), 3.6, .35), a)
# ---------- lights out: power-down, then silence ----------
put("fx", sweep_down(1.7, .9), lo - 0.05)
put("fx", whoosh(1.4, .5, up=False), lo)
for k in range(9): put("fx", thump(48 - k, .5, .55 - k * .04, click=.1), lo + .9 + k * .13)  # towers sinking rumble
put("sub", boom(3.0, .8, 38), lo + 1.0)
# ---------- 2 FIRE (open -> farm) ----------
f0 = EV["spark"]
for a in np.arange(f0, M["farm"] + 2, .7):  # fire crackle
    for _ in range(rng.integers(1, 3)):
        at = a + rng.uniform(0, .7); n = int(rng.uniform(.004, .02) * SR)
        put("fx", noise(n) * np.exp(-np.linspace(0, 7, n)) * rng.uniform(.3, 1), at, .30)
wind = lp(noise(N), 600) * (0.6 + 0.4 * np.sin(t_ax * .5)); bus["fx"] += wind * 0.12 * np.clip((t_ax - lo - 1.0) / 2.0, 0, 1) * np.clip((M["farm"] + 1.5 - t_ax) / 2.0, 0, 1)
put("music", pad([midi(m) for m in (26, 38, 45)], M["farm"] - f0 + 2.0, .8, a=2.0, r=2.0), f0 + .2)
for a, m, d in ((f0 + 1.4, 62, 3.0), (f0 + 4.4, 65, 2.5), (f0 + 7.0, 69, 2.5), (f0 + 9.0, 67, 3.0), (EV["fireWord"] - .2, 65, 3.0)):
    put("music", flute(midi(m), d, .55), a)
put("music", pad([midi(m) for m in (50, 57, 62, 65)], 4.5, .6, a=2.0, r=2.0), EV["fireWord"] - 1.2)
for a in (EV["bandIn"] + .6, EV["bandIn"] + 1.8, EV["bandIn"] + 3.0): put("sub", thump(70, .4, .5), a)
# ---------- 3 FARM ----------
fa = M["farm"]; arp = [50, 53, 57, 62, 57, 53]
tstep = .42
for k, a in enumerate(np.arange(EV["seed"] - .2, M["city"], tstep)):
    put("music", pluck(midi(arp[k % 6] + (12 if k % 12 > 5 else 0)), 1.8, .5), a)
put("music", pad([midi(m) for m in (38, 50, 57, 62, 65)], M["city"] - fa + 1.5, .85, a=1.2, r=1.6), fa - .2)
put("fx", whoosh(.9, .6), fa - .6)
for k, m in enumerate((86, 89, 93, 98)): put("music", bell(midi(m - 12), 3.0, .3), EV["sprout"] + k * .12)  # sprout chime
for k in range(5): put("fx", thump(60 + k * 6, .3, .35), EV["villages"] + k * .22)
# ---------- 4 CITY ----------
ca = M["city"]
chords = [(38, 50, 57, 62, 65), (34, 46, 53, 58, 62), (41, 53, 60, 65, 69), (36, 48, 55, 60, 64)]  # Dm Bb F C
ct = 1.9
for k, a in enumerate(np.arange(ca - .2, M["press"] + .5, ct)):
    put("music", pad([midi(m) for m in chords[k % 4]], ct + 2.0, .8 + .05 * k, a=.7, r=1.5, bright=1.3), a)
    for q in range(4): put("sub", thump(75, .35, .55 if q % 2 == 0 else .35), a + q * ct / 4)
for k, a in enumerate(np.arange(ca + .1, M["press"], .21)):
    put("music", pluck(midi([62, 65, 69, 74, 69, 65, 62, 57][k % 8] + 0), 1.0, .22), a)
put("fx", whoosh(.9, .6), ca - .6)
put("fx", whoosh(1.2, .5), EV["cityRise"] - .2)
for k, m in enumerate((74, 77, 81, 86)): put("music", bell(midi(m), 3.0, .32), EV["writing"] + k * .18)
for k in range(8):  # stylus scratches
    n = int(.09 * SR); put("fx", bp(noise(n), 2500, 7000) * np.hanning(n), EV["writing"] + .1 + k * .17, .22)
# ---------- 5 PRESS ----------
pa = M["press"]
press_hits = EV["pressHits"]
for a in press_hits:
    put("sub", boom(1.3, .9, 70), a); put("fx", thump(110, .25, .9, click=1.0), a)
    put("fx", crash(.9, .25), a + .02)
put("fx", whoosh(1.0, .6), pa - .6)
for k, a in enumerate(np.arange(pa + .1, EV["station"] - .6, .23)):
    put("music", pluck(midi([62, 69, 65, 69][k % 4]), .6, .22, bright=1.4), a)
put("music", pad([midi(m) for m in (38, 50, 57, 62)], EV["station"] - pa, .6, a=.8, r=.4), pa)
for k in range(14): put("fx", bp(noise(int(.2 * SR)), 1200, 6000) * np.hanning(int(.2 * SR)), EV["ideas"] + k * .09, .14)  # paper flutter
put("fx", whoosh(1.5, .55), EV["ideas"] - .1)
# ---------- 6 LIGHTS: near silence, then the switch ----------
sil = EV["station"] - 0.3; sw = EV["switch"]
hum = np.sin(2 * np.pi * 50 * t_ax) * .6 + np.sin(2 * np.pi * 100 * t_ax) * .3 + np.sin(2 * np.pi * 150 * t_ax) * .1
bus["fx"] += hum * 0.05 * np.clip((t_ax - (sw - 1.4)) / 1.3, 0, 1) * np.clip((sw - t_ax) * 100, 0, 1)
for k in range(4): put("fx", thump(120, .1, .5, click=1.0), sw - 1.2 + k * .3)  # relay ticks
put("fx", crash(.5, .9), sw); put("fx", lp(noise(int(.6 * SR)), 5000) * np.exp(-np.linspace(0, 9, int(.6 * SR))), sw, .9)  # zap
zap = np.sin(2 * np.pi * (60 + 2600 * np.exp(-np.linspace(0, 12, int(.5 * SR)))) * np.arange(int(.5 * SR)) / SR) * np.exp(-np.linspace(0, 8, int(.5 * SR)))
put("fx", zap, sw, .55); put("sub", boom(3.0, 1.0, 55), sw)
put("music", riser(.2, .1), sw)
maj = [(38, 50, 57, 62, 66), (43, 55, 59, 62, 67), (35, 47, 54, 59, 62), (40, 52, 59, 64, 68)]  # D, G, Bm, E-ish (D lift)
maj = [(38, 50, 57, 62, 66), (45, 57, 61, 64, 69), (35, 47, 54, 59, 62), (43, 55, 59, 62, 67)]  # D A Bm G
lt = 1.75; k = 0
for a in np.arange(sw, M["climax"] + .1, lt):
    put("music", pad([midi(m) for m in maj[k % 4]], lt + 2.4, 1.05, a=.35, r=1.8, bright=1.4), a); k += 1
for kk, a in enumerate(np.arange(sw + .15, M["climax"], .22)):
    ch = maj[(int((a - sw) // lt)) % 4]
    put("music", bell(midi(ch[(kk % 3) + 2] + 12), 2.4, .25), a)
# lamp "tinks" as lights ignite (visual events computed in scene: sw + i*0.28)
for i, lx in enumerate([90, 250, 410, 960, 1120, 1280]): put("fx", bell(midi(96 + (i % 4) * 2), .9, .22), sw + .25 + abs(lx - 700) / 1100)
put("fx", whoosh(1.6, .8), sw + .1)
# ---------- 7 CLIMAX ----------
cl = M["climax"]
put("fx", whoosh(.9, .6), cl - .6)
crowd = bp(noise(N), 250, 1800); bus["fx"] += crowd * .045 * np.clip((t_ax - cl) / .6, 0, 1) * np.clip((EV["fromSpace"] + .6 - t_ax) / 1.0, 0, 1) * (0.7 + .3 * np.sin(t_ax * 3.1))
for a in np.arange(cl, EV["constellations"], .5): put("sub", thump(65, .4, .55), a)
put("music", riser(EV["constellations"] - EV["fromSpace"] + .2, .7, 160, 3200), EV["fromSpace"] - .2)
put("fx", whoosh(1.7, .8), EV["fromSpace"] - .1)
put("music", pad([midi(m) for m in (50, 62, 69, 74, 78, 81)], 6.5, 1.25, a=1.2, r=3.0, bright=1.6), EV["fromSpace"])
put("fx", crash(3.5, .9), EV["constellations"] + .02); put("sub", boom(3.5, 1.0, 50), EV["constellations"]); put("fx", thump(60, 1.2, 1.0), EV["constellations"])
for kk, m in enumerate((86, 90, 93, 98, 93, 90, 86)): put("music", bell(midi(m), 3.5, .32), EV["constellations"] + .25 + kk * .24)
# ---------- 8 FINAL: solo piano + warm pad, resolve ----------
fi = M["final"]
for a, m in ((fi - .1, 74), (EV["same"] + 1.0, 69), (EV["questions"] - .1, 71), (EV["questions"] + 1.1, 66)): put("music", pluck(midi(m), 3.2, .55, bright=.8), a)
put("music", pad([midi(m) for m in (38, 50, 57, 62, 66)], 12.5, .85, a=1.5, r=4.5), fi - .3)
for kk, (a, m) in enumerate(((EV["lights"] - .3, 74), (EV["lights"] + .7, 78), (EV["changed"] - .1, 81), (EV["changedEnd"] + .1, 86))): put("music", bell(midi(m), 4.5, .4), a)
for a, m in ((54.6, 93), (55.4, 98), (56.2, 90), (57.0, 93)): put("music", bell(midi(m), 4.5, .22), a)
put("fx", whoosh(1.3, .5), fi - .6)

# ---------- voice splice ----------
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "public/ep01hq/voice.mp3", "-ac", "1", "-ar", str(SR), "-af", "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2", "/tmp/ep01hq_voice.wav"], check=True)
with wave.open("/tmp/ep01hq_voice.wav") as w:
    v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
voice = np.zeros(N, np.float32)
bounds = [0] + [c for c, _ in CUTS] + [len(v) / SR]
for i in range(len(bounds) - 1):
    a, b = bounds[i], bounds[i + 1]; seg = v[int(a * SR):int(b * SR)]
    st = int(tf(a + 1e-6) * SR); voice[st:st + len(seg)] += seg
voice = voice / (np.abs(voice).max() + 1e-9) * 0.9
with wave.open("public/tease/ep1_next.wav") as _w: _tz = np.frombuffer(_w.readframes(_w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
_tz = _tz / (np.abs(_tz).max() + 1e-9) * 0.85; _s0 = int((55.6) * SR); voice[_s0:_s0 + len(_tz)] += _tz[:max(0, N - _s0)]

# ---------- reverb (cathedral-ish for music, short plate for voice) ----------
def reverb(x, secs, decay, wet_norm=True, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR)
    ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))
    ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n)))
    return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
import sys; sys.path.insert(0, os.path.join(ROOT, "tools")); from score import make_score
bus["music"] = make_score(TOTAL, SR, 1, "gentle", hook=True, end_t=54.5); bus["sub"] = np.zeros(N)
music = bus["music"] / (np.abs(bus["music"]).max() + 1e-9)
mL = music * .55 + reverb(music, 3.2, 1.7, seed=1) * .5
mR = music * .55 + reverb(music, 3.2, 1.7, seed=2) * .5
fx = lp(bus["fx"], 6500, 2); fx = fx / (np.abs(fx).max() + 1e-9)
sub = bus["sub"]; sub = sub / (np.abs(sub).max() + 1e-9)
# sidechain duck from voice
env = smooth_env(voice, .18); duck = 1 - .55 * np.clip(env / .05, 0, 1)
duck_fx = 1 - .55 * np.clip(env / .05, 0, 1)
vL = voice + reverb(voice, .9, 6.0, seed=3) * .06; vR = voice + reverb(voice, .9, 6.0, seed=4) * .06
mixL = vL * 1.0 + mL * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck
mixR = vR * 1.0 + mR * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck
st = np.stack([mixL, mixR], 1)
fade = np.clip(t_ax / .05, 0, 1) * np.clip((TOTAL - t_ax) / 1.4, 0, 1)
st *= fade[:, None]
st /= max(1.0, np.abs(st).max() / 0.7)
os.makedirs("public/ep01hq", exist_ok=True)
with wave.open("public/ep01hq/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
np.save("/tmp/ep01hq_voice_final.npy", voice)
# objective balance: voice vs music+fx during speech
sp = env > .03
vr = np.sqrt(np.mean((vL[sp]) ** 2)); br = np.sqrt(np.mean((mL[sp] * .5 * duck[sp] + fx[sp] * .3 * duck_fx[sp] + sub[sp] * .36 * duck[sp]) ** 2))
print("voice/bed RMS ratio during speech: %.1f dB" % (20 * np.log10(vr / br)), "| peak %.2f" % np.abs(st).max(), "| audio ok")
