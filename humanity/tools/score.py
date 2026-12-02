"""Shared HUMANITY score: warm, hopeful cinematic underscore (felt piano, soft strings, cello, shimmer).
make_score(total, sr, seed, mood) -> mono float array in [-1, 1].  No booms, drones, static or dissonance."""
import numpy as np

PROG = {  # chord = (bass midi, triad midi tones); each lasts 2 bars
    "bright": [(38, (62, 66, 69)), (45, (61, 64, 69)), (47, (62, 66, 71)), (43, (62, 67, 71))],      # D  A  Bm  G
    "gentle": [(43, (62, 67, 71)), (38, (62, 66, 69)), (45, (64, 69, 73)), (47, (62, 66, 71))],      # G  D  A  Bm
}
SCALE = (62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85, 86)   # D major
# extra moods for long-form films (added for Episode 6; the original two are unchanged)
PROG["wonder"] = [(38, (62, 66, 69)), (47, (62, 66, 71)), (43, (62, 67, 71)), (45, (61, 64, 69))]    # D  Bm G  A
PROG["somber"] = [(38, (62, 65, 69)), (46, (62, 65, 70)), (41, (60, 65, 69)), (48, (60, 64, 67))]    # Dm Bb F  C
PROG["mystery"] = [(45, (64, 69, 72)), (41, (65, 69, 72)), (48, (64, 67, 72)), (43, (62, 67, 71))]   # Am F  C  G
SCALES = {"somber": (62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84, 86), "mystery": (60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84)}


def make_score(total, sr, seed=7, mood="bright", bpm=76, hook=True, end_t=None):
    rng = np.random.default_rng(seed)
    n = int(total * sr)
    out = np.zeros(n)
    beat = 60.0 / bpm
    bar = 4 * beat
    chord_len = 2 * bar
    midi = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = PROG[mood]; SC = SCALES.get(mood, SCALE)

    # intensity arc: quiet open, build to ~65 %, long soft landing
    tt = np.linspace(0, 1, 600)
    arc = 0.55 + 0.45 * np.exp(-((tt - .62) / .28) ** 2)
    arc *= np.clip((1 - tt) / .08, 0, 1) * 0.35 + 0.65 * (tt < .92) + 0.0
    def inten(t): return float(np.interp(t / total, tt, arc))

    def add(sig, at, g=1.0):
        i = int(at * sr)
        if i >= n or i < 0: return
        sig = sig[:n - i]; out[i:i + len(sig)] += sig * g

    def piano(f, dur, vel):
        m = int(dur * sr); x = np.arange(m) / sr
        s = sum((1 / k ** 1.5) * np.sin(2 * np.pi * f * k * x * (1 + 0.0004 * k * k)) * np.exp(-x * (1.1 + .9 * k)) for k in range(1, 7))
        s *= np.minimum(1, x / .008) * np.exp(-x * .5)
        return s * vel

    def strings(freqs, dur, vel):
        m = int(dur * sr); x = np.arange(m) / sr; s = np.zeros(m)
        for f in freqs:
            for d in (-.07, 0, .07):
                ff = f * 2 ** (d / 12); ph = rng.uniform(0, 6.28)
                vib = 1 + .0018 * np.sin(2 * np.pi * 5.1 * x + ph)
                for k, ak in ((1, 1), (2, .45), (3, .22), (4, .1)):
                    s += ak * np.sin(2 * np.pi * ff * k * x * vib + ph * k)
        s /= len(freqs) * 3 * 1.8
        a = min(int(1.6 * sr), m // 2); r = min(int(2.0 * sr), m // 2); e = np.ones(m); e[:a] = np.linspace(0, 1, a) ** 1.4; e[-r:] *= np.linspace(1, 0, r) ** 1.4
        return s * e * vel

    def cello(f, dur, vel):
        m = int(dur * sr); x = np.arange(m) / sr
        s = np.sin(2 * np.pi * f * x) + .35 * np.sin(2 * np.pi * 2 * f * x) + .12 * np.sin(2 * np.pi * 3 * f * x)
        a = min(int(.5 * sr), m // 2); r = min(int(1.2 * sr), m // 2); e = np.ones(m); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r)
        return s * e * vel

    def bell(f, dur, vel):
        m = int(dur * sr); x = np.arange(m) / sr
        s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * d) for k, a, d in ((1, 1, 1.4), (2, .4, 2.2), (3.01, .25, 3.2), (4.2, .12, 4.5)))
        return s * np.minimum(1, x / .004) * vel

    t = 0.0; ci = 0
    while t < total:
        bass, tri = prog[ci % len(prog)]
        I = inten(t)
        L = min(chord_len + 1.2, total - t + 2.5)
        add(strings([midi(m - 12) for m in tri] + [midi(tri[0])], L, .55 * (.55 + .6 * I)), t)
        add(cello(midi(bass), min(chord_len + .4, total - t + 1), .5 * (.5 + .5 * I)), t)
        # felt-piano arpeggio: 8th notes, softly accented, gains with intensity
        pat = (0, 1, 2, 1, 2, 1, 0, 1) if I < .85 else (0, 1, 2, 3, 2, 1, 2, 1)
        tones = list(tri) + [tri[0] + 12]
        for k in range(int(chord_len / (beat / 2))):
            tk = t + k * beat / 2
            if tk >= total: break
            m = tones[pat[k % 8] % 4] + 12
            vel = (.28 + .22 * inten(tk)) * (1.0 if k % 4 == 0 else .7) * (1 + .06 * rng.normal())
            add(piano(midi(m), 1.8, vel), tk + rng.uniform(0, .012))
        # singable top melody, one long note per bar, rising with the arc
        for b in range(2):
            tb = t + b * bar
            if tb >= total: break
            idx = {0: (7, 9), 1: (8, 6), 2: (9, 7), 3: (10, 8)}[ci % 4][b]
            if inten(tb) > .72: idx = min(idx + 2, len(SC) - 1)
            add(bell(midi(SC[idx] + 12), 3.0, .13 + .1 * inten(tb)), tb + beat * .5)
        t += chord_len; ci += 1

    def chime(f, dur, vel):
        m = int(dur * sr); x = np.arange(m) / sr
        s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * d) for k, a, d in ((1, 1, 1.1), (2, .5, 1.6), (3, .3, 2.4), (5.04, .15, 3.4)))
        return s * np.minimum(1, x / .003) * vel
    if hook:   # bright rising D-major shimmer into the first word, then a warm swell
        for k, mm in enumerate((74, 78, 81, 86, 90)): add(chime(midi(mm), 2.6, .5), .02 + k * .075)
        add(strings([midi(m) for m in (50, 57, 62, 66)], 3.2, .55), 0.0)
    if end_t is not None and end_t < total - 1:   # resolving chord + sparkle for the call-to-action
        for k, mm in enumerate((62, 66, 69, 74, 78, 81)): add(chime(midi(mm + 12 if k > 2 else mm), 3.2, .38), end_t + k * .09)
        add(strings([midi(m) for m in (50, 57, 62, 66)], min(4.0, total - end_t), .6), end_t)
    # warm tone: soften highs a touch
    X = np.fft.rfft(out); f = np.fft.rfftfreq(n, 1 / sr); out = np.fft.irfft(X / (1 + (f / 6500) ** 4), n)
    out /= (np.abs(out).max() + 1e-9)
    # slow fades
    x = np.arange(n) / sr
    out *= np.clip(x / 2.0, 0, 1) * np.clip((total - x) / 3.0, 0, 1)
    return out
