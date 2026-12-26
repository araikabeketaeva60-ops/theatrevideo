# Vocal production pipeline

Scripts tuned to one song (timing offset, section times and paths are hard-coded).
Run in a working folder holding `v.wav` (vocal) and `i.wav` (backing), both 48 kHz stereo:

1. `an.py`, `t2.py`: analysis, pitch track (`f0.npy`), beat grid
2. `restore_pitch.py`: restoration and pitch correction (Praat PSOLA)
3. `mix.py A|B|C`: vocal chain, mix and master for each version
4. `export.py <folder>`, `meas.sh`: export and loudness measurement (save output as `meas.txt`)
5. `qc.py`, `ver.py`, `v2.py`, `report.py`: checks and HTML report

Needs ffmpeg and: scipy librosa soundfile pedalboard praat-parselmouth pyloudnorm.
Audio is not committed (`OUTPUT/` is ignored).
