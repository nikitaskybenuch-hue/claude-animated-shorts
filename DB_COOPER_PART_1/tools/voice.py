"""vo_script.txt ("N|text" per scene) -> voice/scenes/sNN.wav (Piper, CC0 voice) + voice/words.json (word timings).
Env: PROJECT_ROOT (default: parent of tools/), PIPER_MODEL, LENGTH_SCALE (default 0.70 = brisk narrator)."""
import json, os, re, subprocess, sys, wave
import numpy as np
R = os.environ.get('PROJECT_ROOT', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
V = f'{R}/voice'; os.makedirs(f'{V}/scenes', exist_ok=True)
MODEL = os.environ.get('PIPER_MODEL', os.path.expanduser('~/.cache/piper/ru_RU-denis-medium.onnx'))
LS = os.environ.get('LENGTH_SCALE', '0.70')
subs = json.load(open(f'{R}/tts_subs.json', encoding='utf8')) if os.path.exists(f'{R}/tts_subs.json') else []
def tts_text(t):
    for a, b in subs: t = t.replace(a, b)
    return t
def norm(w): return re.sub(r'[^\wё]', '', w.lower())
out = {}
for line in open(f'{V}/vo_script.txt', encoding='utf8').read().splitlines():
    if not line.strip(): continue
    n, text = line.split('|', 1); n = int(n); wav = f'{V}/scenes/s{n:02d}.wav'
    subprocess.run([sys.executable, '-m', 'piper', '-m', MODEL, '-f', wav, '--length-scale', LS, '--sentence-silence', '0.10'], input=tts_text(text).encode(), capture_output=True, check=True)
    with wave.open(wav) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(float)
    fr = int(sr * 0.01); e = np.sqrt(np.mean(a[:len(a) // fr * fr].reshape(-1, fr) ** 2, 1))
    sp = e > max(e.max() * 0.012, 8); first = int(np.argmax(sp)); last = len(sp) - int(np.argmax(sp[::-1]))
    runs = []; i = first
    while i < last:
        if not sp[i]:
            j = i
            while j < last and not sp[j]: j += 1
            if j - i >= 6: runs.append((i, j))
            i = j
        else: i += 1
    sents = re.split(r'(?<=[.!?])\s+', text.strip()); S = len(sents); cuts = []
    if S > 1:
        big = sorted(sorted(runs, key=lambda r: r[1] - r[0], reverse=True)[:S - 1]); cuts = big if len(big) == S - 1 else []
    spans = []; s0 = first * 0.01
    for c in cuts: spans.append((s0, c[0] * 0.01)); s0 = c[1] * 0.01
    spans.append((s0, last * 0.01))
    if len(spans) != S: spans = [(first * 0.01, last * 0.01)]; sents = [text]
    words = []
    for (a0, a1), s in zip(spans, sents):
        ws = s.split(); wt = [len(norm(x)) + 1.2 + (2.2 if x[-1] in ',:—-' else 0) for x in ws]; tot = sum(wt); c = a0
        for x, k in zip(ws, wt):
            d = (a1 - a0) * k / tot; words.append({'w': x, 's': round(c, 3), 'e': round(c + d, 3)}); c += d
    out[n] = {'dur': round(len(a) / sr, 3), 'words': words}
    print(f'scene {n}: {len(a)/sr:.2f}s, {len(words)} words')
json.dump(out, open(f'{V}/words.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('total voice', round(sum(v['dur'] for v in out.values()), 1), 's')
