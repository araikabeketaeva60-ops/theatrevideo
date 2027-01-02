import sys
import soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],compute_type='int8',cpu_threads=2)
s,i=m.transcribe(sf.read('a16.wav',dtype='float32')[0],language='kk',beam_size=5,word_timestamps=True,condition_on_previous_text=False,vad_filter=sys.argv[2]=='1')
for x in s:
    print(f'[{x.start:.2f}-{x.end:.2f}] {x.text}  lp={x.avg_logprob:.2f}')
    print('   ',' '.join(f'{w.word.strip()}({w.start:.2f}-{w.end:.2f},{w.probability:.2f})' for w in x.words))
