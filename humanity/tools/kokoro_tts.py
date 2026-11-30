"""Free, local, high-quality TTS for HUMANITY narration: Kokoro-82M (open weights), voice am_liam.
Runs in the separate venv /opt/kokoro-venv (Python 3.11; the main repo tooling runs on a newer Python
that Kokoro's dependencies don't yet support). Import this module only from that venv's interpreter.

Produces the exact same shape of data the ElevenLabs pipeline used to produce (a list of
{"w": "<word, with trailing punctuation>", "s": <start seconds>, "e": <end seconds>}), so every
existing tools/epNN/build.py can read Kokoro's output as a drop-in replacement for its old
words_raw.json / voice.mp3, unchanged.
"""
import os
import re
import sys

os.environ.setdefault("HF_HOME", "/opt/kokoro-cache")
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

import numpy as np
from kokoro import KPipeline

VOICE = "am_liam"
SR = 24000
_PUNCT = re.compile(r"^[.,!?;:…\"'’”)\]]+$")
_pipe = None


def _pipeline():
    global _pipe
    if _pipe is None:
        _pipe = KPipeline(lang_code="a")
    return _pipe


def synthesize(text: str, voice: str = VOICE, speed: float = 1.0):
    """Returns (audio: float32 numpy array at 24 kHz, words: list[{w,s,e}])."""
    pipe = _pipeline()
    audio_parts = []
    words = []
    offset = 0.0
    for result in pipe(text, voice=voice, speed=speed):
        a = result.audio
        a = a.numpy() if hasattr(a, "numpy") else np.asarray(a)
        if result.tokens:
            for t in result.tokens:
                if t.start_ts is None or t.end_ts is None:
                    continue
                s, e = offset + t.start_ts, offset + t.end_ts
                if _PUNCT.match(t.text) and words:
                    words[-1]["w"] += t.text
                    words[-1]["e"] = round(e, 4)
                elif t.text.strip():
                    words.append({"w": t.text, "s": round(s, 4), "e": round(e, 4)})
        audio_parts.append(a)
        offset += len(a) / SR
    audio = np.concatenate(audio_parts) if audio_parts else np.zeros(0, np.float32)
    return audio, words


def synthesize_to_wav(text: str, out_path: str, voice: str = VOICE, speed: float = 1.0):
    import wave
    audio, words = synthesize(text, voice, speed)
    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    return words


if __name__ == "__main__":
    # CLI: python3 kokoro_tts.py "<text>" out.wav [voice] [speed]  -> writes out.wav and out.words.json
    import json
    text = sys.argv[1]
    out = sys.argv[2]
    voice = sys.argv[3] if len(sys.argv) > 3 else VOICE
    speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    words = synthesize_to_wav(text, out, voice, speed)
    json.dump(words, open(os.path.splitext(out)[0] + ".words.json", "w"), indent=1)
    print(f"wrote {out} ({len(words)} words, {words[-1]['e'] if words else 0:.2f}s)")
