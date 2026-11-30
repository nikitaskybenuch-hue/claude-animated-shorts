"""Episode 2 (How Rome Built an Empire): timeline (word sync, scene marks, events, subtitle pages) + original score + SFX + mix.
Outputs: src/ep02rome/timeline.json, public/ep02rome/audio.wav.   Run: python3 tools/ep02rome/build.py
"""
import json, os, re, subprocess, wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT)
SR = 44100
LEAD = 0.5
SPEED = 1.0           # no extra tempo-stretch: the TTS take is already at the intended pace
END_CARD = 4.8        # seconds after the last word for the closing image + title
raw = json.load(open("tools/ep02rome/words_raw.json"))

# ---- dramatic pauses, anchored to the word they follow (portable across voice takes): word index -> extra seconds ----
PAUSES = [(19, .5), (52, .2), (64, .2), (82, .4), (96, .4), (121, .7), (130, 1.2), (145, .4), (159, .5), (183, .5)]
_out = subprocess.run(["ffmpeg", "-hide_banner", "-i", "public/ep02rome/voice.mp3", "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
_starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", _out)]; _ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", _out)]
_sil = list(zip(_starts, _ends[:len(_starts)]))
def _silence_center(idx):
    a, b = raw[idx]["e"] - 0.4, raw[idx + 1]["s"] + 0.1
    best = max(_sil, key=lambda s: min(s[1], b) - max(s[0], a), default=None)
    if best and min(best[1], b) - max(best[0], a) > 0.03: return (best[0] + best[1]) / 2
    return (raw[idx]["e"] + raw[idx + 1]["s"]) / 2
CUTS = sorted((_silence_center(i), g) for i, g in PAUSES)
CUTS_S = [(c / SPEED, g) for c, g in CUTS]
def tf(t_orig):
    t = t_orig / SPEED
    return LEAD + t + sum(g for c, g in CUTS_S if c <= t)

# ---- merge spoken years into captions ("seven fifty-three B.C." -> "753 BC") ----
MERGE = [(["seven", "fifty-three", "b.c."], "753 BC"), (["five", "oh", "nine", "b.c.,"], "509 BC,"), (["two", "sixty-four", "b.c.,"], "264 BC,"),
         (["one", "forty-six", "b.c.,"], "146 BC,"), (["forty-nine", "b.c.,"], "49 BC,"), (["twenty-seven", "b.c.,"], "27 BC,"), (["one", "seventeen", "a.d.,"], "117 AD,")]
toks = [{"w": r["w"], "s": r["s"], "e": r["e"]} for r in raw]
merged = []; i = 0
while i < len(toks):
    hit = False
    for pat, disp in MERGE:
        if [t["w"].lower() for t in toks[i:i + len(pat)]] == pat:
            merged.append({"w": disp, "s": toks[i]["s"], "e": toks[i + len(pat) - 1]["e"]}); i += len(pat); hit = True; break
    if not hit: merged.append(toks[i]); i += 1

KEY = {"rome", "city", "continents", "tradition", "republic", "legions", "carthage", "hannibal", "elephants", "rubicon", "caesar", "dictator", "augustus", "emperor", "empire", "echo", "senate", "gaul", "latin", "killed"}
def clean(w): return re.sub(r"[^\w'-]", "", w.lower().replace("b.c.", "bc"))
words = []
for k, r in enumerate(merged):
    s = tf(r["s"]); e = tf(r["e"]); nxt = tf(merged[k + 1]["s"]) if k + 1 < len(merged) else e
    isdate = bool(re.search(r"\b(BC|AD)\b", r["w"]))
    words.append({"w": r["w"], "s": round(s, 3), "e": round(min(e, max(nxt, s + .15)), 3), "key": isdate or clean(r["w"]) in KEY})
def norm(w):
    if re.search(r"\b(BC|AD)\b", w, re.I): return w.lower().replace(" ", "_").rstrip(",")
    return clean(w)
def find(seq, start=0):
    seq = re.sub(r"(\d+) (bc|ad)", r"\1_\2", seq.lower()).split()
    seq = [norm(x.replace("_", " ")) if re.search(r"\d_(bc|ad)", x) else clean(x) for x in seq]
    for i in range(start, len(words) - len(seq) + 1):
        if [norm(w["w"]) for w in words[i:i + len(seq)]] == seq: return i
    raise KeyError(seq)
S = lambda i: words[i]["s"]; E = lambda i: words[i]["e"]

# ---- subtitle pages ----
pages = []; cur = []
def flush():
    global cur
    if cur: pages.append(cur); cur = []
for w in words:
    txt = " ".join(x["w"] for x in cur + [w])
    if cur and (len(txt) > 26 or len(cur) >= 5): flush()
    cur.append(w)
    if w["w"].endswith((".", "...", "?", "!", ":")) or (w["w"].endswith(",") and len(cur) >= 3): flush()
flush()
# no one-word fragments: borrow up to two words from the previous page when it does not end a sentence
for k in range(1, len(pages)):
    if len(pages[k]) == 1 and not pages[k - 1][-1]["w"].endswith((".", "?", "!", "...", ":")) and len(pages[k - 1]) >= 3:
        mv = min(2, len(pages[k - 1]) - 2); pages[k] = pages[k - 1][-mv:] + pages[k]; pages[k - 1] = pages[k - 1][:-mv]
pg = []
for k, p in enumerate(pages):
    s = p[0]["s"]; e = p[-1]["e"]
    nxt = pages[k + 1][0]["s"] - 0.1 if k + 1 < len(pages) else 99
    pg.append({"s": round(s - 0.1, 3), "e": round(min(e + 0.25, nxt), 3), "words": p})

# ---- story marks and events (found by text, so a re-timed voice re-syncs everything) ----
ix = {}
def mark(name, seq, start=0):
    ix[name] = find(seq, start); return ix[name]
mark("rome", "rome began"); mark("stretch", "stretch"); mark("three", "across three"); ix["three"] += 1
mark("continents", "continents."); mark("how", "how did"); mark("happen", "happen?")
mark("according", "according"); mark("y753", "753 bc"); mark("y509", "509 bc"); mark("kings", "kings."); mark("consuls", "elected consuls")
mark("republic", "the republic.", ix["consuls"]) if False else None
ix["republic"] = find("republic.", ix["consuls"])
mark("legions", "its legions"); mark("y264", "264 bc"); mark("roman1", "roman.", ix["y264"])
mark("carthage", "then came"); mark("hannibal", "hannibal"); mark("alps", "alps"); mark("elephants", "elephants,"); mark("crushed", "crushed"); mark("day", "day.", ix["crushed"])
mark("refused", "but rome refused"); mark("y146", "146 bc"); mark("destroyed", "destroyed.")
mark("caesar", "julius caesar"); mark("gaul", "gaul."); mark("y49", "49 bc,"); mark("crossed", "crossed", ix["y49"]); mark("rubicon", "rubicon"); mark("defying", "defying"); mark("civil", "civil war")
mark("dictator", "he became"); mark("life", "life..."); mark("until", "until"); mark("killed", "killed"); mark("ides", "ides"); mark("march", "march.")
mark("over", "the republic was"); mark("y27", "27 bc,"); mark("octavian", "octavian,"); mark("augustus", "became augustus:"); mark("emperor", "emperor.")
mark("y117", "117 ad,"); mark("britain", "britain"); mark("egypt", "egypt,"); mark("continents2", "continents.", ix["egypt"])
mark("fell", "rome fell"); mark("latin", "latin"); mark("italian", "italian,"); mark("french", "french,"); mark("spanish", "spanish."); mark("law", "its law"); mark("calendar", "calendar"); mark("caesar2", "caesar.", ix["calendar"]); mark("ended", "the empire ended"); mark("echo", "echo"); mark("did", "did.", ix["echo"])
def ev_s(n): return S(ix[n])
def ev_e(n): return E(ix[n])
M = {"hook": 0.0, "trad": ev_s("according") - 0.1, "repub": S(ix["y509"]) - 0.35, "legions": ev_s("legions") - 0.1, "carthage": ev_s("carthage") - 0.1, "caesar": ev_s("caesar") - 0.1,
     "augustus": S(ix["over"]) - 0.1, "height": S(ix["y117"]) - 0.4, "legacy": ev_s("fell") - 0.1, "ending": ev_s("ended") - 0.15}
voice_end = E(len(words) - 1)
TOTAL = float(int(np.ceil((voice_end + END_CARD) * 30)) / 30)
M["end"] = TOTAL
EV = {n: round(ev_s(n), 3) for n in ix}
EV.update({n + "End": round(ev_e(n), 3) for n in ("happen", "day", "destroyed", "march", "emperor", "continents", "continents2", "caesar2")})
EV["voiceEnd"] = round(voice_end, 3)
M = {k: round(v, 3) for k, v in M.items()}
json.dump({"fps": 30, "total": TOTAL, "frames": int(round(TOTAL * 30)), "marks": M, "ev": EV, "pages": pg, "words": words}, open("src/ep02rome/timeline.json", "w"), indent=1)
print("TOTAL %.2f s (%d frames) | voice ends %.2f" % (TOTAL, round(TOTAL * 30), voice_end))
print({k: round(v, 2) for k, v in M.items()})

# ============================ AUDIO ============================
rng = np.random.default_rng(22)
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
            for k, ak in ((1, 1.0), (2, .5 * bright), (3, .28 * bright), (4, .14 * bright), (5, .08 * bright)): s += ak * np.sin(2 * np.pi * ff * k * tt * vib + ph * k)
    s /= len(freqs) * 3 * 1.6; return s * adsr(n, a, r) * amp
def brass(f, dur, amp=1.0, a=0.18, r=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR; vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.4 * tt) * np.minimum(1, tt / 0.5)
    s = sum((1 / k ** 0.8) * np.sin(2 * np.pi * f * k * tt * vib) for k in range(1, 12))
    s = lp(s, 2600 + 1800 * np.minimum(1, tt / max(a * 3, .01)).mean(), 2)
    return s * adsr(n, a, r) * amp * 0.28
def choir(freqs, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for f in freqs:
        for d in (-.05, .05):
            ff = f * 2 ** (d / 12); ph = rng.uniform(0, 6.28)
            for fr, am in ((700, 1.0), (1100, .6), (2500, .3)):  # vowel formants (ah)
                s += am * np.sin(2 * np.pi * ff * tt + ph) * (0.5 + 0.5 * np.sin(2 * np.pi * fr / 2000 * tt * 0 + ph))
            s += .4 * np.sin(2 * np.pi * 2 * ff * tt) + .2 * np.sin(2 * np.pi * 3 * ff * tt)
    s = bp(s, 180, 3200) / (len(freqs) * 2 * 2); return s * adsr(n, 1.2, 1.6) * amp
def pluck(f, dur=2.2, amp=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * tt) * (1 / k ** 1.3) * np.exp(-tt * (1.4 + k * 1.2 / bright)) for k in range(1, 8)); return s * np.minimum(1, tt * 500) * amp
def bell(f, dur=3.5, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * d) for m, a, d in [(1, 1, 1.6), (2.01, .5, 2.2), (2.76, .35, 3.0), (5.4, .2, 4.2), (8.93, .1, 5.5)]); return s * np.minimum(1, tt * 800) * amp * .6
def flute(f, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * tt) * np.minimum(1, tt / 0.6)
    s = np.sin(2 * np.pi * f * tt * vib) + .25 * np.sin(2 * np.pi * 2 * f * tt * vib) + .06 * np.sin(2 * np.pi * 3 * f * tt); br = bp(noise(n), 1500, 5000) * 0.05
    return (s + br) * adsr(n, .25, .5) * amp * .5
def boom(dur=3.2, amp=1.0, f0=62):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f0 + 40 * np.exp(-tt * 6)) * tt) * np.exp(-tt * 1.5) + .4 * lp(noise(n), 200) * np.exp(-tt * 2.5) * 6) * amp
def thump(f=90, dur=.35, amp=1.0, click=.4):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f * .6 + f * .8 * np.exp(-tt * 28)) * tt) * np.exp(-tt * 11) + click * lp(noise(n), 2500) * np.exp(-tt * 70)) * amp
def timp(f=73, dur=1.6, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 25 * np.exp(-tt * 14)) * tt) * np.exp(-tt * 2.6) + .5 * np.sin(2 * np.pi * f * 1.5 * tt) * np.exp(-tt * 5) + .3 * lp(noise(n), 1800) * np.exp(-tt * 60)) * amp
def snare(dur=.22, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; return (bp(noise(n), 1200, 7000) * np.exp(-tt * 22) + .3 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 30)) * amp
def gong(f=58, dur=6.0, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * d) for m, a, d in [(1, 1, .5), (1.52, .6, .7), (2.1, .4, .9), (2.9, .25, 1.3), (4.3, .15, 1.8)]) * np.minimum(1, tt * 60) * amp * .5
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
def heartbeat(at, n_beats, gap=.9, amp=.8):
    for k in range(n_beats): put("sub", thump(48, .5, amp, click=.1), at + k * gap); put("sub", thump(44, .45, amp * .6, click=.1), at + k * gap + .24)

e = EV
# ---- 1 HOOK: question over the map ----
put("sub", boom(4.5, 1.0, 50), 0.0, .9)
put("music", pad([midi(m) for m in (26, 33, 38)], e["stretch"] + .5, .7, a=.15, r=.8), 0.0)
put("music", choir([midi(m) for m in (50, 57, 62, 65)], e["stretch"] - e["rome"] + 1.0, .55), e["rome"] + .2)
put("music", bell(midi(74), 4.0, .38), e["rome"] + .9); put("music", bell(midi(69), 4.0, .30), e["rome"] + 2.0)
put("music", riser(e["continents"] - e["stretch"] + .35, .8, 120, 2600), e["stretch"] - .3)
put("music", brass(midi(38), 2.8, 1.0, a=.35), e["continents"] - .25); put("music", brass(midi(45), 2.8, .9, a=.35), e["continents"] - .25)
put("music", brass(midi(50), 2.8, .9, a=.4), e["continents"] - .2); put("music", brass(midi(57), 2.8, .8, a=.4), e["continents"] - .2)
put("fx", crash(3.2, .8), e["continents"] + .02); put("sub", boom(2.8, 1.0, 45), e["continents"]); put("fx", timp(55, 2, .9), e["continents"])
put("fx", sweep_down(1.3, .9, 700, 40), e["how"] - .1); put("fx", whoosh(1.1, .5, up=False), e["how"] - .1)
heartbeat(e["how"] + .4, 2, 1.0, .6)
# ---- 2 TRADITION ----
ta = M["trad"]; tb = M["repub"]
for a in np.arange(ta, tb + 1.0, .7):
    for _ in range(rng.integers(1, 3)):
        at = a + rng.uniform(0, .7); n = int(rng.uniform(.004, .02) * SR); put("fx", noise(n) * np.exp(-np.linspace(0, 7, n)) * rng.uniform(.3, 1), at, .26)
wind = lp(noise(N), 600) * (0.6 + 0.4 * np.sin(t_ax * .5)); bus["fx"] += wind * 0.1 * np.clip((t_ax - ta + 1) / 1.5, 0, 1) * np.clip((tb + 1.5 - t_ax) / 1.5, 0, 1)
put("music", pad([midi(m) for m in (38, 45, 53, 57)], tb - ta + 1.8, .75, a=1.2, r=1.6), ta - .3)
for a, m, d in ((ta + .3, 69, 2.4), (ta + 2.6, 65, 2.2), (ta + 4.4, 62, 2.6)): put("music", flute(midi(m), d, .5), a)
put("music", bell(midi(81), 3.5, .3), e["y753"] + .1); put("fx", whoosh(.9, .5), ta - .5)
# ---- 3 REPUBLIC ----
ra = M["repub"]; rb = M["legions"]
for k, a in enumerate(np.arange(ra, rb - .2, .9)): put("sub", timp(62, 1.0, .7 if k % 2 == 0 else .45), a)
put("music", pad([midi(m) for m in (38, 45, 50, 53)], rb - ra + 1.5, .8, a=.8, r=1.4), ra - .3)
for a, m in ((ev_s("kings") - 1.0, 50), (ev_s("consuls"), 53), (ev_s("consuls") + 1.1, 57)): put("music", brass(midi(m), 1.6, .55), a)
put("music", brass(midi(50), 2.6, .8, a=.3), e["republic"]); put("music", brass(midi(57), 2.6, .7, a=.3), e["republic"]); put("music", brass(midi(62), 2.6, .65, a=.3), e["republic"])
put("fx", whoosh(.9, .5), ra - .5)
# ---- 4 LEGIONS: marching ----
la = M["legions"]; lb = M["carthage"]; beat = .5
for k, a in enumerate(np.arange(la, lb - .1, beat)):
    put("sub", timp(66, .7, .6 if k % 2 == 0 else .35), a); put("fx", snare(.2, .5), a + beat / 2)
    put("fx", bp(noise(int(.06 * SR)), 300, 2500) * np.hanning(int(.06 * SR)), a + .02, .22)  # boots
for k, a in enumerate(np.arange(la, lb, .25)): put("music", pluck(midi([38, 41, 45, 41][k % 4]), .5, .2, bright=1.4), a)
put("music", pad([midi(m) for m in (38, 45, 50, 53, 57)], lb - la + 1.2, .85, a=.5, r=1.2, bright=1.3), la - .2)
put("music", brass(midi(50), 1.4, .8), e["y264"] - .1); put("music", brass(midi(53), 1.4, .8), e["y264"] + .6); put("music", brass(midi(57), 2.0, .9), e["roman1"] - .5)
put("fx", whoosh(.9, .5), la - .5)
# ---- 5 CARTHAGE ----
ca = M["carthage"]; cb = M["caesar"]
put("music", pad([midi(m) for m in (26, 33, 38, 41)], e["crushed"] - ca + .5, .9, a=1.0, r=.3), ca - .2)
put("sub", boom(3.0, .9, 42), e["carthage"] + .3)
for a in np.arange(e["hannibal"], e["crushed"] - .2, .62):  # elephants
    put("sub", thump(46 + rng.integers(0, 8), .55, .75, click=.1), a + rng.uniform(-.05, .05)); put("fx", lp(noise(int(.3 * SR)), 400) * np.exp(-np.linspace(0, 6, int(.3 * SR))), a, .25)
put("music", riser(e["crushed"] - e["alps"] + .1, .6, 90, 900), e["alps"] - .1)
put("fx", crash(2.6, 1.0), e["crushed"]); put("sub", boom(2.6, 1.0, 55), e["crushed"])
for k in range(14): put("fx", snare(.2, .6), e["crushed"] + k * .1 + rng.uniform(0, .04)); put("fx", bp(noise(int(.08 * SR)), 2500, 9000) * np.hanning(int(.08 * SR)), e["crushed"] + k * .13, .3)  # clashing
put("music", pad([midi(m) for m in (38, 45, 50, 53)], 2.4, .6, a=.2, r=1.0), e["crushed"] + .2)
heartbeat(e["dayEnd"] + .1, 2, .95, .6)  # the silence after the battle
for k, a in enumerate(np.arange(e["refused"] - .3, e["y146"] + .2, .75)): put("sub", timp(60, 1.1, .8 if k % 2 == 0 else .55), a)
put("music", brass(midi(50), 1.8, .8), e["refused"]); put("music", brass(midi(53), 1.8, .8), e["refused"] + .5); put("music", brass(midi(57), 2.4, .9), e["refused"] + 1.0)
put("music", pad([midi(m) for m in (38, 45, 50, 57)], e["destroyed"] - e["refused"] + 1.5, .8, a=.6, r=1.2), e["refused"] - .2)
fire = lp(noise(int(3.4 * SR)), 900) * (0.7 + 0.3 * np.sin(np.arange(int(3.4 * SR)) / SR * 17)); put("fx", fire * np.hanning(len(fire)), e["destroyed"] - .6, .6)
put("sub", boom(3.5, 1.0, 38), e["destroyed"]); put("fx", gong(55, 4.5, .55), e["destroyed"]); put("fx", whoosh(.9, .5), cb - .5)
# ---- 6 CAESAR ----
sa = M["caesar"]; sb = M["augustus"]
put("music", pad([midi(m) for m in (38, 45, 50, 53)], e["y49"] - sa - .2, .85, a=.6, r=.5, bright=1.3), sa - .2)
for k, a in enumerate(np.arange(sa + .2, e["y49"] - .5, .5)): put("music", pluck(midi([50, 53, 57, 53][k % 4]), .5, .25, bright=1.4), a)
put("music", brass(midi(50), 1.4, .7), e["gaul"] - .8); put("music", brass(midi(57), 1.8, .8), e["gaul"] - .2)
put("fx", whoosh(.8, .45), e["y49"] - .5)
heartbeat(e["y49"] + .2, max(2, int((e["crossed"] - e["y49"]) / .85)), .85, .8)  # tension before the river: music drops out
bus_river = lp(noise(N), 1400) * (0.6 + .4 * np.sin(t_ax * 1.1)); bus["fx"] += bus_river * .10 * np.clip((t_ax - (e["y49"] - .2)) / .6, 0, 1) * np.clip((e["crossed"] + 1.6 - t_ax) / .6, 0, 1)
put("sub", boom(3.2, 1.0, 50), e["crossed"] + .05); put("fx", timp(60, 2, 1.0), e["crossed"] + .05); put("fx", crash(2.4, .7), e["crossed"] + .07)
put("music", pad([midi(m) for m in (38, 45, 50, 53)], e["dictator"] - e["crossed"], .9, a=.3, r=.5, bright=1.5), e["crossed"] + .05)
for k, a in enumerate(np.arange(e["crossed"] + .4, e["civil"] + .2, .25)): put("sub", timp(62, .6, .5 if k % 2 == 0 else .3), a); put("fx", snare(.2, .5), a + .125)
put("fx", crash(2.4, .8), e["civil"]); put("sub", boom(2.2, .9, 50), e["civil"])
# dictator for life: triumphant, then the fanfare is cut
put("music", brass(midi(50), 1.4, 1.0), e["dictator"]); put("music", brass(midi(57), 1.4, 1.0), e["dictator"]); put("music", brass(midi(62), 1.4, .9), e["dictator"] + .05)
put("music", brass(midi(54), 1.6, 1.0, a=.1), e["life"] - .1); put("music", brass(midi(57), 1.6, 1.0, a=.1), e["life"] - .1); put("music", brass(midi(62), 1.6, .9, a=.1), e["life"] - .1)
put("music", pad([midi(m) for m in (36, 37, 43, 49)], e["killed"] - e["until"] + .3, 1.0, a=.5, r=.2, bright=1.8), e["until"] - .05)   # dissonant cluster
put("fx", riser(e["killed"] - e["until"] + .2, .8, 150, 2400), e["until"] - .05)
put("fx", gong(46, 8.0, .9), e["killed"] + .15); put("sub", boom(4.0, 1.0, 40), e["killed"] + .15)
heartbeat(e["march"] + .1, 3, 1.15, .6)
put("music", choir([midi(m) for m in (45, 52, 57)], e["marchEnd"] - e["march"] + 2.2, .5), e["marchEnd"] - .3)
put("fx", whoosh(1.0, .5), sb - .6)
# ---- 7 AUGUSTUS ----
ua = M["augustus"]; ub = M["height"]
put("music", pad([midi(m) for m in (38, 45, 50, 54)], ub - ua + 1.5, .9, a=1.2, r=1.4), ua + .4)
put("music", pluck(midi(74), 3.0, .5, bright=.8), e["over"] + .4); put("music", pluck(midi(69), 3.0, .45, bright=.8), e["over"] + 1.6)
put("music", brass(midi(50), 2.2, 1.0, a=.25), e["augustus"] - .35); put("music", brass(midi(57), 2.2, 1.0, a=.25), e["augustus"] - .35); put("music", brass(midi(62), 2.4, .9, a=.25), e["augustus"] - .3); put("music", brass(midi(66), 2.6, .9, a=.25), e["augustus"] - .3)
put("music", choir([midi(m) for m in (50, 57, 62, 66)], 6.0, .8), e["augustus"] - .4); put("fx", timp(65, 2.0, .9), e["augustus"] - .35); put("fx", crash(3.0, .6), e["augustus"] - .3)
for k, m in enumerate((86, 90, 93, 98)): put("music", bell(midi(m), 3.0, .26), e["emperor"] + k * .15)
# ---- 8 EMPIRE AT ITS HEIGHT: climax ----
ha = M["height"]; hb = M["legacy"]
maj = [(38, 50, 57, 62, 66), (43, 55, 59, 62, 67), (35, 47, 54, 59, 62), (45, 57, 61, 64, 69)]
ch = 1.7; k = 0
for a in np.arange(ha, hb + .1, ch): put("music", pad([midi(m) for m in maj[k % 4]], ch + 2.4, 1.05, a=.3, r=1.7, bright=1.5), a); k += 1
for kk, a in enumerate(np.arange(ha, hb, .2)):
    c = maj[int((a - ha) // ch) % 4]; put("music", pluck(midi(c[(kk % 3) + 2] + 12), 1.2, .22, bright=1.3), a)
for a in np.arange(ha, e["continents2"], .5): put("sub", timp(62, .7, .6), a)
put("music", riser(e["continents2"] - e["britain"] + .3, .8, 160, 3400), e["britain"] - .2)
put("music", brass(midi(50), 3.4, 1.0, a=.2), e["continents2"] - .2); put("music", brass(midi(57), 3.4, 1.0, a=.2), e["continents2"] - .2); put("music", brass(midi(62), 3.4, .95, a=.2), e["continents2"] - .2); put("music", brass(midi(66), 3.4, .9, a=.2), e["continents2"] - .2)
put("music", choir([midi(m) for m in (50, 57, 62, 66, 69)], 5.0, 1.0), e["continents2"] - .3)
put("fx", crash(3.6, .95), e["continents2"]); put("sub", boom(3.6, 1.0, 48), e["continents2"]); put("fx", timp(55, 2.0, 1.0), e["continents2"])
put("fx", whoosh(1.2, .6), ha - .6)
# ---- 9 LEGACY: reflective ----
ga = M["legacy"]; gb = M["ending"]
put("music", pad([midi(m) for m in (38, 45, 50, 54, 57)], gb - ga + 2.0, .8, a=1.6, r=2.0), ga - .2)
mot = [74, 69, 71, 66, 69, 62]; ts = [ga + .3, ga + 1.7, ga + 3.3, ga + 5.0, ga + 6.8, ga + 8.5]
for a, m in zip(ts, mot): put("music", pluck(midi(m), 3.4, .5, bright=.8), a)
for a, m in ((e["latin"], 86), (e["italian"], 90), (e["french"], 93), (e["spanish"], 98), (e["law"], 81), (e["calendar"], 90)): put("music", bell(midi(m), 3.6, .3), a)
for k in range(4): put("fx", bell(midi(93 + 2 * k), 2.4, .12), e["echo"] + k * .55)   # the echo
# ---- 10 ENDING ----
ea = M["ending"]
put("music", pad([midi(m) for m in (38, 45, 50, 54, 62)], TOTAL - ea, .85, a=1.4, r=3.0), ea - .3)
put("music", bell(midi(74), 5.0, .4), e["echo"] - .1); put("music", bell(midi(81), 5.5, .32), e["did"]); put("music", bell(midi(86), 6.0, .24), e["didEnd"] if "didEnd" in e else e["did"] + .6) if False else None
put("music", bell(midi(86), 6.0, .24), e["did"] + .6); put("music", bell(midi(93), 6.0, .18), e["did"] + 1.6)
put("fx", whoosh(1.2, .5), ea - .6)

# ---------- voice (tempo-lifted, spliced with dramatic pauses) ----------
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "public/ep02rome/voice.mp3", "-ac", "1", "-ar", str(SR), "-af", "atempo=%.3f,%s" % (SPEED, "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"), "/tmp/ep02_voice.wav"], check=True)
with wave.open("/tmp/ep02_voice.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
voice = np.zeros(N, np.float32)
bounds = [0.0] + [c for c, _ in CUTS_S] + [len(v) / SR]
for i in range(len(bounds) - 1):
    a, b = bounds[i], bounds[i + 1]; seg = v[int(a * SR):int(b * SR)]
    st = int(tf((a + 1e-6) * SPEED) * SR); voice[st:st + len(seg)] += seg[:max(0, N - st)] if st < N else 0
voice = voice / (np.abs(voice).max() + 1e-9) * 0.9
with wave.open("public/tease/ep2_next.wav") as _w: _tz = np.frombuffer(_w.readframes(_w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
_tz = _tz / (np.abs(_tz).max() + 1e-9) * 0.85; _s0 = int((voice_end + .35) * SR); voice[_s0:_s0 + len(_tz)] += _tz[:max(0, N - _s0)]
np.save("/tmp/ep02_voice_final.npy", voice)

# ---------- reverb + mix ----------
def reverb(x, secs, decay, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
import sys; sys.path.insert(0, os.path.join(ROOT, "tools")); from score import make_score
bus["music"] = make_score(TOTAL, SR, 2, "bright", hook=True, end_t=voice_end + .3); bus["sub"] = np.zeros(N)
music = bus["music"] / (np.abs(bus["music"]).max() + 1e-9)
mL = music * .55 + reverb(music, 3.4, 1.6, seed=1) * .5; mR = music * .55 + reverb(music, 3.4, 1.6, seed=2) * .5
fx = lp(bus["fx"], 6500, 2); fx = fx / (np.abs(fx).max() + 1e-9); sub = bus["sub"]; sub = sub / (np.abs(sub).max() + 1e-9)
env = smooth_env(voice, .18); duck = 1 - .55 * np.clip(env / .05, 0, 1); duck_fx = 1 - .55 * np.clip(env / .05, 0, 1)
vL = voice + reverb(voice, .9, 6.0, seed=3) * .06; vR = voice + reverb(voice, .9, 6.0, seed=4) * .06
mixL = vL + mL * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck; mixR = vR + mR * .30 * duck + fx * .20 * duck_fx + sub * .36 * duck
st = np.stack([mixL, mixR], 1); fade = np.clip(t_ax / .05, 0, 1) * np.clip((TOTAL - t_ax) / 1.6, 0, 1); st *= fade[:, None]; st /= max(1.0, np.abs(st).max() / 0.7)
os.makedirs("public/ep02rome", exist_ok=True)
with wave.open("public/ep02rome/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
sp_ = env > .03
vr = np.sqrt(np.mean(vL[sp_] ** 2)); br = np.sqrt(np.mean((mL[sp_] * .5 * duck[sp_] + fx[sp_] * .3 * duck_fx[sp_] + sub[sp_] * .36 * duck[sp_]) ** 2))
print("voice/bed RMS ratio during speech: %.1f dB | peak %.2f | audio ok" % (20 * np.log10(vr / br), np.abs(st).max()))
