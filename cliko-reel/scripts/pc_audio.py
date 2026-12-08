"""Bande son de la vidéo longue GTA 6 PC → public/pc/mix.wav : voix + nappe synthwave douce à 92 BPM (ducking sous la voix)
+ whoosh/impact à chaque chapitre + impact sur l'alerte « FAKE ». Usage : python3 scripts/pc_audio.py"""
import json, re, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfilt
SR = 48000; A = json.load(open("src/pc/alignment.json")); W = A["words"]
DUR = A["scenes"][-1]["end"] + 2.5; N = int(DUR * SR) + SR; rng = np.random.default_rng(4)
t_ = lambda d: np.arange(int(d * SR)) / SR
filt = lambda x, k, f: sosfilt(butter(2, np.asarray(f, float) / (SR / 2), btype=k, output="sos"), x)
def dec(p, ch=2):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).T.astype(float)
def place(b, x, t, g=1.0):
    i = int(t * SR); n = min(x.shape[-1], b.shape[-1] - i)
    if n > 0: b[..., i:i + n] += g * x[..., :n]
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
BT = 60 / 92; BAR = 4 * BT; music = np.zeros((2, N)); kick = np.zeros(N)
CH = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62], [40, 47, 52, 55, 59]]  # Am F G Em
for b in range(int(DUR / BAR) + 1):
    t0 = b * BAR; d = BAR + 0.3; c = CH[b % 4]
    x = sum(np.sin(2 * np.pi * midi(n) * t_(d)) + 0.25 * np.sin(4 * np.pi * midi(n) * t_(d) + 0.3) for n in c) / len(c)
    x *= np.minimum(1, t_(d) / 0.4) * np.minimum(1, (d - t_(d)) / 0.4)
    place(music, np.vstack([x, np.roll(x, 500)]), t0, 0.2)
    bass = np.sin(2 * np.pi * midi(c[0] - 12) * t_(d)) * np.minimum(1, t_(d) / .05) * np.minimum(1, (d - t_(d)) / .3)
    place(music, np.vstack([bass, bass]), t0, 0.22)
    for k in range(8):  # arpège doux
        n = c[[0, 2, 3, 4, 3, 2, 1, 2][k]] + 12; dd = .3
        y = np.sin(2 * np.pi * midi(n) * t_(dd)) * np.exp(-t_(dd) * 9)
        place(music, np.vstack([y * .8, y]), t0 + k * BT / 2, 0.06)
for i in range(int(DUR / BT)):
    t0 = i * BT
    if t0 < 1.0 or t0 > DUR - 3: continue
    if i % 2 == 0:
        tt = t_(.3); k = np.sin(2 * np.pi * np.cumsum(45 + 80 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 9)
        place(music, np.vstack([k, k]), t0, .45); kick[int(t0 * SR):int((t0 + .15) * SR)] = 1
    else:
        s = filt(rng.standard_normal(int(.18 * SR)), "band", [900, 5000]) * np.exp(-t_(.18) * 18); place(music, np.vstack([s, s]), t0, .12)
    h = filt(rng.standard_normal(int(.03 * SR)), "high", 7000) * np.exp(-t_(.03) * 100); place(music, np.vstack([h, h]), t0 + BT / 2, .06)
music *= 1 - .3 * uniform_filter1d(kick, int(.05 * SR))
v = np.zeros((2, N)); vo = dec("public/pc/voix.wav"); place(v, vo, 0)
env = uniform_filter1d((uniform_filter1d(np.abs(v[0]), int(.08 * SR)) > .02).astype(float), int(.3 * SR))
music *= 1 - .55 * env
fade = np.ones(N); e = int((DUR - 2.5) * SR); fade[e:] = np.linspace(1, 0, N - e).clip(0); music *= fade
sfx = np.zeros((2, N)); SD = Path("public/motion/sfx"); cache = {}
def s(n):
    if n not in cache:
        x = dec(SD / f"{n}.mp3"); en = np.abs(x).max(0); x = x[:, int(np.argmax(en > en.max() * .05)):]; cache[n] = x / np.abs(x).max()
    return cache[n]
place(sfx, s("impact"), 0, .6)
for sc in A["scenes"][1:]:
    place(sfx, s("whooshDeep"), sc["start"] - .55, .45); place(sfx, s("thud"), sc["start"] - .2, .35)
fk = [x["start"] for x in W if x["scene"] == "leak" and x["text"].startswith("download")][0]
place(sfx, s("impact"), fk, .7); place(sfx, s("hit"), fk, .5)
mix = .95 * v + .32 * music / np.abs(music).max() + .25 * sfx
mix = np.tanh(mix * 1.05) / np.tanh(1.05); mix = mix[:, :int(DUR * SR)]; mix *= .89 / np.abs(mix).max()
wavfile.write("public/pc/mix.wav", SR, (mix.T * 32767).astype(np.int16)); print("→ public/pc/mix.wav", round(DUR, 1), "s")
