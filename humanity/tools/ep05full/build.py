"""HUMANITY - VOYAGER: THE FULL STORY (long cut).  Run: python3 tools/ep05full/build.py
Chapters: new cold open | Episode 3 (Part 1) | Episode 4 (Part 2) | new payoff + Pale Blue Dot + ending.
Writes src/ep05full/layout.json and public/ep05full/audio.wav (voice, score and SFX all aligned to the layout)."""
import json, os, subprocess, sys, wave
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT); sys.path.insert(0, os.path.join(ROOT, "tools"))
from score import make_score
SR = 44100; SPEED = 1.07; OV = 0.35
CH = "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"
T3 = json.load(open("src/ep03voyager/timing.json")); T4 = json.load(open("src/ep04voyager2/timing.json"))
B3 = json.load(open("src/ep03voyager/beats.json")); B4 = json.load(open("src/ep04voyager2/beats.json"))
norm = lambda w: "".join(c for c in w.lower() if c.isalnum() or c == "-")

# ---------- chapter windows (local time of each source episode) ----------
ids3 = [b["id"] for b in B3 if b["id"] != "hook"]
first3 = [w for w in T3["words"] if w["beat"] == "cliff" and w["w"].startswith("first")][0]
ws3 = T3["beats"]["distance"]["a"] - 0.35; we3 = first3["e"] + 0.45
whose = [w for w in T4["words"] if w["beat"] == "cliff" and w["w"].startswith("Whose")][0]
ws4 = 0.0; we4 = whose["e"] + 0.45
ids4 = [b["id"] for b in B4]

# ---------- new voice segments ----------
def load_words(name):
    return [(w["text"], w["start"], w["end"]) for w in json.load(open(f"public/ep05full/{name}.words.json"))["words"] if w.get("type", "word") == "word"]
def voice_of(name):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"public/ep05full/{name}.mp3", "-ac", "1", "-ar", str(SR), "-af", f"atempo={SPEED},{CH}", f"/tmp/ep05_{name}.wav"], check=True)
    with wave.open(f"/tmp/ep05_{name}.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return v / (np.abs(v).max() + 1e-9) * 0.9
segs = {}
for name in ("hook", "reveal", "dot", "end"):
    v = voice_of(name); segs[name] = {"voice": v, "words": load_words(name), "len": len(v) / SR + (1.0 if name != "end" else 2.2)}

def read_wav(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, 2) / 32768
a3 = read_wav("public/ep03voyager/audio.wav"); a4 = read_wav("public/ep04voyager2/audio.wav")

# ---------- layout ----------
L3 = we3 - ws3; L4 = we4 - ws4
T_h = 0.0; T_3 = segs["hook"]["len"] - OV; T_4 = T_3 + L3 - OV; T_r = T_4 + L4 - OV
T_d = T_r + segs["reveal"]["len"] - OV; T_e = T_d + segs["dot"]["len"] - OV; TOTAL = T_e + segs["end"]["len"]
TOTAL = float(int(np.ceil(TOTAL * 30)) / 30)
off3 = T_3 - ws3; off4 = T_4 - ws4
def sw(name, T, items):   # absolute words of a new segment (with number merging + keywords)
    ws = [{"w": t, "s": T + s / SPEED, "e": T + e / SPEED} for t, s, e in items]
    out = []; i = 0
    while i < len(ws):
        w = ws[i]
        if norm(w["w"]) == "twenty-six": w["w"] = "26"
        if norm(w["w"]) == "nineteen" and i + 1 < len(ws) and norm(ws[i + 1]["w"]) == "ninety":
            w = {"w": "1990" + ("," if ws[i + 1]["w"].endswith(",") else ""), "s": w["s"], "e": ws[i + 1]["e"]}; i += 1
        out.append(w); i += 1
    return out
KEY = {"hook": ["26", "stopped", "nothing", "golden", "record", "thoughts", "voyager"], "reveal": ["druyan's", "love", "hour", "minute", "now"], "dot": ["1990", "pixel", "pale", "blue", "dot", "forever"], "end": ["dot", "billion", "play", "humanity", "years"]}
words = []
def add_new(name, T):
    for w in sw(name, T, segs[name]["words"]): words.append({**w, "beat": "n_" + name, "key": norm(w["w"]) in KEY[name]})
def add_src(T, off, ids, lo, hi, kwsrc):
    kw = {b["id"]: {norm(k) for k in b["kw"]} for b in kwsrc}
    for w in T["words"]:
        if w["beat"] in ids and w["s"] >= lo and w["e"] <= hi: words.append({"w": w["w"], "s": w["s"] + off, "e": w["e"] + off, "beat": w["beat"], "key": norm(w["w"]) in kw[w["beat"]]})
add_new("hook", T_h)
add_src(T3, off3, ids3, ws3, we3, B3)
add_src(T4, off4, ids4, ws4, we4, B4)
add_new("reveal", T_r); add_new("dot", T_d); add_new("end", T_e)
def mark(seg, T, text, nth=0):
    m = [w for w in segs[seg]["words"] if norm(w[0]) == norm(text)]; return round(T + m[nth][1] / SPEED, 3)
marks = {
  "nothing": mark("hook", T_h, "Nothing."), "record": mark("hook", T_h, "record."), "voices": mark("hook", T_h, "voices."), "music": mark("hook", T_h, "music."), "thoughts": mark("hook", T_h, "thoughts."),
  "hour": mark("reveal", T_r, "hour,"), "minute": mark("reveal", T_r, "minute."), "out": mark("reveal", T_r, "out"),
  "pixel": mark("dot", T_d, "pixel."), "dot": mark("dot", T_d, "dot."), "off": mark("dot", T_d, "off,"),
  "built": mark("end", T_e, "built"), "follow": mark("end", T_e, "Follow"), "play": mark("end", T_e, "play."),
}
items = [{"id": "hook", "src": "new", "a": 0.0, "b": round(T_3 + 0.05 + (T3["beats"]["distance"]["a"] - ws3), 3), "tr": "cut", "off": 0}]
for k, bid in enumerate(ids3):
    b = T3["beats"][bid]; tr = next(x["tr"] for x in B3 if x["id"] == bid)
    items.append({"id": bid, "src": "e3", "a": round(b["a"] + off3, 3), "b": round((we3 if bid == "cliff" else b["b"]) + off3, 3), "tr": tr, "off": round(off3, 3)})
for k, bid in enumerate(ids4):
    b = T4["beats"][bid]; tr = "dip" if k == 0 else next(x["tr"] for x in B4 if x["id"] == bid)
    items.append({"id": bid, "src": "e4", "a": round(b["a"] + off4, 3), "b": round((we4 if bid == "cliff" else b["b"]) + off4, 3), "tr": tr, "off": round(off4, 3)})
items += [{"id": "reveal", "src": "new", "a": round(T_r + 0.05, 3), "b": round(T_d + 0.05, 3), "tr": "flash", "off": 0},
          {"id": "dot", "src": "new", "a": round(T_d + 0.05, 3), "b": round(T_e + 0.05, 3), "tr": "iris", "off": 0},
          {"id": "end", "src": "new", "a": round(T_e + 0.05, 3), "b": TOTAL, "tr": "dip", "off": 0}]
# chapter 2's last (cliff) beat ends where the reveal begins
for it in items:
    if it["src"] == "e4" and it["id"] == "cliff": it["b"] = round(T_r + 0.05, 3)
voiceEnd = words[-1]["e"]
os.makedirs("src/ep05full", exist_ok=True)
json.dump({"total": TOTAL, "voiceEnd": voiceEnd, "items": items, "words": words, "marks": marks}, open("src/ep05full/layout.json", "w"), indent=1)
print("TOTAL %.2f s (%d frames) | voice ends %.2f | chapters: hook 0, e3 %.1f, e4 %.1f, reveal %.1f, dot %.1f, end %.1f" % (TOTAL, round(TOTAL * 30), voiceEnd, T_3, T_4, T_r, T_d, T_e))

# ---------- audio ----------
N = int(TOTAL * SR); mix = np.zeros((N, 2), np.float32)
def lp(x, fc, order=2):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n)
def reverb(x, secs, decay, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
def smooth_env(x, win): k = max(1, int(win * SR)); return np.convolve(np.abs(x), np.ones(k) / k, "same")
def tense(L, t_dead, t_gold):
    n = int(L * SR); x = np.arange(n) / SR; out = np.zeros(n)
    for k in range(int(t_gold)):       # slow low heartbeat, growing
        t0 = 0.5 + k * 1.0; i = int(t0 * SR); m = int(0.4 * SR); tt = np.arange(m) / SR
        if i + m < n: out[i:i + m] += np.sin(2 * np.pi * (50 + 18 * np.exp(-tt * 12)) * tt) * np.exp(-tt * 9) * (0.10 + 0.30 * min(1, t0 / t_gold))
    for f in (146.8, 174.6, 220.0, 293.7):   # Dm swell, no noise
        ph = np.random.default_rng(int(f)).uniform(0, 6.28); sw_ = np.clip(x / t_gold, 0, 1) ** 1.6
        out += (np.sin(2 * np.pi * f * x + ph) + .4 * np.sin(2 * np.pi * 2 * f * x)) * sw_ * 0.09 * np.clip((t_gold + 0.2 - x) / 0.3, 0, 1)
    ch = np.clip((x - t_dead) / max(0.1, t_gold - t_dead), 0, 1)     # rising shimmer into the reveal
    out += np.sin(2 * np.pi * np.cumsum(500 + 1200 * ch ** 2) / SR) * ch ** 2 * 0.05
    return out
def chunk_new(name, T, score, wscale=0.30):
    s = segs[name]; Ls = int(s["len"] * SR); v = np.zeros(Ls, np.float32); v[:min(Ls, len(s["voice"]))] = s["voice"][:Ls]
    sc = score[:Ls]; sc = np.pad(sc, (0, max(0, Ls - len(sc))))
    env = smooth_env(v, .18); duck = 1 - .55 * np.clip(env / .05, 0, 1)
    m = sc / (np.abs(sc).max() + 1e-9)
    mL = m * .55 + reverb(m, 3.4, 1.6, 1) * .5; mR = m * .55 + reverb(m, 3.4, 1.6, 2) * .5
    vL = v + reverb(v, .9, 6.0, 3) * .06; vR = v + reverb(v, .9, 6.0, 4) * .06
    st = np.stack([vL + mL * wscale * duck, vR + mR * wscale * duck], 1); st /= max(1.0, np.abs(st).max() / 0.7); return st
def place(chunk, T, fin=OV, fout=OV):
    i = int(T * SR); c = chunk.copy(); nf = int(fin * SR); no = int(fout * SR)
    if nf: c[:nf] *= np.linspace(0, 1, nf)[:, None]
    if no: c[-no:] *= np.linspace(1, 0, no)[:, None]
    j = min(N, i + len(c)); mix[i:j] += c[:j - i]
# hook: tense bed, then the warm score takes over on "record"
tg = marks["record"] - T_h; td = marks["nothing"] - T_h; Lh = int(segs["hook"]["len"] * SR)
sc_h = tense(segs["hook"]["len"], td, tg); warm = make_score(segs["hook"]["len"] - tg + 3, SR, 11, "bright", hook=True); i0 = int(tg * SR); sc_h[i0:i0 + len(warm)] += warm[:len(sc_h) - i0] * 1.3
place(chunk_new("hook", T_h, sc_h, 0.45), T_h, fin=0.02)
place(a3[int(ws3 * SR):int(we3 * SR)], T_3, fin=OV)
place(a4[int(ws4 * SR):int(we4 * SR)], T_4, fin=OV)
place(chunk_new("reveal", T_r, make_score(segs["reveal"]["len"], SR, 21, "gentle", hook=False)), T_r)
place(chunk_new("dot", T_d, make_score(segs["dot"]["len"], SR, 31, "gentle", hook=False)), T_d)
place(chunk_new("end", T_e, make_score(segs["end"]["len"], SR, 41, "bright", hook=False, end_t=marks["play"] - T_e), 0.34), T_e, fout=1.8)
mix *= np.clip((TOTAL - np.arange(N) / SR) / 1.2, 0, 1)[:, None]
mix /= max(1.0, np.abs(mix).max() / 0.7)
os.makedirs("public/ep05full", exist_ok=True)
with wave.open("public/ep05full/audio.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("audio ok, peak %.2f" % np.abs(mix).max())
