import sys, soundfile as sf, json
from faster_whisper import WhisperModel
import numpy as np
from scipy.signal import resample_poly
x,sr=sf.read(sys.argv[1],dtype='float32'); a,b=float(sys.argv[2]),float(sys.argv[3])
x=resample_poly(x,1,3)[int(a*16000):int(b*16000)].astype('float32')
m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=1)
for q in m.transcribe(x,language='kk',word_timestamps=True,beam_size=2)[0]:
    for w in q.words: print(f"{w.word.strip()} {w.start+a:.2f} {w.end+a:.2f}",flush=True)
