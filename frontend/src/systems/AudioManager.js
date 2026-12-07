export class AudioManager {
  constructor() {
    this.ctx = null;
    this.sfxVolume = 0.6;
    this.musicVolume = 0.3;
    this.muted = false;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, duration = 0.15, type = 'sine', vol = 0.3) {
    if (this.muted) return;
    this._ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol * this.sfxVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playSplitterMove() {
    this.playTone(440, 0.1, 'triangle', 0.25);
  }

  playCancelSuccess() {
    this.playTone(523.25, 0.15, 'sine', 0.3);
    setTimeout(() => this.playTone(659.25, 0.2, 'sine', 0.3), 80);
  }

  playMoveRefund() {
    this.playTone(783.99, 0.2, 'sine', 0.28);
  }

  playWarning() {
    this.playTone(220, 0.18, 'sawtooth', 0.2);
  }

  playLevelComplete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.25, 'sine', 0.3), i * 100);
    });
  }

  playGameOver() {
    [330, 293.66, 246.94].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.25, 'triangle', 0.25), i * 120);
    });
  }
}
