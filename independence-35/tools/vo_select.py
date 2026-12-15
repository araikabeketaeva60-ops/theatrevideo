"""Pick the most intelligible MMS-TTS take per narration line: synthesize several (rate, seed) variants,
apply the same voice processing, back-transcribe with faster-whisper and keep the take whose transcript
is closest to the script. Writes the chosen rate/seed into src/config/narration.json."""
import json, os, subprocess, difflib, re, tempfile
import numpy as np, scipy.io.wavfile as W, scipy.signal as ss, torch
from transformers import VitsModel, AutoTokenizer
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "src/config/narration.json"); D = json.load(open(P))
tok = AutoTokenizer.from_pretrained("facebook/mms-tts-kaz"); m = VitsModel.from_pretrained("facebook/mms-tts-kaz")
m.noise_scale = 0.55; m.noise_scale_duration = 0.6
wm = WhisperModel("small", device="cpu", compute_type="int8")
FX = "aresample=48000,rubberband=pitch=0.89:formant=preserved:pitchq=quality,highpass=f=65,equalizer=f=140:t=q:w=1.0:g=4"
norm = lambda s: re.sub(r"[^\w ]", "", s.lower()).strip()
tmp = tempfile.mkdtemp()
for ln in D["lines"]:
    best = None
    for rate in (0.88, 0.95, 1.02):
        for seed in (3, 11, 35, 91):
            torch.manual_seed(seed); m.speaking_rate = rate
            with torch.no_grad(): a = m(**tok(ln["tts_text"], return_tensors="pt")).waveform[0].numpy()
            raw = f"{tmp}/r.wav"; pro = f"{tmp}/p.wav"
            W.write(raw, 16000, (a / np.abs(a).max() * 0.9 * 32767).astype(np.int16))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", FX + ",aresample=16000", "-ac", "1", pro], check=True)
            sr, b = W.read(pro)
            segs, _ = wm.transcribe(b.astype(np.float32) / 32768, language="kk", beam_size=5)
            txt = " ".join(s.text for s in segs)
            score = difflib.SequenceMatcher(None, norm(txt), norm(ln["text"])).ratio()
            if best is None or score > best[0]: best = (score, rate, seed, txt)
    ln["rate"], ln["seed"] = best[1], best[2]; ln["asr_check"] = {"score": round(best[0], 3), "whisper_small": best[3].strip()}
    print(ln["id"], best, flush=True)
json.dump(D, open(P, "w"), ensure_ascii=False, indent=1)
