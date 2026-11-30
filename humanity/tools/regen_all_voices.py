"""Regenerate every HUMANITY voice track with the free, local Kokoro-82M TTS (voice am_liam),
replacing the ElevenLabs recordings. Preserves the exact script wording (word-for-word) of every
existing recording, so every downstream build.py (MERGE/PAUSES/word-index marks, subtitle KEY sets)
keeps working unchanged.

Must run under the Kokoro venv:  /opt/kokoro-venv/bin/python3 tools/regen_all_voices.py [filter]
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(ROOT)
sys.path.insert(0, "tools")
from kokoro_tts import synthesize, SR  # noqa: E402

FILTER = sys.argv[1] if len(sys.argv) > 1 else None


def to_mp3(audio, out_mp3, speed_label):
    import wave
    import numpy as np
    tmp_wav = out_mp3 + ".tmp.wav"
    pcm = (np := __import__("numpy")).clip(audio, -1, 1)
    pcm = (pcm * 32767).astype(np.int16)
    with wave.open(tmp_wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp_wav, "-ar", "44100", "-b:a", "192k", out_mp3], check=True)
    os.remove(tmp_wav)


def words_schema_a(words):   # tools/epNN/words_raw.json style: [{"w","s","e"}]
    return [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in words]


def words_schema_b(words):   # public/.../<name>.words.json style: {"words":[{"text","start","end","type"}]}
    return {"words": [{"text": w["w"], "start": w["s"], "end": w["e"], "type": "word"} for w in words]}


# ---- A: main-episode narrations driven by tools/epNN/words_raw.json ----
MAIN = {
    "ep01hq": 0.746,
    "ep02rome": 0.80,
    "ep03voyager": 0.84,
    "ep04voyager2": 0.84,
}
for ep, speed in MAIN.items():
    if FILTER and FILTER != ep:
        continue
    raw_path = f"tools/{ep}/words_raw.json"
    raw = json.load(open(raw_path))
    text = " ".join(w["w"] for w in raw)
    audio, words = synthesize(text, speed=speed)
    if len(words) != len(raw):
        raise SystemExit(f"{ep}: word count mismatch after TTS: {len(raw)} -> {len(words)}")
    mismatches = [(i, a["w"], b["w"]) for i, (a, b) in enumerate(zip(raw, words)) if a["w"] != b["w"]]
    if mismatches:
        raise SystemExit(f"{ep}: word text mismatches: {mismatches[:10]}")
    json.dump(words_schema_a(words), open(raw_path, "w"), indent=1)
    mp3 = f"public/{ep}/voice.mp3"
    to_mp3(audio, mp3, speed)
    print(f"{ep}: OK, {len(words)} words, span {words[-1]['e'] - words[0]['s']:.2f}s -> {mp3}")

# ---- B: segments driven by an existing public/<dir>/<name>.words.json (ElevenLabs schema) ----
SEGMENTS = {
    "ep05full": {"hook": 0.80, "reveal": 0.80, "dot": 0.80, "end": 0.80},
    "long": {"e1A": 0.80, "e1B": 0.80, "e1C": 0.80, "e1D": 0.80, "e2A": 0.80, "e2B": 0.80, "e2C": 0.80},
}
for d, segs in SEGMENTS.items():
    for name, speed in segs.items():
        if FILTER and FILTER != d and FILTER != name:
            continue
        wj = f"public/{d}/{name}.words.json"
        old = json.load(open(wj))["words"]
        text = " ".join(w["text"] for w in old if w.get("type", "word") == "word")
        audio, words = synthesize(text, speed=speed)
        old_words = [w["text"] for w in old if w.get("type", "word") == "word"]
        if len(words) != len(old_words):
            raise SystemExit(f"{d}/{name}: word count mismatch: {len(old_words)} -> {len(words)}")
        json.dump(words_schema_b(words), open(wj, "w"), indent=1)
        to_mp3(audio, f"public/{d}/{name}.mp3", speed)
        print(f"{d}/{name}: OK, {len(words)} words, span {words[-1]['e'] - words[0]['s']:.2f}s")

# ---- C: brand-new segment with no prior recording (the smallpox insert for Episode 1's long cut) ----
NEW_TEXT = {
    "long/e1E": "And in nineteen eighty, the World Health Organization declared smallpox eradicated. A disease that had killed people for thousands of years was gone. The first human disease ever wiped out.",
}
for key, text in NEW_TEXT.items():
    if FILTER and FILTER not in key:
        continue
    d, name = key.split("/")
    audio, words = synthesize(text, speed=0.80)
    os.makedirs(f"public/{d}", exist_ok=True)
    json.dump(words_schema_b(words), open(f"public/{d}/{name}.words.json", "w"), indent=1)
    to_mp3(audio, f"public/{d}/{name}.mp3", 0.80)
    print(f"{key}: OK (new), {len(words)} words, span {words[-1]['e'] - words[0]['s']:.2f}s")

# ---- D: the two teaser lines spliced into Episodes 1 and 2's endings ----
TEASE = {
    "tease/ep1_next": "Next: how one small city built an empire.",
    "tease/ep2_next": "Next: a machine that left Earth in nineteen seventy-seven.",
}
for key, text in TEASE.items():
    if FILTER and FILTER not in key:
        continue
    d, name = key.split("/")
    audio, words = synthesize(text, speed=0.80)
    os.makedirs(f"public/{d}", exist_ok=True)
    to_mp3(audio, f"public/{d}/{name}.mp3", 0.80)
    print(f"{key}: OK, span {words[-1]['e'] - words[0]['s']:.2f}s")
