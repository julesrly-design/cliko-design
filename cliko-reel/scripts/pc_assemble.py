"""Assemble la voix de la vidéo longue GTA 6 PC : chapitres dans l'ordre de script.json « order », silences de bord coupés,
pause entre chapitres, léger gain de débit. Écrit public/pc/voix.wav + src/pc/alignment.json (scènes, titres, mots)."""
import json, subprocess
import numpy as np
from scipy.io import wavfile
SR = 48000; TEMPO = 1.06; GAP = 0.75; LEAD = 1.2
S = json.load(open("src/pc/script.json"))
parts = {json.load(open(f"public/pc/parts/{i}.json"))["scene"]: i for i in range(len(S["parts"]))}
def dec(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-af", f"atempo={TEMPO}", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
out, scenes, words, t = [np.zeros(int(LEAD * SR))], [], [], LEAD
for sc in S["order"]:
    i = parts[sc]; P = json.load(open(f"public/pc/parts/{i}.json")); x = dec(f"public/pc/parts/{i}.mp3")
    W = P["words"]; a = max(0, W[0]["start"] / TEMPO - 0.04); b = W[-1]["end"] / TEMPO + 0.2
    seg = x[int(a * SR):int(b * SR)]
    for w in W: words.append({"text": w["text"], "start": round(t + w["start"] / TEMPO - a, 3), "end": round(t + w["end"] / TEMPO - a, 3), "scene": sc})
    scenes.append({"scene": sc, "title": P["title"], "start": round(t, 3), "end": round(t + len(seg) / SR, 3)})
    out += [seg, np.zeros(int(GAP * SR))]; t += len(seg) / SR + GAP
y = np.concatenate(out)
wavfile.write("public/pc/voix.wav", SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
json.dump({"scenes": scenes, "words": words}, open("src/pc/alignment.json", "w"))
print(round(len(y) / SR, 1), "s", [(s["scene"], s["start"]) for s in scenes])
