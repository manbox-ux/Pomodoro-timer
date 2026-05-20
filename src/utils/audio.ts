// Web Audio API custom synthesizer for the Pomodoro Timer.
// Avoids external binary file dependency and works instantly.

class SoundManager {
  private audioContext: AudioContext | null = null;

  private initContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  // Pure bell sound for completion
  playBell() {
    try {
      this.initContext();
      if (!this.audioContext) return;

      const osc1 = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // E5 chime & G#5/B5 harmony
      osc1.frequency.setValueAtTime(659.25, this.audioContext.currentTime); // E5
      osc2.frequency.setValueAtTime(830.61, this.audioContext.currentTime); // G#5

      osc1.type = 'sine';
      osc2.type = 'sine';

      // Sweep gain to create rich chime decay
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.audioContext.currentTime + 1.2);

      osc1.start(this.audioContext.currentTime);
      osc2.start(this.audioContext.currentTime);

      osc1.stop(this.audioContext.currentTime + 1.2);
      osc2.stop(this.audioContext.currentTime + 1.2);
    } catch (e) {
      console.warn("Failed to play Web Audio sound:", e);
    }
  }

  // Cozy digital double chirp for break mode switch
  playChirp() {
    try {
      this.initContext();
      if (!this.audioContext) return;

      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      osc.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      osc.type = 'sine';

      const now = this.audioContext.currentTime;
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.16);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {
      console.warn("Failed to play chirp sound:", e);
    }
  }

  // Soft clock click feedback on action
  playClick() {
    try {
      this.initContext();
      if (!this.audioContext) return;

      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      osc.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, this.audioContext.currentTime);
      
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.audioContext.currentTime + 0.05);

      osc.start(this.audioContext.currentTime);
      osc.stop(this.audioContext.currentTime + 0.06);
    } catch (e) {
      console.warn("Failed to play click sound:", e);
    }
  }
}

export const sounds = new SoundManager();
