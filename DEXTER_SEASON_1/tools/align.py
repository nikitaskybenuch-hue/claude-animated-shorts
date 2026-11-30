"""Word timings from audio only: find sentence gaps by silence, split words by length inside each sentence."""
import json, re, wave, numpy as np
V = '/home/user/claude-animated-shorts/DEXTER_SEASON_1/voice'
def norm(w): return re.sub(r'[^\wё]', '', w.lower())
out = {}
for l in open(V + '/vo_script.txt', encoding='utf8').read().splitlines():
    n, text = l.split('|', 1); n = int(n)
    with wave.open(f'{V}/scenes/s{n:02d}.wav') as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(float)
    fr = int(sr * 0.01); e = np.sqrt(np.mean(a[:len(a) // fr * fr].reshape(-1, fr) ** 2, 1))
    thr = max(e.max() * 0.012, 8); sp = e > thr
    first = int(np.argmax(sp)); last = len(sp) - int(np.argmax(sp[::-1]))
    runs = []; i = first
    while i < last:
        if not sp[i]:
            j = i
            while j < last and not sp[j]: j += 1
            if j - i >= 6: runs.append((i, j))
            i = j
        else: i += 1
    sents = re.split(r'(?<=[.!?])\s+', text.strip()); S = len(sents)
    # sentence-ending words list
    cuts = []
    if S > 1:
        big = sorted(sorted(runs, key=lambda r: r[1] - r[0], reverse=True)[:S - 1])
        cuts = big if len(big) == S - 1 else []
    spans = []; s0 = first * 0.01
    for c in cuts: spans.append((s0, c[0] * 0.01)); s0 = c[1] * 0.01
    spans.append((s0, last * 0.01))
    if len(spans) != S: spans = [(first * 0.01, last * 0.01)]; sents = [text]
    words = []
    for (a0, a1), s in zip(spans, sents):
        ws = s.split(); wt = [len(norm(x)) + 1.2 + (2.2 if x[-1] in ',:—-' else 0) for x in ws]
        tot = sum(wt); c = a0
        for x, k in zip(ws, wt):
            d = (a1 - a0) * k / tot; words.append({'w': x, 's': round(c, 3), 'e': round(c + d, 3)}); c += d
    out[n] = {'dur': round(len(a) / sr, 3), 'words': words}
    print(n, S, 'cuts', len(cuts), round(first * .01, 2), round(last * .01, 2))
json.dump(out, open(V + '/words.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
