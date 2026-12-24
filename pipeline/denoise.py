"""DeepFilterNet3 (ONNX, soniqo/DeepFilterNet3-ONNX) арқылы шу тазалау. Жұмыс қалтасында an/a48.wav және m/df/ болуы керек."""
import numpy as np, soundfile as sf, onnxruntime as ort, sys
def run(x,shift):
    aux=np.fromfile('m/df/deepfilter-auxiliary.bin','<f4')
    F=aux[:481*32].reshape(481,32); I=aux[481*32:2*481*32].reshape(32,481); w=aux[-960:]
    N,H=960,480
    xx=np.concatenate([np.zeros(H),x,np.zeros(N+H)]).astype('f4'); T=(len(xx)-N)//H+1
    fr=np.lib.stride_tricks.sliding_window_view(xx,N)[::H][:T]
    X=np.fft.rfft(fr*w,axis=1)/N
    X=X.astype('c8')
    P=(np.abs(X)**2)@(F/F.astype(bool).sum(0) if F.max()>=.99 else F)
    E=10*np.log10(P+1e-10); st=np.linspace(-60,-90,32); fe=np.zeros_like(E)
    for t in range(T): st=E[t]*.01+st*.99; fe[t]=(E[t]-st)/40
    su=np.linspace(.001,.0001,96); fs=np.zeros((T,96),'c8'); A=np.abs(X[:,:96])
    for t in range(T): su=A[t]*.01+su*.99; fs[t]=X[t,:96]/np.sqrt(su)
    if shift:
        fe=np.concatenate([fe[2:],np.zeros((2,32))]); fs=np.concatenate([fs[2:],np.zeros((2,96),'c8')])
    s=ort.InferenceSession('m/df/deepfilter.onnx')
    m,c=s.run(['erb_mask','df_coefs'],{'feat_erb':fe[None,None].astype('f4'),'feat_spec':np.stack([fs.real,fs.imag])[None].astype('f4')})
    m=m[0,0]; c=c[0,...,0]+1j*c[0,...,1]
    Y=X*(m@(I if I.max()>=.99 else I/I.max()))
    pad=np.concatenate([np.zeros((2,96)),X[:,:96],np.zeros((2,96))])
    Y[:,:96]=sum(c[n]*pad[n:n+T] for n in range(5))
    y=np.fft.irfft(Y*N,axis=1)*w; out=np.zeros(len(xx))
    for t in range(T): out[t*H:t*H+N]+=y[t]
    return out[H:H+len(x)]
x,r=sf.read('an/a48.wav'); x=x.mean(1) if x.ndim>1 else x
def fl(y):
    e=20*np.log10(np.sqrt((y[:len(y)//480*480].reshape(-1,480)**2).mean(1))+1e-7); return np.percentile(e,[5,20,50,80,95]).round(1)
print('in',fl(x))
for sh in (0,1):
    y=run(x,sh); print('shift',sh,fl(y),'corr',np.corrcoef(x,y)[0,1].round(4)); sf.write(f'an/dfn{sh}.wav',y,48000)
