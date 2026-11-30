"""2-minute cuts of Episode 1 and Episode 2: original scenes + new inserted chapters (new voice, new scenes).
Run: python3 tools/long/build.py   -> src/long/layout{1,2}.json, public/long/ep{1,2}.wav"""
import json, os, subprocess, sys, wave
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT); sys.path.insert(0, os.path.join(ROOT, "tools"))
from score import make_score
SR = 44100; XF = 0.22; LEAD = 0.25; TAIL = 0.75
CH = "highpass=f=75,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2,equalizer=f=9500:t=h:w=2000:g=-1.5,acompressor=threshold=0.08:ratio=3:attack=8:release=180:makeup=2"
norm = lambda w: "".join(c for c in w.lower() if c.isalnum() or c == "-")
MERGE = [(["forty-five", "thousand"], "45,000"), (["forty-five", "hundred"], "4,500"), (["eighteen", "oh", "four"], "1804"), (["nineteen", "oh", "three"], "1903"), (["four", "fifty", "bc"], "450 BC"), (["a", "hundred", "thousand"], "100,000"), (["sixty-six"], "66"), (["twelve"], "12"), (["nineteen", "eighty"], "1980"), (["forty-five", "thousand"], "45,000")]
def merged(ws):
    out = []; i = 0
    while i < len(ws):
        for pat, rep in MERGE:
            if i + len(pat) <= len(ws) and [norm(x["w"]) for x in ws[i:i + len(pat)]] == pat:
                last = ws[i + len(pat) - 1]["w"]; tail = last[len(last.rstrip(".,?!…")):]
                out.append({"w": rep + tail, "s": ws[i]["s"], "e": ws[i + len(pat) - 1]["e"]}); i += len(pat); break
        else: out.append(ws[i]); i += 1
    return out
CFG = {
 1: dict(tl="src/ep01hq/timeline.json", audio="public/ep01hq/audio.wav", out="ep1", speed=1.04, mood="gentle", title_at=54.6, next_off=55.9,
   scenes=lambda M, EV, T: [("open", 0.0), ("farm", M["farm"]), ("city", M["city"]), ("press", M["press"]), ("lights", M["lights"]), ("climax", M["climax"]), ("final", M["final"])],
   inserts=[("dark.", "e1A", "cave", {"least": "least", "oldest": "oldest", "painted": "painted"}, {"type": "iris", "x": 540, "y": 860}),
            ("followed.", "e1B", "pyramid", {"pyramid": "Pyramid", "taller": "taller."}, {"type": "wipe", "dir": 1}),
            ("Europe.", "e1C", "steam", {"steam": "steam,", "billion": "billion"}, {"type": "iris", "x": 540, "y": 700}),
            ("spread.", "e1D", "flight", {"flew": "flew", "Moon": "Moon.", "phone": "phone"}, {"type": "wipe", "dir": -1})],
   keys={"e1A": ["45,000", "oldest", "animal", "painting"], "e1B": ["4,500", "pyramid", "taller."], "e1C": ["steam,", "1804", "billion"], "e1D": ["1903", "12", "moon.", "phone", "powerful"], "e1E": ["1980", "smallpox", "eradicated.", "gone."]}),
 2: dict(tl="src/ep02rome/timeline.json", audio="public/ep02rome/audio.wav", out="ep2", speed=1.07, mood="bright", title_at=None, next_off=0.9,
   scenes=lambda M, EV, T: [("hook", 0.0), ("trad", M["trad"]), ("repub", M["repub"]), ("legions", M["legions"]), ("hannibal", M["carthage"]), ("battle", EV["crushed"] - 0.2), ("refuse", EV["refused"] - 0.15), ("carthage", EV["y146"] - 0.2), ("gaul", M["caesar"] + 0.3), ("rubicon", EV["y49"] - 0.3), ("civil", EV["civil"] - 0.1), ("ides", EV["until"] - 0.2), ("augustus", M["augustus"]), ("height", M["height"]), ("legacy", M["legacy"]), ("ending", M["ending"])],
   inserts=[("Republic.", "e2A", "tables", {"Tables": "Tables", "read": "read.", "BC": "BC,"}, {"type": "dark"}),
            ("destroyed.", "e2B", "aqueduct", {"aqueduct": "aqueduct,", "roads": "roads", "BC": "BC,"}, {"type": "wipe", "dir": 1}),
            ("emperor.", "e2C", "pax", {"Pax": "Pax", "Colosseum": "Colosseum"}, {"type": "iris", "x": 540, "y": 900})],
   keys={"e2A": ["priests", "450 BC", "twelve", "bronze,", "tables"], "e2B": ["312", "aqueduct,", "100,000", "kilometers,", "empire."], "e2C": ["pax", "romana,", "colosseum", "80"]}),
}
def tts_voice(seg, speed):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"public/long/{seg}.mp3", "-ac", "1", "-ar", str(SR), "-af", f"atempo={speed},{CH}", f"/tmp/long_{seg}.wav"], check=True)
    with wave.open(f"/tmp/long_{seg}.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return v / (np.abs(v).max() + 1e-9) * 0.9
def lp(x, fc, order=2):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** (2 * order)), n)
def reverb(x, secs, decay, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR); ir = r.normal(0, 1, n) * np.exp(-np.arange(n) / SR * decay); ir[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR)); ir = lp(ir, 6000)
    L = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[:len(x)] / np.sqrt(np.sum(ir ** 2))
def env_of(x, win=.18): k = max(1, int(win * SR)); return np.convolve(np.abs(x), np.ones(k) / k, "same")
def chunk_audio(v, L, seed, mood):
    n = int(L * SR); vv = np.zeros(n, np.float32); i0 = int(LEAD * SR); vv[i0:i0 + len(v)] = v[:n - i0]
    sc = make_score(L, SR, seed, mood, hook=False); sc = sc / (np.abs(sc).max() + 1e-9); duck = 1 - .55 * np.clip(env_of(vv) / .05, 0, 1)
    mL = sc * .55 + reverb(sc, 3.4, 1.6, 1) * .5; mR = sc * .55 + reverb(sc, 3.4, 1.6, 2) * .5
    st = np.stack([vv + reverb(vv, .9, 6.0, 3) * .06 + mL * .30 * duck, vv + reverb(vv, .9, 6.0, 4) * .06 + mR * .30 * duck], 1); return st / max(1.0, np.abs(st).max() / 0.7)
def read_wav(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, 2) / 32768

for ep, c in CFG.items():
    TL = json.load(open(c["tl"])); M, EV, TOT = TL["marks"], TL["ev"], TL["total"]; ow = TL["words"]
    scenes = c["scenes"](M, EV, TL); sc_a = {sid: a for sid, a in scenes}
    # inserts: gap time after the given word, new voice length
    ins = []
    for after, seg, scene, marks, tr in c["inserts"]:
        idx = max(i for i, w in enumerate(ow) if norm(w["w"]) == norm(after) and w["s"] < 80 and (ep == 2 or True)) if False else [i for i, w in enumerate(ow) if norm(w["w"]) == norm(after)][0]
        G = (ow[idx]["e"] + ow[idx + 1]["s"]) / 2
        v = tts_voice(seg, c["speed"]); L = LEAD + len(v) / SR + TAIL
        words = json.load(open(f"public/long/{seg}.words.json"))["words"]
        ins.append(dict(G=G, seg=seg, scene=scene, marks=marks, tr=tr, v=v, L=L, words=[{"w": w["text"], "s": w["start"] / c["speed"], "e": w["end"] / c["speed"]} for w in words if w.get("type", "word") == "word"], raw=words))
    cum = 0.0
    for k, x in enumerate(ins): x["start"] = x["G"] + cum; cum += x["L"]; x["cum_after"] = cum
    tail = cum
    # orig scenes shifts
    orig = {}
    order = [sid for sid, _ in scenes]
    for i, (sid, a) in enumerate(scenes):
        sh = sum(x["L"] for x in ins if a >= x["G"]); orig[sid] = {"shift": round(sh, 3)}
    for x in ins:       # the orig scene on screen at the gap must hold until the new scene has taken over
        prev = [sid for sid, a in scenes if a < x["G"]][-1]; b_orig = next((a for sid, a in scenes if a > sc_a[prev]), TOT) if True else 0
        nxt = [a for sid, a in scenes if a > sc_a[prev]]; b_orig = nxt[0] if nxt else TOT
        end = max(b_orig, x["G"] + 0.7) + orig[prev]["shift"]
        if orig[prev].get("end") is None or end > orig[prev]["end"]: orig[prev]["end"] = round(end, 3)
    # words
    words = []
    scene_of = lambda t: [sid for sid, a in scenes if a <= t][-1]
    owm = merged([dict(w) for w in ow])
    for w in owm:
        sh = sum(x["L"] for x in ins if w["s"] >= x["G"]); words.append({"w": w["w"], "s": round(w["s"] + sh, 3), "e": round(w["e"] + sh, 3), "beat": scene_of(w["s"]), "key": bool(w.get("key"))})
    news = []
    for x in ins:
        T0 = x["start"]; nw = merged([dict(w) for w in x["words"]])
        for w in nw: words.append({"w": w["w"], "s": round(T0 + LEAD + w["s"], 3), "e": round(T0 + LEAD + w["e"], 3), "beat": "n_" + x["seg"], "key": norm(w["w"]) in [norm(k) for k in c["keys"][x["seg"]]]})
        mk = {}
        for name, text in x["marks"].items():
            m = [w for w in x["words"] if norm(w["w"]) == norm(text)]; mk[name] = round(T0 + LEAD + m[0]["s"], 3)
        news.append({"id": x["scene"], "a": round(T0 + 0.3, 3), "b": round(T0 + x["L"] + 0.5, 3), "tr": x["tr"], "m": mk})
    words.sort(key=lambda w: w["s"])
    total = TOT + tail
    total = float(int(np.ceil(total * 30)) / 30)
    title_at = c["title_at"] if c["title_at"] is not None else EV["voiceEnd"] + 0.55
    layout = {"total": total, "audio": f"long/{c['out']}.wav", "words": words, "news": news, "orig": orig, "tailShift": round(tail, 3), "titleAt": title_at, "nextAt": round((c["next_off"] if ep == 1 else EV["voiceEnd"] + c["next_off"]) + tail, 3)}
    json.dump(layout, open(f"src/long/layout{ep}.json", "w"), indent=1)
    # audio
    N = int(total * SR); mix = np.zeros((N, 2), np.float32)
    def place(chunk, T, fin, fout):
        i = int(round(T * SR)); cc = chunk.copy()
        if i < 0: cc = cc[-i:]; i = 0
        nf = int(fin * SR); no = int(fout * SR)
        if nf: cc[:nf] *= np.linspace(0, 1, nf)[:, None]
        if no: cc[-no:] *= np.linspace(1, 0, no)[:, None]
        j = min(N, i + len(cc)); mix[i:j] += cc[:j - i]
    A = read_wav(c["audio"]); cuts = [0.0] + [x["G"] for x in ins] + [TOT]
    for j in range(len(cuts) - 1):
        lo, hi = cuts[j], cuts[j + 1]
        if hi - lo < 1e-3: continue
        sh = ins[j - 1]["cum_after"] if j > 0 else 0.0
        lo_x = max(0.0, lo - (XF if j > 0 else 0)); hi_x = min(TOT, hi + (XF if j < len(cuts) - 2 else 0))
        seg_a = A[int(lo_x * SR):int(hi_x * SR)]
        place(seg_a, lo_x + sh, XF if j > 0 else 0, XF if j < len(cuts) - 2 else 0)
    for k, x in enumerate(ins):
        place(chunk_audio(x["v"], x["L"], 100 + ep * 10 + k, c["mood"]), x["start"], XF, XF)
    mix *= np.clip((total - np.arange(N) / SR) / 0.9, 0, 1)[:, None]; mix /= max(1.0, np.abs(mix).max() / 0.7)
    os.makedirs("public/long", exist_ok=True)
    with wave.open(f"public/long/{c['out']}.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print(f"EP{ep}: total {total:.2f}s ({round(total*30)} frames), +{tail:.1f}s inserted; peak {np.abs(mix).max():.2f}")
