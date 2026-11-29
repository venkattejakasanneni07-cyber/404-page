/**
 * Synthesized late-1990s retro computer sound engine (Web Audio API).
 * Strictly silent until user enables sound and interacts with the page.
 */

export const LAUGH_AUDIO_SRC =
  '/assets/aistudio/WhatsApp_Audio_2026-11-29_at_8.49.37_PM_1489bd36.mpeg';

export function createSoundEngine(initialEnabled = true) {
  let enabled = Boolean(initialEnabled);
  let audioCtx = null;
  let laughAudio = null;

  function ensureLaughAudio() {
    if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return null;
    if (!laughAudio) {
      laughAudio = new window.Audio(LAUGH_AUDIO_SRC);
      laughAudio.preload = 'auto';
      laughAudio.volume = 0.72;
    }
    return laughAudio;
  }

  function ensureContext() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtx) {
      try {
        audioCtx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({
    freq = 440,
    endFreq = null,
    duration = 0.08,
    type = 'square',
    volume = 0.06,
    delay = 0
  }) {
    const ctx = ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(next) {
      enabled = Boolean(next);
      if (!enabled && laughAudio) {
        laughAudio.pause();
        laughAudio.currentTime = 0;
      }
    },
    unlock() {
      if (!enabled) return;
      ensureContext();
      const audio = ensureLaughAudio();
      if (audio && audio.readyState === 0) {
        try {
          audio.load();
        } catch {
          // Ignore preload issues
        }
      }
    },
    playPowerOff() {
      playTone({ freq: 540, endFreq: 72, duration: 0.28, type: 'sawtooth', volume: 0.055, delay: 0 });
      playTone({ freq: 140, endFreq: 48, duration: 0.18, type: 'triangle', volume: 0.05, delay: 0.12 });
    },
    playPowerOn() {
      playTone({ freq: 110, endFreq: 280, duration: 0.14, type: 'triangle', volume: 0.055, delay: 0 });
      const notes = [261.6, 329.6, 392.0, 523.25];
      notes.forEach((freq, idx) => {
        playTone({ freq, duration: 0.13, type: 'triangle', volume: 0.06, delay: 0.12 + idx * 0.085 });
      });
    },
    playLaugh() {
      if (!enabled) return;
      const audio = ensureLaughAudio();
      if (!audio) return;
      try {
        if (!audio.paused && audio.currentTime < 0.25) {
          return;
        }
        audio.currentTime = 0;
        const promise = audio.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } catch {
        // Ignore playback errors in restricted environments
      }
    },
    playClick() {
      playTone({ freq: 720, endFreq: 420, duration: 0.035, type: 'triangle', volume: 0.045 });
    },
    playWindowOpen() {
      playTone({ freq: 330, duration: 0.06, type: 'triangle', volume: 0.05, delay: 0 });
      playTone({ freq: 495, duration: 0.08, type: 'triangle', volume: 0.05, delay: 0.055 });
    },
    playWindowClose() {
      playTone({ freq: 420, endFreq: 250, duration: 0.065, type: 'triangle', volume: 0.045 });
    },
    playBoot() {
      const notes = [261.6, 329.6, 392.0, 523.25];
      notes.forEach((freq, idx) => {
        playTone({ freq, duration: 0.14, type: 'triangle', volume: 0.06, delay: idx * 0.09 });
      });
    },
    playCatch(combo = 1) {
      const base = 440 + Math.min(combo, 10) * 35;
      playTone({ freq: base, endFreq: base * 1.18, duration: 0.065, type: 'square', volume: 0.04 });
    },
    playSectorCatch() {
      playTone({ freq: 523.25, duration: 0.08, type: 'square', volume: 0.05, delay: 0 });
      playTone({ freq: 659.25, duration: 0.08, type: 'square', volume: 0.05, delay: 0.07 });
      playTone({ freq: 783.99, duration: 0.14, type: 'triangle', volume: 0.06, delay: 0.14 });
    },
    playMiss() {
      playTone({ freq: 185, endFreq: 110, duration: 0.12, type: 'sawtooth', volume: 0.045 });
    },
    playError() {
      playTone({ freq: 210, duration: 0.09, type: 'sawtooth', volume: 0.05, delay: 0 });
      playTone({ freq: 170, duration: 0.12, type: 'sawtooth', volume: 0.05, delay: 0.1 });
    },
    playDiscovery() {
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, idx) => {
        playTone({ freq, duration: 0.15, type: 'triangle', volume: 0.065, delay: idx * 0.085 });
      });
    }
  };
}
