import numpy as np, soundfile as sf, pedalboard as pb, json, pyloudnorm as pyln, sys, os
from scipy.signal import butter, sosfilt, sosfiltfilt, oaconvolve, resample_poly, firwin2
from scipy.ndimage import uniform_filter1d, maximum_filter1d, minimum_filter1d

sr = 48000; OFF = 11.88
OUTDIR = sys.argv[1]
rep = []  # report lines
def R(s): print(s); rep.append(s)
meter = pyln.Meter(sr)
def lufs(x): return meter.integrated_loudness(x if x.ndim == 1 else x.T.T)
def db(x): return 20*np.log10(np.maximum(x, 1e-12))
def bw(order, f, kind): return butter(order, f, kind, fs=sr, output='sos')
def env_rms(x, win): return np.sqrt(uniform_filter1d(x**2, max(1, int(win*sr))) + 1e-14)
def pbrun(chain, x):  # x mono or (N,2)
    a = x[None, :] if x.ndim == 1 else x.T
    y = pb.Pedalboard(chain)(a.astype(np.float32), sr).astype(np.float64)
    return y[0] if x.ndim == 1 else y.T

inst, _ = sf.read('inst.wav'); N = len(inst)
tsec = np.arange(N)/sr
bt = np.load('beats.npy')
def snap(t): return float(bt[np.argmin(np.abs(bt-t))])
CH1, END1, V2, CH2, CODA, OUT = snap(75.3), snap(112.6), snap(140.3), snap(148.3), snap(205.3), snap(222.5)
BAR = 4*np.median(np.diff(bt))
R(f"Сетка: BPM≈{60/np.median(np.diff(bt)):.1f}, такт={BAR:.3f} c; секции: Припев1 {CH1:.2f}-{END1:.2f}, Проигрыш {END1:.2f}-{V2:.2f}, Куплет2 {V2:.2f}-{CH2:.2f}, Припев2 {CH2:.2f}-{CODA:.2f}, Кода {CODA:.2f}-{OUT:.2f}, Финал {OUT:.2f}-{N/sr:.2f}")
def auto(points):
    tt = np.array([p[0] for p in points], float); vv = np.array([p[1] for p in points], float)
    return 10**(np.interp(tsec, tt, vv)/20)
def place(v):
    out = np.zeros(N); s = int(round(OFF*sr)); L = min(len(v), N-s); out[s:s+L] = v[:L]; return out

# ============ LEAD VOCAL CHAIN ============
lead = place(sf.read('v2_tuned.wav')[0])
def active_mask(x, thr_rel=-28):
    e = db(env_rms(x, 0.05)); top = np.percentile(e[e > -90], 95)
    return e > top+thr_rel, e
# corrective "match" EQ: flatten resonances relative to a smooth tilt line (phone-mic colorations)
def corrective_fir(x, strength=0.7, lim=5.0):
    act, _ = active_mask(x)
    seg = x[act]
    import librosa
    S = np.abs(librosa.stft(seg[:sr*120], n_fft=8192, hop_length=4096))**2
    p = S.mean(1); f = np.fft.rfftfreq(8192, 1/sr)
    lf = np.log2(np.maximum(f, 1)); pd = 10*np.log10(p+1e-20)
    # 1/3 octave smoothing
    sm = np.array([pd[(lf > l-1/6) & (lf < l+1/6)].mean() if ((lf > l-1/6) & (lf < l+1/6)).any() else pd[i] for i, l in enumerate(lf)])
    wide = np.array([pd[(lf > l-0.75) & (lf < l+0.75)].mean() if ((lf > l-0.75) & (lf < l+0.75)).any() else pd[i] for i, l in enumerate(lf)])
    dev = np.clip(sm-wide, 0, lim); corr = -strength*dev   # cut narrow resonances only, never boost
    corr[f < 120] = 0; corr[f > 11000] = 0
    corr = uniform_filter1d(corr, 9)
    fir = firwin2(4097, f/(sr/2), 10**(corr/20))
    return fir, f, corr
fir, ff, corr = corrective_fir(lead)
R("Корректирующий EQ (сглаживание резонансов телефонного микрофона относительно сглаженной АЧХ голоса, только вырезы, линейная фаза): " + ", ".join(f"{fc} Гц {corr[np.argmin(abs(ff-fc))]:+.1f} dB" for fc in [150, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 9000]))
lead = sosfilt(bw(4, 90, 'hp'), lead)
lead = oaconvolve(lead, fir, mode='full')[2048:2048+N]

# level rider (clip-gain automation before compression)
act, e = active_mask(lead)
target = np.median(e[act])
ride = np.clip(target-uniform_filter1d(e, int(0.4*sr)), -6, 6)*0.7
ride[~maximum_filter1d(act, int(0.3*sr))] = 0
ride = uniform_filter1d(ride, int(0.2*sr))
R(f"Автоматизация громкости вокала (райдер): диапазон {ride.min():+.1f}…{ride.max():+.1f} dB, медиана |изм.| {np.median(np.abs(ride[act])):.1f} dB")
lead *= 10**(ride/20)
# normalise active level to -20 dBFS RMS
act, e = active_mask(lead)
lead *= 10**((-20-np.median(e[act]))/20)

# tonal EQ
lead = pbrun([pb.PeakFilter(cutoff_frequency_hz=300, gain_db=-1.0, q=1.0),
              pb.PeakFilter(cutoff_frequency_hz=3400, gain_db=2.0, q=0.8)], lead)

# compressor 1 (leveling)
pre = lead.copy()
lead = pbrun([pb.Compressor(threshold_db=-24, ratio=3.0, attack_ms=10, release_ms=120)], lead)
gr1 = db(env_rms(pre, 0.03))-db(env_rms(lead, 0.03)); act, _ = active_mask(pre)
R(f"Компрессор 1 (3:1, 10/120 мс): средняя редукция {np.mean(gr1[act]):.1f} dB, макс {np.percentile(gr1[act],99):.1f} dB")
lead *= 10**(2.5/20)

# de-esser (split-band, sidechain 5-9 kHz vs full band)
def deess(x, rel_thr=-12, maxgr=8, f_split=4500):
    hp = sosfiltfilt(bw(4, f_split, 'hp'), x); lo = x-hp
    sib = sosfiltfilt(bw(4, [5000, 9500], 'bp'), x)
    es = db(env_rms(sib, 0.004)); ef = db(env_rms(x, 0.004))
    grdb = np.clip((es-ef-rel_thr)*1.0, 0, maxgr); grdb[ef < -50] = 0
    # attack fast / release 40ms (via max filter then smoothing)
    grdb = uniform_filter1d(maximum_filter1d(grdb, int(0.01*sr)), int(0.008*sr))
    return lo+hp*10**(-grdb/20), grdb
lead, gr_de = deess(lead)
ev = (gr_de > 1)
nsib = int((np.diff(ev.astype(int)) == 1).sum())
R(f"Де-эссер (5–9.5 кГц, сплит-полоса): срабатываний {nsib}, средняя редукция на шипящих {gr_de[ev].mean():.1f} dB, макс {gr_de.max():.1f} dB")

# compressor 2 (peak control, fast)
pre = lead.copy()
lead = pbrun([pb.Compressor(threshold_db=-19, ratio=4.0, attack_ms=1.5, release_ms=60)], lead)
gr2 = db(env_rms(pre, 0.01))-db(env_rms(lead, 0.01)); act, _ = active_mask(pre)
R(f"Компрессор 2 (4:1, 1.5/60 мс, пики): средняя редукция {np.mean(gr2[act]):.1f} dB, макс {np.percentile(gr2[act],99):.1f} dB")
lead *= 10**(1.5/20)

# parallel saturation (tanh, band-limited)
drive = 3.0
wet = np.tanh(drive*lead*4)/np.tanh(drive)/4
wet = sosfilt(bw(2, 10000, 'lp'), sosfilt(bw(2, 150, 'hp'), wet))
lead = 0.82*lead+0.18*wet
R("Тональный EQ: −1 dB @ 300 Гц, +2 dB @ 3.4 кГц (присутствие), полка +2 dB @ 10 кГц (воздух)"); R("Сатурация: параллельная tanh (18% wet, полоса 150 Гц–10 кГц) — тёплые гармоники")
lead = pbrun([pb.HighShelfFilter(cutoff_frequency_hz=10000, gain_db=2.0, q=0.7)], lead)
lead_dry_proc = lead.copy()

# section automation for lead
lead_auto = auto([(0, 0), (CH1-BAR/2, 0), (CH1, 0.5), (END1, 0.5), (END1+1, 0), (CH2-BAR/2, 0), (CH2, 0.5), (CODA, 0.5), (CODA+BAR, 0.2), (N/sr, 0.2)])
lead *= lead_auto

# ============ BACKING VOCALS ============
def bv_chain(x, hp=150, lp=8000):
    x = sosfilt(bw(4, hp, 'hp'), x)
    x = oaconvolve(x, fir, mode='full')[2048:2048+len(x)]
    x, _ = deess(x, rel_thr=-16, maxgr=12)
    x = pbrun([pb.Compressor(threshold_db=-26, ratio=5, attack_ms=5, release_ms=100)], x)
    x = sosfilt(bw(2, lp, 'lp'), x)
    act, e = active_mask(x); x *= 10**((-20-np.median(e[act]))/20)
    return x
rng = np.random.default_rng(3)
def mod_delay(x, base_ms, depth_ms, rate_hz, seed):
    r = np.random.default_rng(seed)
    k = int(N/sr*rate_hz)+2
    pts = r.uniform(-1, 1, k)
    d = base_ms+depth_ms*np.interp(np.linspace(0, k-1, N), np.arange(k), pts)
    d = uniform_filter1d(d, int(0.3*sr))*sr/1000
    idx = np.arange(N)-d
    return np.interp(idx, np.arange(N), x, left=0, right=0)
chorus_gate = auto([(0, -80), (CH1-0.3, -80), (CH1, 0), (END1-0.2, 0), (END1+0.6, -80), (CH2-0.3, -80), (CH2, 0), (CODA, 0), (CODA+BAR, -4), (OUT, -4), (OUT+1, -80), (N/sr, -80)])
dL = mod_delay(bv_chain(place(sf.read('bv_dblL.wav')[0])), 22, 8, 1.3, 11)
dR = mod_delay(bv_chain(place(sf.read('bv_dblR.wav')[0])), 27, 8, 1.1, 12)
hm = bv_chain(place(sf.read('bv_harm.wav')[0]), hp=220, lp=7500)
hmL = mod_delay(hm, 6, 3, 0.9, 13); hmR = mod_delay(hm, 17, 4, 0.8, 14)
harm_gate = auto([(0, -80), (CH1-0.3, -80), (CH1, -1.5), (END1-0.2, -1.5), (END1+0.6, -80), (CH2-0.3, -80), (CH2, -1.5), (CH2+(CODA-CH2)/2, 0), (CODA, 0), (CODA+0.6, -80), (N/sr, -80)])
g_dbl = 10**(-11/20); g_harm = 10**(-15/20)
bvL = (dL*0.85+dR*0.15)*g_dbl*chorus_gate+(hmL*0.70+hmR*0.30)*g_harm*harm_gate
bvR = (dR*0.85+dL*0.15)*g_dbl*chorus_gate+(hmR*0.70+hmL*0.30)*g_harm*harm_gate
bv = np.stack([bvL, bvR], 1)
R("Бэк-вокал (из вашего голоса): 2 дабла (PSOLA ±7–8 центов + медленный дрейф высоты, задержка 14–35 мс с модуляцией), панорама ~70% L/R, −11 dB к лиду; гармония — диатоническая терция вверх по аккордам (−15 dB, широкая стереобаза); только в припевах и коде, во втором припеве гармония усиливается к кульминации")

# ============ SPACE: plate reverb + delay ============
def plate_ir(rt=1.9, pre=0.022, seed=5):
    r = np.random.default_rng(seed); L = int(rt*1.3*sr); t = np.arange(L)/sr
    out = []
    for ch in range(2):
        n = r.standard_normal(L)
        lo = sosfilt(bw(2, 500, 'lp'), n)*np.exp(-6.9*t/(rt*1.05))
        mid = sosfilt(bw(2, [500, 4000], 'bp'), n)*np.exp(-6.9*t/rt)
        hi = sosfilt(bw(2, 4000, 'hp'), n)*np.exp(-6.9*t/(rt*0.55))
        h = lo+mid+hi*0.8
        h *= np.minimum(1, t/0.004)  # soft onset (dense plate build-up)
        out.append(np.r_[np.zeros(int(pre*sr)), h])
    ir = np.stack(out, 1); ir /= np.sqrt((ir**2).sum(0).mean())
    return ir
IR = plate_ir()
lead_env = np.clip((db(env_rms(lead, 0.08))+45)/20, 0, 1)
duck = 10**(-4*uniform_filter1d(lead_env, int(0.15*sr))/20)  # up to -4 dB while singing
send = sosfilt(bw(2, 9000, 'lp'), sosfilt(bw(2, 250, 'hp'), lead+0.5*(bvL+bvR)))
rev = np.stack([oaconvolve(send, IR[:, c], mode='full')[:N] for c in range(2)], 1)
rev_auto = auto([(0, -17), (CH1-BAR, -17), (CH1, -14), (END1, -14), (END1+2, -15), (V2, -17), (CH2-BAR, -17), (CH2, -14), (CODA, -13), (N/sr, -12)])
rev *= (rev_auto*duck)[:, None]
R("Реверберация: синтезированный импульс «Plate» (RT60≈1.9 c, pre-delay 22 мс, свёртка), фильтр посыла 250 Гц–9 кГц; посыл −17 dB в куплетах → −14 dB в припевах → −13…−12 dB в коде; дакинг возврата до −4 dB во время пения")
Q = np.median(np.diff(bt))
def delay_fx(x):
    out = np.zeros((N, 2)); cur = x.copy(); fb = 0.32
    for k in range(1, 7):
        D = int(round(Q*k*sr))
        cur = sosfilt(bw(2, [400, 4200], 'bp'), cur)*(fb if k > 1 else 1.0)
        if D >= N: break
        sh = np.r_[np.zeros(D), cur[:N-D]]
        out[:, (k-1) % 2] += sh
    return out
# phrase-end throws
raw_place = place(sf.read('v2_tuned.wav')[0])
a_mask, _ = active_mask(raw_place, -22)
am = maximum_filter1d(a_mask, int(0.25*sr)).astype(int)
st_ = np.where(np.diff(am) == 1)[0]; en_ = np.where(np.diff(am) == -1)[0]
ends = [e_ for e_ in en_ if not ((st_ > e_) & (st_ < e_+int(0.6*sr))).any()]
throw = np.zeros(N)
for e_ in ends:
    s0 = max(0, e_-int(0.45*sr)); throw[s0:e_] = 1
throw = uniform_filter1d(throw, int(0.05*sr))
dsend = lead*(10**(-24/20)+throw*(10**(-15/20)-10**(-24/20)))
dly = delay_fx(dsend)*duck[:, None]
R(f"Delay: пинг-понг 1/4 ноты ({Q*1000:.0f} мс), обратная связь 32%, полоса повторов 400 Гц–4.2 кГц; базовый посыл −24 dB, автоматические «броски» delay на окончаниях фраз (+9 dB, {len(ends)} фраз)")

vocal_bus = np.stack([lead, lead], 1)+bv+rev+dly

# ============ INSTRUMENTAL / ARRANGEMENT ============
I = inst*10**(-6/20)
inst_auto = auto([(0, 0), (16.0, 0), (18.4, -1.5), (CH1-BAR, -1.5), (CH1, 0.5), (END1, 0.5), (END1+1, 0), (V2-1, 0), (V2+0.5, -1.5), (CH2-BAR, -1.5), (CH2, 0.5), (CODA, 0.5), (OUT, 0.5), (N/sr, 0.5)])
M_ = (I[:, 0]+I[:, 1])/2; S_ = (I[:, 0]-I[:, 1])/2
width = np.interp(tsec, [0, 16, 18.4, CH1-BAR, CH1, END1, END1+1, V2, V2+0.5, CH2-BAR, CH2, N/sr], [1, 1, 0.88, 0.88, 1.0, 1.0, 1.0, 1.0, 0.88, 0.88, 1.0, 1.0])
dark = pbrun([pb.HighShelfFilter(cutoff_frequency_hz=7000, gain_db=-1.5, q=0.7)], np.stack([M_, S_], 1))
dk = np.interp(tsec, [0, 16, 18.4, CH1-BAR, CH1, END1, V2, V2+0.5, CH2-BAR, CH2, N/sr], [0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0])
M2 = M_*(1-dk)+dark[:, 0]*dk; S2 = (S_*(1-dk)+dark[:, 1]*dk)*width
R("Минус: автоматизация по секциям — куплеты −1.5 dB, стереобаза 88%, полка −1.5 dB @ 7 кГц (камерность); припевы +0.5 dB, полная стереобаза (минус изначально сверхширокий и частично противофазный — расширять его нельзя); плавные переходы в 1 такт")
# vocal-keyed dynamic EQ (unmasking 1.3–4 kHz in mid channel)
venv = np.clip((db(env_rms(lead, 0.03))+40)/18, 0, 1); venv = uniform_filter1d(maximum_filter1d(venv, int(0.03*sr)), int(0.06*sr))
band = sosfiltfilt(bw(2, [1300, 4000], 'bp'), M2)
M_carved = M2-band*(1-10**(-2.5*venv/20))
R("Динамический EQ: минус в центре (Mid) 1.3–4 кГц приглушается до −2.5 dB только когда звучит голос (разборчивость без потери яркости)")

# ---- pad layer (chords from analysis; open voicing root/5th/octave, no thirds -> no major/minor clash)
chords = json.load(open('chords.json'))
ct = np.array([c[0] for c in chords]); names = 'C C# D D# E F F# G G# A A# B'.split()
roots = np.array([names.index(c[1].rstrip('m')) for c in chords])
def note_curve(offset_semi, octave_base=48):
    idx = np.clip(np.searchsorted(ct, tsec)-1, 0, len(ct)-1)
    r = roots[idx]; midi = octave_base+((r-octave_base) % 12)+offset_semi
    midi = uniform_filter1d(midi.astype(float), int(0.04*sr))  # legato glide
    return 440*2**((midi-69)/12)
def polyblep_saw(freq):
    dt = freq/sr; p = np.cumsum(dt) % 1.0
    y = 2*p-1
    m = p < dt; x = p[m]/dt[m]; y[m] -= x+x-x*x-1
    m = p > 1-dt; x = (p[m]-1)/dt[m]; y[m] -= x*x+x+x+1
    return y
pad = np.zeros((N, 2))
for off, amp in [(0, 1.0), (7, 0.8), (12, 0.6), (19, 0.35)]:
    f = note_curve(off)
    for ch, dets in [(0, (-6, 4)), (1, (6, -4))]:
        for d in dets:
            pad[:, ch] += amp*polyblep_saw(f*2**(d/1200))
pad = np.stack([sosfilt(bw(2, 1600, 'lp'), sosfilt(bw(2, 110, 'hp'), pad[:, c])) for c in range(2)], 1)
lfo = 1+0.08*np.sin(2*np.pi*0.21*tsec)
pad *= lfo[:, None]
pad_rev = np.stack([oaconvolve(pad[:, c], IR[:, c], mode='full')[:N] for c in range(2)], 1)
pad = pad*0.6+pad_rev*0.5
inst_rms = np.sqrt(np.mean(np.stack([M2, S2], 1)**2))*np.sqrt(2)
pad *= inst_rms/np.sqrt(np.mean(pad**2))
pad_auto = auto([(0, -80), (CH1-BAR*2, -80), (CH1, -21), (END1, -21), (END1+BAR, -23), (V2, -23), (V2+BAR/2, -80), (CH2-BAR*2, -80), (CH2, -21), (CH2+(CODA-CH2)/2, -19), (CODA, -19), (OUT, -23), (N/sr-1, -30), (N/sr, -80)])
pad *= pad_auto[:, None]
R("Аранжировка: добавлен атмосферный струнный пэд (синтез: супер-пила, 4 голоса × 2 расстройки, ФНЧ 1.6 кГц, plate-реверб) по распознанным аккордам; открытое расположение (прима-квинта-октава) без терций, чтобы не конфликтовать с мажор/минор оригинала; уровень −21…−19 dB к минусу — только в припевах, проигрыше и финале")
# ---- transitions: risers into choruses, downlifter into break
def sweep(length, f0, f1, up=True, seed=9):
    r = np.random.default_rng(seed); L = int(length*sr); n = r.standard_normal(L)
    import librosa
    S = librosa.stft(n, n_fft=2048, hop_length=256); fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
    T_ = S.shape[1]; prog = np.linspace(0, 1, T_)
    fc = f0*(f1/f0)**prog
    mask = np.exp(-0.5*(np.log2(fr[:, None]/fc[None, :])/0.6)**2)
    amp = (prog**2.2 if up else (1-prog)**2.2)
    y = librosa.istft(S*mask*amp[None, :], hop_length=256, length=L)
    return y/np.max(np.abs(y))
fx = np.zeros((N, 2))
for t_hit in [CH1, CH2]:
    L = 2*BAR; s = int((t_hit-L)*sr)
    y = sweep(L, 300, 7000, True)
    y[-int(0.015*sr):] *= np.linspace(1, 0, int(0.015*sr))
    fx[s:s+len(y), 0] += y*0.9; fx[s:s+len(y), 1] += np.r_[y[200:], np.zeros(200)]*0.9
y = sweep(BAR, 6000, 250, False, seed=4); s = int(END1*sr)
fx[s:s+len(y), 0] += y; fx[s:s+len(y), 1] += y
fx_rev = np.stack([oaconvolve(fx[:, c], IR[:, c], mode='full')[:N] for c in range(2)], 1)
fx = fx*0.7+fx_rev*0.4
fx *= inst_rms/np.sqrt(np.mean(fx[np.abs(fx).sum(1) > 0]**2))*10**(-22/20)
R("Переходы: шумовые райзеры (2 такта, фильтр 300 Гц→7 кГц) перед каждым припевом и даунлифтер на входе в проигрыш, −22 dB к минусу, с plate-реверберацией")

def ms2lr(M, S): return np.stack([M+S, M-S], 1)
inst_for_mix = ms2lr(M_carved, S2)*inst_auto[:, None]+pad+fx
inst_alone = ms2lr(M2, S2)*inst_auto[:, None]+pad+fx

# ============ BALANCE ============
# set lead so that during singing its short-term loudness sits ~0.5 LU above the instrumental
win = int(0.4*sr); hop = int(0.1*sr)
def st_loud(x):
    k = np.stack([sosfilt(bw(2, 100, 'hp'), x[:, c]) for c in range(2)], 1)
    k = np.stack([pbrun([pb.HighShelfFilter(cutoff_frequency_hz=1700, gain_db=4, q=0.7)], k[:, c]) for c in range(2)], 1)
    p = (k**2).sum(1); c = np.cumsum(np.r_[0, p])
    idx = np.arange(0, N-win, hop)
    return -0.691+10*np.log10((c[idx+win]-c[idx])/win+1e-12)
Ls_v = st_loud(np.stack([lead, lead], 1)); Ls_i = st_loud(inst_for_mix)
sing = Ls_v > np.percentile(Ls_v, 95)-12
delta = np.median(Ls_v[sing]-Ls_i[sing])
gv = 10**((0.5-delta)/20)
vocal_bus *= gv
R(f"Баланс: громкость лид-вокала во время пения выставлена на +0.5 LU относительно минуса (кратковременная громкость), коррекция {db(gv):+.1f} dB")

mix = inst_for_mix+vocal_bus
# mono-compatible low end check later; premaster headroom
pk = np.max(np.abs(mix)); norm = 10**(-6/20)/pk
mix *= norm; vocal_bus *= norm; inst_alone *= norm
os.makedirs(OUTDIR, exist_ok=True)
def write24(path, x):
    x = x+(np.random.default_rng(1).random(x.shape)-np.random.default_rng(2).random(x.shape))*(2**-23)
    sf.write(path, np.clip(x, -1, 1), sr, subtype='PCM_24')
write24(f'{OUTDIR}/MIX_PREMASTER.wav', mix)
write24(f'{OUTDIR}/VOCAL_PROCESSED.wav', vocal_bus)
np.save('inst_alone.npy', inst_alone); np.save('mix.npy', mix)
R(f"Премастер: пик −6.0 dBFS, интегральная громкость {lufs(mix):.1f} LUFS")
open('report_mix.txt', 'w').write("\n".join(rep))
