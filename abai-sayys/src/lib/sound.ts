/** Web Audio арқылы синтезделген қысқа дыбыстар (сыртқы файлсыз). */
export type SoundName = 'click' | 'end' | 'correct' | 'wrong' | 'victory' | 'tick';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(v: boolean) { this.enabled = v; }

  private ac(): AudioContext | null {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AC();
      } catch { return null; }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
    const ctx = this.ac();
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  play(name: SoundName) {
    if (!this.enabled) return;
    switch (name) {
      case 'click': this.tone(880, 0, 0.07, 'triangle', 0.08); break;
      case 'tick': this.tone(1200, 0, 0.05, 'square', 0.04); break;
      case 'end': [0, 0.28, 0.56].forEach((t) => this.tone(660, t, 0.22, 'square', 0.12)); this.tone(440, 0.84, 0.6, 'square', 0.12); break;
      case 'correct': [523, 659, 784].forEach((f, i) => this.tone(f, i * 0.09, 0.28, 'triangle', 0.16)); break;
      case 'wrong': this.tone(196, 0, 0.32, 'sawtooth', 0.09); this.tone(150, 0.14, 0.36, 'sawtooth', 0.08); break;
      case 'victory': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, i * 0.14, i === 5 ? 0.9 : 0.22, 'triangle', 0.17)); break;
    }
  }
}

export const sound = new SoundEngine();
