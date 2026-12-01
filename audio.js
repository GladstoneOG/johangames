/**
 * ============================================================================
 * GLADSTONEOG // TOYBOX TACTILE AUDIO ENGINE (Zero External Files)
 * ============================================================================
 * Synthesizes warm marimba detents, squishy cartridge pops, roulette ticks,
 * mechanical keycap clacks, and celebratory chimes via the Web Audio API.
 * ============================================================================
 */

(function () {
  const STORAGE_KEY = "toybox_audio_enabled";
  // Pentatonic scale frequencies (C5..A6) for joyful detent & keycap melodies
  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  let ctx = null;
  let enabled = false;

  try {
    enabled = localStorage.getItem(STORAGE_KEY) === "1";
  } catch (_) {
    enabled = false;
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({ freqStart, freqEnd, duration, gainPeak, type = "sine", delay = 0 }) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.006, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  }

  function playNoisePop(duration = 0.018, gainPeak = 0.03, centerFreq = 2200) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const bufferSize = Math.max(1, Math.floor(audio.sampleRate * duration));
    const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = audio.createBufferSource();
    noise.buffer = buffer;

    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(centerFreq, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = audio.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  const ToyboxAudio = {
    isEnabled() {
      return enabled;
    },

    toggle() {
      enabled = !enabled;
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
      } catch (_) {}

      if (enabled) {
        ensureContext();
        playTone({ freqStart: 523.25, freqEnd: 523.25, duration: 0.07, gainPeak: 0.045, type: "triangle", delay: 0 });
        playTone({ freqStart: 783.99, freqEnd: 1046.5, duration: 0.11, gainPeak: 0.05, type: "sine", delay: 0.05 });
      }
      return enabled;
    },

    // Warm marimba-like carousel detent tick, pitched by cartridge index
    detent(idx = 0) {
      if (!enabled) return;
      const base = PENTATONIC[Math.abs(idx) % PENTATONIC.length];
      playNoisePop(0.011, 0.02, 2600);
      playTone({ freqStart: base, freqEnd: base * 0.96, duration: 0.055, gainPeak: 0.032, type: "sine" });
    },

    // Fast wooden wheel click for Spin Random roulette
    rouletteTick(speedNorm = 0.5) {
      if (!enabled) return;
      const freq = 580 + Math.min(1, Math.max(0, speedNorm)) * 520;
      playNoisePop(0.009, 0.022, 2900);
      playTone({ freqStart: freq, freqEnd: freq * 0.75, duration: 0.028, gainPeak: 0.026, type: "triangle" });
    },

    // Playful pop for buttons, filters, and modal toggles
    pop() {
      if (!enabled) return;
      playTone({ freqStart: 340, freqEnd: 620, duration: 0.055, gainPeak: 0.04, type: "sine" });
    },

    // Mechanical arcade keycap clack
    keycap(step = 0) {
      if (!enabled) return;
      const f = PENTATONIC[(step + 2) % PENTATONIC.length];
      playNoisePop(0.016, 0.038, 1900);
      playTone({ freqStart: f, freqEnd: f * 0.85, duration: 0.04, gainPeak: 0.025, type: "triangle" });
    },

    // Happy two-note copy chime
    copy() {
      if (!enabled) return;
      playTone({ freqStart: 659.25, freqEnd: 659.25, duration: 0.05, gainPeak: 0.038, type: "sine", delay: 0 });
      playTone({ freqStart: 987.77, freqEnd: 987.77, duration: 0.085, gainPeak: 0.042, type: "sine", delay: 0.055 });
    },

    // Celebratory arpeggio for Spin Random jackpot or Launch
    fanfare() {
      if (!enabled) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        playTone({ freqStart: freq, freqEnd: freq, duration: 0.12, gainPeak: 0.04, type: "triangle", delay: i * 0.045 });
      });
    },

    launch() {
      if (!enabled) return;
      playNoisePop(0.02, 0.04, 1800);
      playTone({ freqStart: 523.25, freqEnd: 783.99, duration: 0.09, gainPeak: 0.045, type: "triangle", delay: 0 });
      playTone({ freqStart: 783.99, freqEnd: 1174.66, duration: 0.16, gainPeak: 0.048, type: "sine", delay: 0.065 });
    },
  };

  window.ToyboxAudio = ToyboxAudio;
})();
