class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCorrect() {
    this.playTone(587.33, 0.12, 'sine', 0.08, 0);
    this.playTone(880, 0.18, 'sine', 0.08, 0.08);
  }

  playWrong() {
    this.playTone(220, 0.16, 'triangle', 0.08, 0);
    this.playTone(174.61, 0.22, 'triangle', 0.07, 0.1);
  }

  playTick() {
    this.playTone(760, 0.04, 'sine', 0.025, 0);
  }

  playAlert2x() {
    this.playTone(523.25, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(659.25, 0.14, 'sawtooth', 0.05, 0.13);
    this.playTone(783.99, 0.24, 'sawtooth', 0.06, 0.26);
  }

  playVictory() {
    this.playTone(523.25, 0.12, 'sine', 0.08, 0);
    this.playTone(659.25, 0.12, 'sine', 0.08, 0.1);
    this.playTone(783.99, 0.14, 'sine', 0.08, 0.2);
    this.playTone(1046.5, 0.3, 'sine', 0.09, 0.3);
  }

  playReward() {
    this.playTone(698.46, 0.1, 'triangle', 0.07, 0);
    this.playTone(932.33, 0.2, 'triangle', 0.08, 0.09);
  }
}

export const soundEngine = new SoundEngine();
