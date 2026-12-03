"""Episode 8 narration: Kokoro-82M (am_liam), one take per beat, assembled with designed pauses.
Run with the Kokoro venv:  /opt/kokoro-venv/bin/python3 tools/ep08night/voice.py [speed]
Writes public/ep08night/voice.wav (24 kHz mono) and src/ep08night/voice_words.json (per-beat word times)."""
import json, os, sys, wave
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT); sys.path.insert(0, "tools")
from kokoro_tts import synthesize, SR
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 0.8
beats = json.load(open("src/ep08night/beats.json"))
os.makedirs("public/ep08night", exist_ok=True)
cache = "/tmp/ep08_beats"; os.makedirs(cache, exist_ok=True)
out = []
for b in beats:
    import hashlib; key = f"{cache}/h{hashlib.md5(b['vo'].encode()).hexdigest()[:12]}_{SPEED}.npz"
    if os.path.exists(key) and json.load(open(key + ".json"))["vo"] == b["vo"]:
        z = np.load(key); a = z["a"]; words = json.load(open(key + ".json"))["words"]
    else:
        a, words = synthesize(b["vo"], speed=SPEED)
        np.savez(key, a=a); json.dump({"vo": b["vo"], "words": words}, open(key + ".json", "w"))
    s0 = max(0.0, words[0]["s"] - 0.06); e0 = min(len(a) / SR, words[-1]["e"] + 0.14)
    clip = a[int(s0 * SR):int(e0 * SR)]
    out.append({"id": b["id"], "dur": len(clip) / SR, "words": [{"w": w["w"], "s": round(w["s"] - s0, 3), "e": round(w["e"] - s0, 3)} for w in words]})
    np.save(f"{cache}/{b['id']}_clip.npy", clip)
    print(b["id"], round(len(clip) / SR, 2), len(words), flush=True)
json.dump({"speed": SPEED, "sr": SR, "beats": out}, open("src/ep08night/voice_words.json", "w"), indent=1, ensure_ascii=False)
print("TOTAL speech", round(sum(x["dur"] for x in out), 1))
