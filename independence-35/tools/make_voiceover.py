"""Generate the Kazakh narration with Meta MMS-TTS (facebook/mms-tts-kaz, CC-BY-NC-4.0),
then process it into a deeper, warmer cinematic read with ffmpeg (rubberband pitch, EQ, compression, hall reverb).
Each line is written to public/audio/vo/<id>.wav (48 kHz) and durations to src/config/vo_durations.json.
REPLACEABLE: drop a human recording with the same file names into public/audio/vo/ and re-run the
duration step (python3 tools/make_voiceover.py --durations-only)."""
import json, subprocess, sys, os
import numpy as np, scipy.io.wavfile as W
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINES = json.load(open(os.path.join(ROOT, "src/config/narration.json")))["lines"]
OUT = os.path.join(ROOT, "public/audio/vo")
def dur(p):
    sr, a = W.read(p); return round(len(a) / sr, 3)
if "--durations-only" not in sys.argv:
    import torch
    from transformers import VitsModel, AutoTokenizer
    tok = AutoTokenizer.from_pretrained("facebook/mms-tts-kaz")
    m = VitsModel.from_pretrained("facebook/mms-tts-kaz")
    m.speaking_rate = 0.86; m.noise_scale = 0.55; m.noise_scale_duration = 0.6
    for ln in LINES:
        torch.manual_seed(ln.get("seed", 7)); m.speaking_rate = ln.get("rate", 0.9)
        with torch.no_grad():
            a = m(**tok(ln["tts_text"], return_tensors="pt")).waveform[0].numpy()
        raw = os.path.join(OUT, ln["id"] + "_raw.wav")
        W.write(raw, m.config.sampling_rate, (a / max(1e-6, np.abs(a).max()) * 0.9 * 32767).astype(np.int16))
        fx = ("aresample=48000,rubberband=pitch=0.89:formant=preserved:pitchq=quality,"
              "highpass=f=65,lowpass=f=11000,equalizer=f=140:t=q:w=1.0:g=4,equalizer=f=3200:t=q:w=1.2:g=2,"
              "equalizer=f=6500:t=q:w=2:g=-2,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,"
              "aecho=0.8:0.55:42|91|160:0.16|0.11|0.07,apad=pad_dur=0.3,loudnorm=I=-16:TP=-2:LRA=7")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", fx, "-ar", "48000", "-ac", "1",
                        os.path.join(OUT, ln["id"] + ".wav")], check=True)
        os.remove(raw)
        print(ln["id"], dur(os.path.join(OUT, ln["id"] + ".wav")), flush=True)
def speech_bounds(p):
    sr, a = W.read(p); a = np.abs(a.astype(np.float32)); a = a / (a.max() + 1e-9)
    env = np.convolve(a, np.ones(480) / 480, "same"); idx = np.where(env > 0.03)[0]
    return {"file": dur(p), "speech_start": round(idx[0] / sr, 3), "speech_end": round(idx[-1] / sr, 3)}
json.dump({ln["id"]: speech_bounds(os.path.join(OUT, ln["id"] + ".wav")) for ln in LINES},
          open(os.path.join(ROOT, "src/config/vo_durations.json"), "w"), indent=1)
