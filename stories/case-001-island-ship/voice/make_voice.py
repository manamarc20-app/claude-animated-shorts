import json, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
STYLE = k.get_voice_style("am_onyx")*.6 + k.get_voice_style("bm_fable")*.4
SPEED = 1.08
# (sentence, pause after in seconds). Longer pauses between beats.
LINES = [
 ("This island moved every night for eight days.", .25), ("Nobody noticed.", .6),
 ("Java, 1942.", .25), ("The Allied fleet has just been destroyed, and every surviving ship is ordered to run for Australia.", .45),
 ("This one is a minesweeper.", .2), ("Tiny. Slow. Almost no guns.", .25), ("It was supposed to escape with three other ships.", .2), ("It ends up alone.", .5),
 ("Against enemy planes, it has no chance.", .2), ("On paper, it's already sunk.", .5),
 ("So the crew doesn't run.", .2), ("They grab axes.", .5),
 ("They cut trees from the nearby islands and cover the entire ship.", .2), ("Deck, guns, mast. Everything.", .45),
 ("During the day, they anchor next to the coast and don't move.", .15), ("At all.", .45),
 ("At night, the island sails south.", .6),
 ("From the sky, a pilot doesn't see details.", .15), ("He sees shapes and colours.", .2), ("A green shape next to other green shapes is just one more island.", .25),
 ("What gives you away is moving.", .2), ("So they only moved in the dark.", .6),
 ("Eight days later, the island arrived in Australia.", .25), ("It was the last Dutch ship to escape Java.", .35), ("And it got there by standing still.", .8),
]
SR = 24000
out, words, t = [], [], 0.0
def voiced(a, thr=0.01):
    e = np.convolve(np.abs(a), np.ones(240)/240, "same"); idx = np.where(e > thr)[0]
    return (idx[0], idx[-1]) if len(idx) else (0, len(a)-1)
for text, pause in LINES:
    a, sr = k.create(text, voice=STYLE, speed=SPEED, lang="en-us"); assert sr == SR
    i0, i1 = voiced(a); a = a[max(0, i0-240): i1+480]   # trim silence, keep a short tail
    s0, s1 = t + 240/SR, t + (len(a)-480)/SR
    toks = text.split()
    w8 = [max(1, len(k.tokenizer.phonemize(re.sub(r"[^\w']", "", w) or w, "en-us"))) for w in toks]
    tot, acc = sum(w8), 0
    for w, n in zip(toks, w8):
        ws = s0 + (s1-s0)*acc/tot; acc += n; we = s0 + (s1-s0)*acc/tot
        words.append({"w": w, "s": round(ws, 3), "e": round(we - 0.02, 3)})
    out.append(a); pause *= 0.75  # tighter pacing
    out.append(np.zeros(int(pause*SR), np.float32)); t += len(a)/SR + pause
audio = np.concatenate(out)
sf.write("voice.wav", audio, SR)
json.dump(words, open("words.json", "w"), indent=1)
print("duree", round(len(audio)/SR, 1), "s,", len(words), "mots")
